
import os
import getpass
import mysql.connector
from werkzeug.security import generate_password_hash

email = input("Enter your registered email: ").strip().lower()
password = getpass.getpass("Enter your NEW password (minimum 8 characters): ")
confirm = getpass.getpass("Confirm your NEW password: ")

if len(password) < 8:
    print("Password must contain at least 8 characters.")
    raise SystemExit

if password != confirm:
    print("Passwords do not match.")
    raise SystemExit

conn = None
cursor = None

try:
    conn = mysql.connector.connect(
        host=os.environ.get("RESUMEAI_DB_HOST", "127.0.0.1"),
        user=os.environ.get("RESUMEAI_DB_USER", "root"),
        password=os.environ.get("RESUMEAI_DB_PASSWORD", ""),
        database=os.environ.get("RESUMEAI_DB_NAME", "resumeai_db"),
        port=int(os.environ.get("RESUMEAI_DB_PORT", "3306"))
    )

    cursor = conn.cursor()
    cursor.execute(
        "SELECT id FROM users WHERE LOWER(email) = %s",
        (email,)
    )
    rows = cursor.fetchall()

    if len(rows) != 1:
        print("Expected exactly one matching account. No changes made.")
        raise SystemExit

    new_hash = generate_password_hash(password)

    cursor.execute(
        "UPDATE users SET password_hash = %s WHERE id = %s",
        (new_hash, rows[0][0])
    )
    conn.commit()

    print("Password reset successful. You can now log in.")

except mysql.connector.Error as error:
    print("Database error:", error)

finally:
    if cursor is not None:
        cursor.close()
    if conn is not None and conn.is_connected():
        conn.close()
