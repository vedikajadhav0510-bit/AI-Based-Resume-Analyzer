# =========================================
# RESUMEAI - RECOMMENDATION ENGINE
# =========================================


def generate_recommendations(
    resume_skills,
    missing_skills,
    job_skills
):
    """
    Generate personalized recommendations
    based on skills missing from the resume.
    """

    resume_skills = [
        skill.lower().strip()
        for skill in resume_skills
    ]

    missing_skills = [
        skill.lower().strip()
        for skill in missing_skills
    ]

    job_skills = [
        skill.lower().strip()
        for skill in job_skills
    ]


    recommendations = []


    # =========================================
    # SKILL RECOMMENDATION DATABASE
    # =========================================

    skill_recommendations = {

        "python": {
            "title": "Strengthen Python skills",
            "description":
                "Python is an important skill for this role. "
                "Add Python projects, data analysis work, or "
                "practical experience to demonstrate proficiency."
        },

        "sql": {
            "title": "Improve SQL proficiency",
            "description":
                "SQL is commonly used for extracting and "
                "analyzing data. Consider adding SQL projects "
                "and database-related experience."
        },

        "excel": {
            "title": "Develop Excel skills",
            "description":
                "Excel is required for this role. Consider "
                "adding experience with formulas, pivot tables, "
                "lookup functions, and data analysis."
        },

        "data analysis": {
            "title": "Add data analysis experience",
            "description":
                "Data analysis is a core requirement for this "
                "role. Highlight projects where you cleaned, "
                "analyzed, and interpreted datasets."
        },

        "pandas": {
            "title": "Learn Pandas",
            "description":
                "Pandas is widely used for data manipulation "
                "and analysis in Python. Add a project showing "
                "practical use of Pandas."
        },

        "numpy": {
            "title": "Learn NumPy",
            "description":
                "NumPy is useful for numerical computing and "
                "forms part of the Python data-analysis ecosystem."
        },

        "power bi": {
            "title": "Develop Power BI skills",
            "description":
                "Power BI is required for data visualization "
                "and reporting. Consider building an interactive "
                "dashboard project."
        },

        "tableau": {
            "title": "Develop Tableau skills",
            "description":
                "Tableau is used for data visualization and "
                "business intelligence. Add a dashboard project "
                "to demonstrate practical experience."
        },

        "statistics": {
            "title": "Strengthen Statistics knowledge",
            "description":
                "Statistics is important for interpreting data "
                "and identifying trends. Review descriptive "
                "statistics, probability, and hypothesis testing."
        },

        "a/b testing": {
            "title": "Learn A/B testing",
            "description":
                "A/B testing is useful for comparing different "
                "versions of a product or feature and measuring "
                "their impact."
        },

        "product analytics": {
            "title": "Learn Product Analytics",
            "description":
                "Product analytics helps teams understand "
                "user behavior, engagement, retention, and "
                "product performance."
        },

        "machine learning": {
            "title": "Highlight Machine Learning projects",
            "description":
                "Machine Learning can strengthen your technical "
                "profile. Highlight practical projects and "
                "explain the algorithms and results."
        },

        "rest apis": {
            "title": "Highlight REST API experience",
            "description":
                "REST APIs demonstrate backend and integration "
                "skills. Include projects showing how APIs were "
                "designed or consumed."
        }
    }


    # =========================================
    # GENERATE RECOMMENDATIONS
    # =========================================

    for skill in missing_skills:

        if skill in skill_recommendations:

            recommendation = skill_recommendations[skill]

        else:

            recommendation = {
                "title":
                    f"Develop {skill.title()} skills",

                "description":
                    f"{skill.title()} is mentioned in the "
                    "target job description but was not detected "
                    "in your resume. Consider learning this skill "
                    "and adding a relevant project or experience."
            }


        recommendations.append({

            "title":
                recommendation["title"],

            "description":
                recommendation["description"],

            "skill":
                skill,

            "priority":
                "high"
        })


    # =========================================
    # LIMIT RESULTS
    # =========================================

    recommendations = recommendations[:5]


    # =========================================
    # NO MISSING SKILLS
    # =========================================

    if not recommendations:

        recommendations.append({

            "title":
                "Your resume matches the required skills",

            "description":
                "Your resume contains the skills detected "
                "from the job description. Focus on improving "
                "your project descriptions and measurable "
                "achievements.",

            "skill":
                None,

            "priority":
                "low"
        })


    return recommendations