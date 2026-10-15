/* =========================================
   RESUMEAI - JOB MATCH JAVASCRIPT
========================================= */


/* =========================================
   BACKEND API
========================================= */

const API_URL =
    "http://127.0.0.1:5000";

const apiFetch = (window.ResumeAPI && window.ResumeAPI.fetchWithTimeout) ||
    function (url, options) { return fetch(url, options); };


/* =========================================
   GET HTML ELEMENTS
========================================= */

const jobDescription =
    document.getElementById("jobDescription");

const matchJobBtn =
    document.getElementById("matchJobBtn");

const jobMatchResults =
    document.getElementById("jobMatchResults");

const matchScore =
    document.getElementById("matchScore");

const matchedSkills =
    document.getElementById("matchedSkills");

const missingSkills =
    document.getElementById("missingSkills");

const jobSkills =
    document.getElementById("jobSkills");

const recommendationsList =
    document.getElementById("recommendationsList");


/* =========================================
   GET LATEST RESUME ANALYSIS
========================================= */

function getLatestAnalysis() {

    const savedAnalysis =
        localStorage.getItem("latestAnalysis");

    if (!savedAnalysis) {
        return null;
    }

    try {

        return JSON.parse(savedAnalysis);

    } catch (error) {

        console.error(
            "Could not read latest analysis:",
            error
        );

        return null;
    }
}


/* =========================================
   CREATE SKILL TAG
========================================= */

function createSkillTag(skill, type) {

    const tag =
        document.createElement("span");

    tag.className =
        "skill-tag " + type;

    tag.textContent =
        skill;

    return tag;
}


/* =========================================
   DISPLAY SKILLS
========================================= */

function displaySkills(
    container,
    skills,
    type,
    emptyMessage
) {

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (
        !skills ||
        skills.length === 0
    ) {

        const message =
            document.createElement("p");

        message.textContent =
            emptyMessage;

        container.appendChild(message);

        return;
    }

    skills.forEach(function(skill) {

        const tag =
            createSkillTag(
                skill,
                type
            );

        container.appendChild(tag);

    });
}


/* =========================================
   DISPLAY AI RECOMMENDATIONS
========================================= */

function displayRecommendations(
    recommendations
) {

    console.log(
        "AI Recommendations received:",
        recommendations
    );


    if (!recommendationsList) {

        console.error(
            "ERROR: recommendationsList element not found."
        );

        return;
    }


    recommendationsList.innerHTML = "";


    if (
        !Array.isArray(recommendations) ||
        recommendations.length === 0
    ) {

        recommendationsList.innerHTML = `
            <div class="recommendations-empty">

                <i class="fa-solid fa-circle-info"></i>

                <span>
                    No additional recommendations available.
                </span>

            </div>
        `;

        return;
    }


    recommendations.forEach(
        function(recommendation, index) {

            const item =
                document.createElement("div");

            item.className =
                "recommendation-item";


            item.innerHTML = `

                <div class="recommendation-number">
                    ${String(index + 1).padStart(2, "0")}
                </div>

                <div class="recommendation-content">

                    <div class="recommendation-title-row">

                        <strong>
                            ${recommendation.title || "Recommendation"}
                        </strong>

                        <span class="recommendation-priority">
                            ${recommendation.priority || "high"}
                        </span>

                    </div>

                    <p>
                        ${recommendation.description || ""}
                    </p>

                </div>

            `;


            recommendationsList.appendChild(item);

        }
    );


    console.log(
        "AI Recommendations rendered successfully."
    );
}


/* =========================================
   MATCH RESUME WITH JOB
========================================= */

async function matchResumeToJob() {

    const description =
        jobDescription.value.trim();


    /* -------------------------------------
       Check job description
    ------------------------------------- */

    if (!description) {

        alert(
            "Please paste a job description first."
        );

        return;
    }


    /* -------------------------------------
       Get latest resume analysis
    ------------------------------------- */

    const latestAnalysis =
        getLatestAnalysis();


    if (!latestAnalysis) {

        alert(
            "Please analyze your resume first."
        );

        return;
    }


    /* -------------------------------------
       Get resume skills
    ------------------------------------- */

    const resumeData =
        latestAnalysis.data;


    if (
        !resumeData ||
        !Array.isArray(resumeData.skills)
    ) {

        alert(
            "Resume skills could not be found. Please analyze your resume again."
        );

        return;
    }


    /* -------------------------------------
       Disable button
    ------------------------------------- */

    matchJobBtn.disabled = true;

    matchJobBtn.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Matching Resume...
    `;


    try {

        /* ---------------------------------
           Send request to Flask
        --------------------------------- */

        const response =
            await apiFetch(
                `${API_URL}/api/job-match`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        resumeSkills:
                            resumeData.skills,

                        jobDescription:
                            description

                    })
                }
            );


        /* ---------------------------------
           Convert response to JSON
        --------------------------------- */

        const result =
            await response.json();


        /* ---------------------------------
           Check response
        --------------------------------- */

        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Job matching failed."
            );
        }


        /* ---------------------------------
           Get analysis result
        --------------------------------- */

        const analysis =
            result.data;


        console.log(
            "Complete Job Match Response:",
            analysis
        );


        /* ---------------------------------
           Display match score
        --------------------------------- */

        matchScore.textContent =
            analysis.matchScore + "%";


        /* ---------------------------------
           Display matched skills
        --------------------------------- */

        displaySkills(

            matchedSkills,

            analysis.matchedSkills,

            "matched",

            "No matching skills found."

        );


        /* ---------------------------------
           Display missing skills
        --------------------------------- */

        displaySkills(

            missingSkills,

            analysis.missingSkills,

            "missing",

            "Great! No missing skills detected."

        );


        /* ---------------------------------
           Display job requirements
        --------------------------------- */

        displaySkills(

            jobSkills,

            analysis.jobSkills,

            "job",

            "No skills detected."

        );


        /* ---------------------------------
           Display AI recommendations
        --------------------------------- */

        displayRecommendations(
            analysis.recommendations
        );


        /* ---------------------------------
           Show results
        --------------------------------- */

        jobMatchResults.style.display =
            "block";


        /* ---------------------------------
           Save job match result
        --------------------------------- */

        localStorage.setItem(

            "latestJobMatch",

            JSON.stringify({

                jobDescription:
                    description,

                result:
                    analysis,

                date:
                    new Date().toISOString()

            })

        );


        /* ---------------------------------
           Scroll to results
        --------------------------------- */

        jobMatchResults.scrollIntoView({

            behavior: "smooth"

        });


    } catch (error) {

        console.error(
            "Job matching error:",
            error
        );

        alert(
            "Unable to connect to the backend. " +
            "Please make sure the Flask server is running."
        );


    } finally {

        /* ---------------------------------
           Restore button
        --------------------------------- */

        matchJobBtn.disabled =
            false;

        matchJobBtn.innerHTML = `
            <i class="fa-solid fa-magnifying-glass-chart"></i>
            Match My Resume
        `;
    }
}


/* =========================================
   BUTTON EVENT
========================================= */

if (matchJobBtn) {

    matchJobBtn.addEventListener(
        "click",
        matchResumeToJob
    );

}