# =========================================
# RESUMEAI - ATS ANALYZER
# =========================================


# =========================================
# JOB ROLE SKILL REQUIREMENTS
# =========================================

# =========================================
# JOB ROLE REQUIREMENTS
# =========================================

JOB_ROLES = {

    "Data Analyst": {

        "core_skills": {
            "SQL",
            "Excel",
            "Data Analysis"
        },

        "important_skills": {
            "Python",
            "Power BI",
            "Tableau",
            "Pandas",
            "NumPy"
        },

        "optional_skills": {
            "Machine Learning",
            "Statistics"
        }
    },


    "Business Analyst": {

        "core_skills": {
            "SQL",
            "Excel",
            "Data Analysis"
        },

        "important_skills": {
            "Power BI",
            "Tableau",
            "Python"
        },

        "optional_skills": {
            "REST APIs",
            "Machine Learning"
        }
    },


    "BI Analyst": {

        "core_skills": {
            "SQL",
            "Power BI",
            "Excel"
        },

        "important_skills": {
            "Tableau",
            "Data Analysis",
            "Python"
        },

        "optional_skills": {
            "Pandas",
            "NumPy"
        }
    },


    "Product Analyst": {

        "core_skills": {
            "SQL",
            "Data Analysis"
        },

        "important_skills": {
            "Python",
            "Excel",
            "Statistics"
        },

        "optional_skills": {
            "Product Analytics",
            "A/B Testing",
            "Power BI",
            "Tableau"
        }
    }
}


# =========================================
# SKILL ALIASES
# =========================================

SKILL_ALIASES = {

    "mysql": "sql",

    "postgresql": "sql",

    "postgres": "sql",

    "oracle": "sql",

    "mssql": "sql",

    "powerbi": "power bi",

    "ms excel": "excel",

    "microsoft excel": "excel",

    "ml": "machine learning",

    "ai": "artificial intelligence",

    "nlp":
        "natural language processing"
}
# =========================================
# NORMALIZE SKILLS
# =========================================

def normalize_skills(skills):
    """
    Normalize resume skills and apply skill aliases.
    """

    normalized = set()

    for skill in skills:

        if not skill:
            continue

        skill_clean = skill.strip().lower()

        if not skill_clean:
            continue

        # Apply alias if available
        canonical_skill = SKILL_ALIASES.get(
            skill_clean,
            skill_clean
        )

        normalized.add(canonical_skill)

    return normalized


# =========================================
# CONTACT SCORE
# =========================================

def calculate_contact_score(resume):
    """
    Contact information contributes 10 points.
    """

    score = 0

    if resume.get("name"):
        score += 3

    if resume.get("email"):
        score += 4

    if resume.get("phone"):
        score += 3

    return score


# =========================================
# SECTION SCORE
# =========================================

def calculate_section_score(resume):
    """
    Important resume sections contribute 10 points.
    """

    sections = [
        "summary",
        "education",
        "experience",
        "projects",
        "certifications"
    ]

    completed_sections = 0

    for section in sections:

        value = resume.get(section)

        if value:

            if isinstance(value, list):

                if len(value) > 0:
                    completed_sections += 1

            elif isinstance(value, str):

                if value.strip():
                    completed_sections += 1

    return completed_sections * 2


# =========================================
# SKILLS SCORE
# =========================================

def calculate_skills_score(resume):
    """
    Skills contribute up to 20 points.

    A resume with more relevant technical skills
    receives a higher score.
    """

    skills = resume.get("skills", [])

    skill_count = len(skills)

    if skill_count >= 10:
        return 20

    if skill_count >= 8:
        return 18

    if skill_count >= 6:
        return 16

    if skill_count >= 4:
        return 13

    if skill_count >= 2:
        return 9

    if skill_count == 1:
        return 5

    return 0


# =========================================
# EDUCATION SCORE
# =========================================

