"""ResumeAI Flask API: authentication, PDF analysis, history and job matching."""
from __future__ import annotations

import json
import logging
import os
import re
import time
import uuid
from datetime import timedelta
from pathlib import Path

try:
    import pymupdf as fitz  # PyMuPDF >= 1.24.3
except ImportError:  # older installs
    import fitz
import mysql.connector
from flask import Flask, jsonify, request, session
from werkzeug.exceptions import HTTPException
from flask_cors import CORS
from mysql.connector import Error
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename

from resume_parser import parse_resume
from ats_analyzer import analyze_resume
from recommendation_engine import generate_recommendations
from job_matcher import match_resume_to_job

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
MAX_UPLOAD_BYTES = 10 * 1024 * 1024
MAX_PDF_PAGES = 15          # resumes are short; refuse to chew through 500-page PDFs
MAX_TEXT_CHARS = 100_000    # hard cap on extracted text kept/stored

app = Flask(__name__)
app.config.update(
    SECRET_KEY=os.environ.get("RESUMEAI_SECRET_KEY", "dev-only-change-this-secret-key"),
    MAX_CONTENT_LENGTH=MAX_UPLOAD_BYTES,
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.environ.get("RESUMEAI_COOKIE_SECURE", "0") == "1",
    PERMANENT_SESSION_LIFETIME=timedelta(days=7),
)
CORS(
    app,
    supports_credentials=True,
    resources={r"/api/*": {"origins": [
        r"http://127\.0\.0\.1(:\d+)?",
        r"http://localhost(:\d+)?",
    ]}},
)
logging.basicConfig(level=logging.INFO)

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def get_db_connection():
    """Read credentials at runtime so PowerShell environment variables work."""
    password = os.environ.get("RESUMEAI_DB_PASSWORD")
    if password is None:
        password = os.environ.get("MYSQL_PASSWORD", "")
    return mysql.connector.connect(
        host=os.environ.get("RESUMEAI_DB_HOST", "127.0.0.1"),
        user=os.environ.get("RESUMEAI_DB_USER", "root"),
        password=password,
        database=os.environ.get("RESUMEAI_DB_NAME", "resumeai_db"),
        port=int(os.environ.get("RESUMEAI_DB_PORT", "3306")),
        connection_timeout=5,
        autocommit=False,
    )


def ensure_tables():
    """Create supporting tables if absent; preserve existing users and reports."""
    conn = cur = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        """)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS auth_events (
                id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                email VARCHAR(255) NOT NULL,
                event_type VARCHAR(50) NOT NULL,
                ip_address VARCHAR(45) NULL,
                user_agent VARCHAR(500) NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_auth_events_user_id (user_id),
                CONSTRAINT fk_auth_events_user FOREIGN KEY (user_id)
                    REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        """)
        cur.execute("""
            CREATE TABLE IF NOT EXISTS resume_reports (
                id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                filename VARCHAR(255) NOT NULL,
                ats_score DECIMAL(5,2) NULL,
                resume_text LONGTEXT,
                parsed_data JSON,
                analysis_data JSON,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_resume_reports_user_id (user_id),
                CONSTRAINT fk_resume_reports_user FOREIGN KEY (user_id)
                    REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        """)
        conn.commit()
    finally:
        if cur:
            cur.close()
        if conn and conn.is_connected():
            conn.close()


def log_auth_event(cursor, user_id, email, event_type):
    cursor.execute(
        "INSERT INTO auth_events (user_id, email, event_type, ip_address, user_agent) VALUES (%s, %s, %s, %s, %s)",
        (user_id, email, event_type, request.remote_addr, request.headers.get("User-Agent", "")[:500]),
    )


def json_response_error(message, status):
    return jsonify({"success": False, "message": message}), status


@app.errorhandler(413)
def too_large(_error):
    return json_response_error("The PDF is too large. Maximum file size is 10 MB.", 413)


@app.errorhandler(Exception)
def handle_any_error(error):
    """Always answer with JSON; an HTML error page makes response.json() fail in the browser."""
    if isinstance(error, HTTPException):
        return json_response_error(error.description or error.name, error.code or 500)
    app.logger.exception("Unhandled server error")
    return json_response_error("Unexpected server error. Check the Flask terminal for details.", 500)


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok", "message": "Resume Analyzer API is running."})


@app.route("/api/auth/signup", methods=["POST"])
def auth_signup():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    if not name or len(name) > 100:
        return json_response_error("Enter your name (maximum 100 characters).", 400)
    if not EMAIL_RE.fullmatch(email) or len(email) > 255:
        return json_response_error("Enter a valid email address.", 400)
    if len(password) < 8:
        return json_response_error("Password must be at least 8 characters.", 400)

    conn = cur = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT id FROM users WHERE LOWER(email) = %s", (email,))
        if cur.fetchone():
            return json_response_error("An account with this email already exists. Please log in.", 409)
        cur.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (%s, %s, %s)",
            (name, email, generate_password_hash(password)),
        )
        user_id = cur.lastrowid
        log_auth_event(cur, user_id, email, "signup")
        conn.commit()
        session.clear()
        session.permanent = True
        session.update({"user_id": user_id, "user_name": name, "user_email": email})
        return jsonify({"success": True, "message": "Account created successfully.",
                        "user": {"id": user_id, "name": name, "email": email}}), 201
    except Error:
        if conn and conn.is_connected():
            conn.rollback()
        app.logger.exception("Database error during signup")
        return json_response_error("Could not create your account. Check MySQL connection and tables.", 500)
    finally:
        if cur:
            cur.close()
        if conn and conn.is_connected():
            conn.close()


