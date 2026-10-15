import re


# =========================================
# COMMON TECHNICAL SKILLS
# =========================================

SKILLS_DATABASE = {
    "Python",
    "Java",
    "C",
    "C++",
    "C#",
    "JavaScript",
    "TypeScript",
    "HTML",
    "CSS",
    "React",
    "Angular",
    "Node.js",
    "Flask",
    "Django",
    "FastAPI",
    "SQL",
    "MySQL",
    "PostgreSQL",
    "MongoDB",
    "Oracle",
    "Git",
    "GitHub",
    "Docker",
    "AWS",
    "Azure",
    "Power BI",
    "Tableau",
    "Excel",
    "Machine Learning",
    "Deep Learning",
    "Natural Language Processing",
    "Artificial Intelligence",
    "Data Analysis",
    "Data Science",
    "Pandas",
    "NumPy",
    "Scikit-learn",
    "TensorFlow",
    "PyTorch",
    "REST API",
    "REST APIs",
    "Bootstrap",
    "Tailwind CSS"
}


# =========================================
# EMAIL EXTRACTION
# =========================================

def extract_email(text):
    """Extract the first email address from resume text."""

    pattern = r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"

    match = re.search(pattern, text)

    if match:
        return match.group(0)

    return None


# =========================================
# PHONE EXTRACTION
# =========================================

def extract_phone(text):
    """Extract a phone number from resume text."""

    pattern = r"(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}"

    match = re.search(pattern, text)

    if match:
        return match.group(0)

    return None


# =========================================
# NAME EXTRACTION
# =========================================

def extract_name(text):
    """
    Estimate the candidate's name.

    For the first version, we inspect the first
    few non-empty lines of the resume.
    """

    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    if not lines:
        return None

    # Ignore obvious headings
    ignored_words = {
        "resume",
        "curriculum vitae",
        "cv",
        "contact",
        "summary",
        "profile"
    }

    for line in lines[:5]:

        cleaned = line.strip()

        if cleaned.lower() in ignored_words:
            continue

        # Names normally contain letters/spaces
        if re.fullmatch(
            r"[A-Za-z][A-Za-z .'-]{2,60}",
            cleaned
        ):

            # Avoid selecting long descriptive sentences
            if len(cleaned.split()) <= 5:
                return cleaned

    return None


# =========================================
# SKILLS EXTRACTION
# =========================================

def extract_skills(text):
    """Find known technical skills in the resume."""

    found_skills = []

    text_lower = text.lower()

    for skill in SKILLS_DATABASE:

        # Case-insensitive search
        pattern = r"(?<!\w)" + re.escape(skill.lower()) + r"(?!\w)"

        if re.search(pattern, text_lower):

            found_skills.append(skill)

    # Sort alphabetically
    found_skills.sort()

    return found_skills


# =========================================
# SECTION EXTRACTION
# =========================================

def extract_section(text, headings):
    """
    Extract text belonging to a resume section.

    Example:
        EDUCATION
        XYZ College
        2023-2027

        SKILLS
        Python, SQL

    Calling extract_section(text, ["education"])
    returns the education content.
    """

    lines = text.splitlines()

    start_index = None

    for index, line in enumerate(lines):

        normalized = line.strip().lower()

        if normalized in headings:

            start_index = index + 1
            break

    if start_index is None:
        return []

    section_lines = []

    known_sections = {
        "summary",
        "profile",
        "objective",
        "education",
        "skills",
        "technical skills",
        "experience",
        "work experience",
        "projects",
        "certifications",
        "certificates",
        "achievements",
        "contact"
    }

    for line in lines[start_index:]:

        normalized = line.strip().lower()

        if normalized in known_sections:
            break

        if line.strip():
            section_lines.append(line.strip())

    return section_lines


# =========================================
# EDUCATION
# =========================================

def extract_education(text):
    """Extract the education section."""

    return extract_section(
        text,
        {
            "education",
            "academic background",
            "educational background"
        }
    )


# =========================================
# EXPERIENCE
# =========================================

def extract_experience(text):
    """Extract the experience section."""

    return extract_section(
        text,
        {
            "experience",
            "work experience",
            "professional experience",
            "employment"
        }
    )


# =========================================
# PROJECTS
# =========================================

def extract_projects(text):
    """Extract the projects section."""

    return extract_section(
        text,
        {
            "projects",
            "academic projects",
            "personal projects"
        }
    )


# =========================================
# CERTIFICATIONS
# =========================================

def extract_certifications(text):
    """Extract the certifications section."""

    return extract_section(
        text,
        {
            "certifications",
            "certificates",
            "certification"
        }
    )


# =========================================
# SUMMARY
# =========================================

def extract_summary(text):
    """Extract the summary/profile/objective section."""

    return extract_section(
        text,
        {
            "summary",
            "professional summary",
            "profile",
            "objective",
            "career objective"
        }
    )


# =========================================
# COMPLETE RESUME PARSER
# =========================================

def parse_resume(text):
    """
    Parse raw resume text into structured data.
    """

    return {
        "name": extract_name(text),

        "email": extract_email(text),

        "phone": extract_phone(text),

        "skills": extract_skills(text),

        "summary": extract_summary(text),

        "education": extract_education(text),

        "experience": extract_experience(text),

        "projects": extract_projects(text),

        "certifications": extract_certifications(text)
    }