def calculate_education_score(resume):
    """
    Education contributes 15 points.
    """

    education = resume.get("education", [])

    if not education:
        return 0

    if len(education) >= 2:
        return 15

    return 12


# =========================================
# EXPERIENCE SCORE
# =========================================

def calculate_experience_score(resume):
    """
    Experience contributes 15 points.
    """

    experience = resume.get("experience", [])

    if not experience:
        return 0

    if len(experience) >= 4:
        return 15

    if len(experience) >= 2:
        return 12

    return 8


# =========================================
# PROJECT SCORE
# =========================================

def calculate_project_score(resume):
    """
    Projects contribute 15 points.
    """

    projects = resume.get("projects", [])

    if not projects:
        return 0

    if len(projects) >= 4:
        return 15

    if len(projects) >= 2:
        return 12

    return 8


# =========================================
# CERTIFICATION SCORE
# =========================================

def calculate_certification_score(resume):
    """
    Certifications contribute 5 points.
    """

    certifications = resume.get(
        "certifications",
        []
    )

    if not certifications:
        return 0

    if len(certifications) >= 2:
        return 5

    return 3


# =========================================
# SUMMARY SCORE
# =========================================

def calculate_summary_score(resume):
    """
    Summary contributes 10 points.
    """

    summary = resume.get(
        "summary",
        []
    )

    if not summary:
        return 0

    text = " ".join(summary).strip()

    if len(text) >= 150:
        return 10

    if len(text) >= 80:
        return 8

    if len(text) >= 40:
        return 5

    return 3


# =========================================
# ROLE MATCHING
# =========================================

def calculate_role_matches(resume):
    """
    Calculate weighted job-role matches.

    Core skills:
        60% of role match

    Important skills:
        30% of role match

    Optional skills:
        10% of role match
    """

    resume_skills = normalize_skills(
        resume.get("skills", [])
    )

    role_matches = []

    for role, requirements in JOB_ROLES.items():

        core_skills = normalize_skills(
            requirements["core_skills"]
        )

        important_skills = normalize_skills(
            requirements["important_skills"]
        )

        optional_skills = normalize_skills(
            requirements["optional_skills"]
        )

        # -----------------------------------------
        # Find matched skills
        # -----------------------------------------

        matched_core = (
            resume_skills
            & core_skills
        )

        matched_important = (
            resume_skills
            & important_skills
        )

        matched_optional = (
            resume_skills
            & optional_skills
        )

        # -----------------------------------------
        # Calculate weighted score
        # -----------------------------------------

        core_percentage = (
            len(matched_core) / len(core_skills)
            if core_skills
            else 0
        )

        important_percentage = (
            len(matched_important) / len(important_skills)
            if important_skills
            else 0
        )

        optional_percentage = (
            len(matched_optional) / len(optional_skills)
            if optional_skills
            else 0
        )

        match_percentage = round(
            (core_percentage * 60)
            + (important_percentage * 30)
            + (optional_percentage * 10)
        )

        # -----------------------------------------
        # Missing skills
        # -----------------------------------------

        missing_core = (
            core_skills - resume_skills
        )

        missing_important = (
            important_skills - resume_skills
        )

        missing_optional = (
            optional_skills - resume_skills
        )

        # -----------------------------------------
        # Combined matched skills
        # -----------------------------------------

        matched_skills = (
            matched_core
            | matched_important
            | matched_optional
        )

        # -----------------------------------------
        # Add role result
        # -----------------------------------------

        role_matches.append({

            "role": role,

            "match": match_percentage,

            "matchedSkills":
                sorted(matched_skills),

            "missingCoreSkills":
                sorted(missing_core),

            "missingImportantSkills":
                sorted(missing_important),

            "missingOptionalSkills":
                sorted(missing_optional)

        })

    # -----------------------------------------
    # Rank roles
    # -----------------------------------------

    role_matches.sort(
        key=lambda item: (
            item["match"],
            len(item["matchedSkills"]),
            -len(item["missingCoreSkills"])
        ),
        reverse=True
    )

    return role_matches


