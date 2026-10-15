# =========================================
# RESUMEAI - JOB DESCRIPTION MATCHER
# =========================================


# =========================================
# SKILL ALIASES
# =========================================

SKILL_ALIASES = {

    "python": [
        "python"
    ],

    "sql": [
        "sql",
        "mysql",
        "postgresql",
        "postgres"
    ],

    "excel": [
        "excel",
        "microsoft excel"
    ],

    "power bi": [
        "power bi",
        "powerbi"
    ],

    "tableau": [
        "tableau"
    ],

    "pandas": [
        "pandas"
    ],

    "numpy": [
        "numpy"
    ],

    "statistics": [
        "statistics",
        "statistical analysis"
    ],

    "data analysis": [
        "data analysis",
        "data analytics",
        "data analyst"
    ],

    "machine learning": [
        "machine learning",
        "machine-learning",
        "ml"
    ],

    "artificial intelligence": [
        "artificial intelligence",
        "artificial intelligence",
        "ai"
    ],

    "javascript": [
        "javascript",
        "js"
    ],

    "html": [
        "html"
    ],

    "css": [
        "css"
    ],

    "flask": [
        "flask"
    ],

    "git": [
        "git"
    ],

    "github": [
        "github"
    ],

    "rest apis": [
        "rest api",
        "rest apis",
        "restful api",
        "restful apis"
    ],

    "product analytics": [
        "product analytics",
        "product analysis"
    ],

    "a/b testing": [
        "a/b testing",
        "ab testing",
        "a-b testing"
    ]

}


# =========================================
# NORMALIZE TEXT
# =========================================

def normalize_text(text):
    """
    Convert text into a consistent format
    so that skill matching becomes easier.
    """

    if not text:
        return ""

    return (
        text
        .lower()
        .replace("\n", " ")
        .replace("\r", " ")
    )


# =========================================
# EXTRACT SKILLS FROM JOB DESCRIPTION
# =========================================

def extract_job_skills(job_description):
    """
    Detect known technical skills from
    the supplied job description.
    """

    text = normalize_text(
            job_description
        )

    detected_skills = []

    for skill, aliases in SKILL_ALIASES.items():

        for alias in aliases:

            if alias in text:

                detected_skills.append(
                    skill
                )

                break

    return sorted(
        set(detected_skills)
    )


# =========================================
# NORMALIZE RESUME SKILLS
# =========================================

def normalize_resume_skills(resume_skills):
    """
    Convert resume skill names into the
    same format used by the matcher.
    """

    normalized_skills = []

    for resume_skill in resume_skills:

        skill = normalize_text(
                resume_skill
            )

        for canonical_skill, aliases in SKILL_ALIASES.items():

            if (
                skill == canonical_skill
                or skill in aliases
            ):

                normalized_skills.append(
                    canonical_skill
                )

                break

    return sorted(
        set(normalized_skills)
    )


# =========================================
# CALCULATE JOB MATCH
# =========================================

def match_resume_to_job(
    resume_skills,
    job_description
):
    """
    Compare resume skills with skills
    detected from a job description.
    """

    resume_skills = normalize_resume_skills(
            resume_skills
        )

    job_skills = extract_job_skills(
            job_description
        )

    if not job_skills:

        return {

            "matchScore": 0,

            "matchedSkills": [],

            "missingSkills": [],

            "jobSkills": [],

            "resumeSkills": resume_skills

        }

    matched_skills = []

    missing_skills = []

    for skill in job_skills:

        if skill in resume_skills:

            matched_skills.append(
                skill
            )

        else:

            missing_skills.append(
                skill
            )

    match_score = round(
        (
            len(matched_skills)
            /
            len(job_skills)
        )
        * 100
    )

    return {

        "matchScore": match_score,

        "matchedSkills":
            matched_skills,

        "missingSkills":
            missing_skills,

        "jobSkills":
            job_skills,

        "resumeSkills":
            resume_skills

    }