@app.route("/api/auth/login", methods=["POST"])
def auth_login():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    if not email or not password:
        return json_response_error("Enter both email and password.", 400)

    conn = cur = None
    try:
        conn = get_db_connection()
        cur = conn.cursor(dictionary=True)
        cur.execute("SELECT id, name, email, password_hash FROM users WHERE LOWER(email) = %s", (email,))
        user = cur.fetchone()
        if not user:
            return json_response_error("No account found for this email. Please sign up first.", 401)
        stored_hash = user.get("password_hash")
        try:
            valid_password = bool(stored_hash) and check_password_hash(stored_hash, password)
        except (ValueError, TypeError):
            app.logger.warning("Invalid password hash format for user id %s", user["id"])
            valid_password = False
        if not valid_password:
            return json_response_error("Password verification failed. Check your password or use password reset.", 401)
        log_auth_event(cur, user["id"], user["email"], "login")
        conn.commit()
        session.clear()
        session.permanent = True
        session.update({"user_id": user["id"], "user_name": user["name"], "user_email": user["email"]})
        return jsonify({"success": True, "message": "Login successful.",
                        "user": {"id": user["id"], "name": user["name"], "email": user["email"]}})
    except Error:
        if conn and conn.is_connected():
            conn.rollback()
        app.logger.exception("Database error during login")
        return json_response_error("Could not log in because of a database error. Check the Flask terminal for details.", 500)
    finally:
        if cur:
            cur.close()
        if conn and conn.is_connected():
            conn.close()


@app.route("/api/auth/me", methods=["GET"])
def auth_me():
    if not session.get("user_id"):
        return jsonify({"success": True, "authenticated": False, "user": None})
    return jsonify({"success": True, "authenticated": True, "user": {
        "id": session["user_id"], "name": session.get("user_name"), "email": session.get("user_email")
    }})


@app.route("/api/auth/logout", methods=["POST"])
def auth_logout():
    session.clear()
    return jsonify({"success": True, "message": "Logged out successfully."})


def analyze_pdf(file):
    """Validate, extract text from and score an uploaded PDF. Raises ValueError for user-fixable problems."""
    raw_name = (file.filename or "").strip()
    if not raw_name.lower().endswith(".pdf"):
        raise ValueError("Only PDF resumes are supported.")

    # secure_filename() strips non-ASCII names completely (e.g. "简历.pdf" -> "pdf"),
    # which used to make valid PDFs fail the extension check. Fall back to a safe default.
    display_name = secure_filename(raw_name)
    if not display_name.lower().endswith(".pdf"):
        display_name = "resume.pdf"

    # Real PDFs start with "%PDF". Catches renamed .docx/.png files before the parser sees them.
    header = file.stream.read(5)
    file.stream.seek(0)
    if not header:
        raise ValueError("The uploaded file is empty.")
    if header != b"%PDF-":
        raise ValueError("This file is not a valid PDF. Please export your resume as a PDF and try again.")

    # Unique disk name prevents overwriting another user's uploaded file.
    path = UPLOAD_DIR / f"{uuid.uuid4().hex}.pdf"
    file.save(path)
    started = time.perf_counter()
    try:
        with fitz.open(path) as document:
            if document.needs_pass:
                raise ValueError("This PDF is password-protected. Remove the password and upload it again.")
            if document.page_count == 0:
                raise ValueError("This PDF has no pages.")
            pages = min(document.page_count, MAX_PDF_PAGES)
            text = "\n".join(document[i].get_text("text") for i in range(pages)).strip()
        text = text[:MAX_TEXT_CHARS]
        app.logger.info("PDF text extracted: %d pages, %d chars, %.2fs", pages, len(text), time.perf_counter() - started)
        if not text:
            raise ValueError("No selectable text was found in this PDF. If it is a scanned image, run OCR first or upload a text-based PDF.")
        parsed = parse_resume(text)
        analysis = analyze_resume(parsed)
        app.logger.info("Resume analyzed in %.2fs total", time.perf_counter() - started)
        return display_name, text, parsed, analysis
    finally:
        # Do not keep uploaded resumes on disk; the report text/data are persisted for logged-in users.
        try:
            path.unlink(missing_ok=True)
        except OSError:
            app.logger.warning("Could not remove temporary uploaded file %s", path.name)