# =========================================
# IMPROVEMENT SUGGESTIONS
# =========================================

def generate_suggestions(
    resume,
    role_matches
):
    """
    Generate explainable resume improvement suggestions.
    """

    suggestions = []


    # -----------------------------------------
    # Summary
    # -----------------------------------------

    if not resume.get("summary"):

        suggestions.append({

            "title":
                "Add a professional summary",

            "description":
                "Add a concise summary highlighting your experience, skills, and career objective."

        })


    # -----------------------------------------
    # Experience
    # -----------------------------------------

    if not resume.get("experience"):

        suggestions.append({

            "title":
                "Add experience",

            "description":
                "Include internships, work experience, freelance work, or relevant academic experience."

        })


    # -----------------------------------------
    # Projects
    # -----------------------------------------

    if not resume.get("projects"):

        suggestions.append({

            "title":
                "Add projects",

            "description":
                "Include relevant projects with technologies used and measurable outcomes."

        })


    # -----------------------------------------
    # Certifications
    # -----------------------------------------

    if not resume.get("certifications"):

        suggestions.append({

            "title":
                "Add certifications",

            "description":
                "Relevant certifications can strengthen your technical profile."

        })


    # -----------------------------------------
    # Best role skill recommendations
    # -----------------------------------------

    if role_matches:

        best_role = role_matches[0]


        missing_core = (
            best_role.get(
                "missingCoreSkills",
                []
            )
        )


        missing_important = (
            best_role.get(
                "missingImportantSkills",
                []
            )
        )


        if missing_core:

            suggestions.append({

                "title":
                    f"Develop core {best_role['role']} skills",

                "description":
                    "These core skills are important for this role: "
                    +
                    ", ".join(
                        missing_core
                    )
                    +
                    "."

            })


        elif missing_important:

            suggestions.append({

                "title":
                    f"Strengthen {best_role['role']} skills",

                "description":
                    "Consider developing these important skills: "
                    +
                    ", ".join(
                        missing_important
                    )
                    +
                    "."

            })


    return suggestions
# =========================================
# MAIN ATS ANALYSIS
# =========================================

def analyze_resume(resume):
    """
    Perform complete ATS analysis.
    """

    contact_score = calculate_contact_score(
        resume
    )

    section_score = calculate_section_score(
        resume
    )

    skills_score = calculate_skills_score(
        resume
    )

    education_score = calculate_education_score(
        resume
    )

    experience_score = calculate_experience_score(
        resume
    )

    project_score = calculate_project_score(
        resume
    )

    certification_score = calculate_certification_score(
        resume
    )

    summary_score = calculate_summary_score(
        resume
    )


    # -----------------------------------------
    # Total score
    # -----------------------------------------

    total_score = (
        contact_score
        + section_score
        + skills_score
        + education_score
        + experience_score
        + project_score
        + certification_score
        + summary_score
    )


    # Keep score between 0 and 100
    total_score = min(
        max(total_score, 0),
        100
    )


    # -----------------------------------------
    # Role matching
    # -----------------------------------------

    role_matches = calculate_role_matches(
        resume
    )


    # -----------------------------------------
    # Suggestions
    # -----------------------------------------

    suggestions = generate_suggestions(
        resume,
        role_matches
    )


    # -----------------------------------------
    # Return complete analysis
    # -----------------------------------------

    return {

        "atsScore":
            total_score,

        "scoreBreakdown": {

            "contact":
                contact_score,

            "sections":
                section_score,

            "skills":
                skills_score,

            "education":
                education_score,

            "experience":
                experience_score,

            "projects":
                project_score,

            "certifications":
                certification_score,

            "summary":
                summary_score

        },

        "skillsDetected":
            len(resume.get("skills", [])),

        "roleMatches":
            role_matches,

        "bestRole":
            role_matches[0]
            if role_matches
            else None,

        "suggestions":
            suggestions

    }