@app.route("/api/resume/upload", methods=["POST"])
def upload_resume():
    if "resume" not in request.files:
        return json_response_error("No resume file was uploaded.", 400)
    file = request.files["resume"]
    if not file.filename:
        return json_response_error("Please choose a PDF file.", 400)
    if not file.filename.lower().endswith(".pdf"):
        return json_response_error("Only PDF files are currently supported.", 400)

    try:
        filename, text, parsed, analysis = analyze_pdf(file)
    except (ValueError, fitz.FileDataError) as exc:
        message = str(exc) if isinstance(exc, ValueError) else "This PDF could not be read. It may be corrupted."
        return json_response_error(message, 400)
    except Exception:
        app.logger.exception("Unexpected error while analyzing resume")
        return json_response_error("Could not analyze this resume. Check the Flask terminal for details.", 500)

    # Analysis succeeded. Saving is best-effort: if MySQL is down or slow the user still gets their result.
    report_id = None
    saved = False
    warning = None
    if not session.get("user_id"):
        warning = "You are not signed in, so this report was not saved to an account."
    else:
        conn = cur = None
        try:
            conn = get_db_connection()
            cur = conn.cursor()
            cur.execute(
                "INSERT INTO resume_reports (user_id, filename, ats_score, resume_text, parsed_data, analysis_data) VALUES (%s, %s, %s, %s, %s, %s)",
                (session["user_id"], filename, analysis.get("atsScore"), text,
                 json.dumps(parsed, ensure_ascii=False, default=str),
                 json.dumps(analysis, ensure_ascii=False, default=str)),
            )
            report_id = cur.lastrowid
            conn.commit()
            saved = True
        except Error:
            if conn and conn.is_connected():
                conn.rollback()
            app.logger.exception("Could not persist resume analysis")
            warning = "Your resume was analyzed, but it could not be saved to your account (database problem)."
        finally:
            if cur:
                cur.close()
            if conn and conn.is_connected():
                conn.close()

    return jsonify({"success": True, "message": "Resume analyzed successfully.", "id": report_id,
                    "saved": saved, "warning": warning,
                    "filename": filename, "text": text, "data": parsed, "analysis": analysis})


@app.route("/api/resume/history", methods=["GET"])
def resume_history():
    user_id = session.get("user_id")
    if not user_id:
        return json_response_error("Please log in to view your saved analysis history.", 401)
    conn = cur = None
    try:
        conn = get_db_connection()
        cur = conn.cursor(dictionary=True)
        cur.execute("SELECT id, filename, ats_score, parsed_data, analysis_data, created_at FROM resume_reports WHERE user_id = %s ORDER BY created_at DESC, id DESC LIMIT 50", (user_id,))
        rows = cur.fetchall()
        reports = []
        for row in rows:
            for key in ("parsed_data", "analysis_data"):
                if isinstance(row.get(key), str):
                    try:
                        row[key] = json.loads(row[key])
                    except (TypeError, json.JSONDecodeError):
                        row[key] = {}
            reports.append({"id": row["id"], "filename": row["filename"], "score": float(row["ats_score"] or 0),
                            "data": row.get("parsed_data") or {}, "analysis": row.get("analysis_data") or {},
                            "date": row["created_at"].isoformat() if row.get("created_at") else None})
        return jsonify({"success": True, "history": reports})
    except Error:
        app.logger.exception("Could not retrieve resume history")
        return json_response_error("Could not load your resume history. Check the Flask terminal.", 500)
    finally:
        if cur:
            cur.close()
        if conn and conn.is_connected():
            conn.close()


@app.route("/api/resume/parse", methods=["POST"])
def parse_resume_api():
    data = request.get_json(silent=True) or {}
    text = str(data.get("text", "")).strip()
    if not text:
        return json_response_error("Resume text is required.", 400)
    try:
        return jsonify({"success": True, "message": "Resume parsed successfully.", "data": parse_resume(text)})
    except Exception:
        app.logger.exception("Could not parse resume text")
        return json_response_error("Could not parse the resume. Check the Flask terminal.", 500)


@app.route("/api/job-match", methods=["POST"])
def job_match():
    data = request.get_json(silent=True) or {}
    resume_skills = data.get("resumeSkills", [])
    job_description = str(data.get("jobDescription", "")).strip()
    if not isinstance(resume_skills, list) or not resume_skills:
        return json_response_error("Resume skills are required.", 400)
    if not job_description:
        return json_response_error("Job description is required.", 400)
    try:
        result = match_resume_to_job(resume_skills, job_description)
        result["recommendations"] = generate_recommendations(resume_skills, result.get("missingSkills", []), result.get("jobSkills", []))
        return jsonify({"success": True, "message": "Job description matched successfully.", "data": result})
    except Exception:
        app.logger.exception("Could not match resume to job description")
        return json_response_error("Could not match the resume with the job description.", 500)


def init_database():
    try:
        ensure_tables()
        app.logger.info("Database tables checked successfully.")
    except Error:
        app.logger.exception("Database initialization failed; API will start, but database features will not work until fixed.")


init_database()

if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG", "0") == "1", host="127.0.0.1", port=5000, threaded=True)
