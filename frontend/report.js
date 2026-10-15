/* =========================================
   RESUMEAI - REPORT JAVASCRIPT
========================================= */


/* =========================================
   GET SAVED REPORT
========================================= */

function getSelectedResume() {

    const savedReport =
        localStorage.getItem("selectedResume");

    if (!savedReport) {
        return null;
    }

    try {

        return JSON.parse(savedReport);

    } catch (error) {

        console.error(
            "Could not read selected report:",
            error
        );

        return null;
    }
}


/* =========================================
   ESCAPE HTML
========================================= */

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =========================================
   FORMAT DATE
========================================= */

function formatReportDate(dateValue) {

    if (!dateValue) {
        return "Resume Analysis";
    }

    const date =
        new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Resume Analysis";
    }

    return date.toLocaleString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        }
    );
}


/* =========================================
   GET ATS SCORE
========================================= */

function getATSScore(report) {

    if (
        typeof report?.score === "number"
    ) {
        return report.score;
    }

    if (
        typeof report?.analysis?.atsScore === "number"
    ) {
        return report.analysis.atsScore;
    }

    if (
        typeof report?.analysis?.score === "number"
    ) {
        return report.analysis.score;
    }

    return 0;
}


/* =========================================
   GET ANALYSIS OBJECT
========================================= */

function getAnalysis(report) {

    /* -----------------------------------------
       NORMAL SAVED HISTORY STRUCTURE
    ----------------------------------------- */

    if (
        report?.analysis &&
        typeof report.analysis === "object"
    ) {

        return report.analysis;
    }


    /* -----------------------------------------
       NESTED STRUCTURE
    ----------------------------------------- */

    if (
        report?.analysis?.analysis &&
        typeof report.analysis.analysis === "object"
    ) {

        return report.analysis.analysis;
    }


    /* -----------------------------------------
       FALLBACK
    ----------------------------------------- */

    return {};
}
/* =========================================
   GET PARSED RESUME DATA
========================================= */

function getParsedResume(report) {

    /*
       Current backend structure:

       report.data
    */

    if (
        report?.data &&
        typeof report.data === "object"
    ) {
        return report.data;
    }

    /*
       Compatibility with nested structure:

       report.analysis.data
    */

    if (
        report?.analysis?.data &&
        typeof report.analysis.data === "object"
    ) {
        return report.analysis.data;
    }

    return {};
}


/* =========================================
   DISPLAY HEADER
========================================= */

function displayHeader(report) {

    const filename =
        document.getElementById(
            "reportFilename"
        );

    const date =
        document.getElementById(
            "reportDate"
        );


    if (filename) {

        filename.textContent =
            report.filename ||
            "Resume.pdf";
    }


    if (date) {

        date.textContent =
            formatReportDate(
                report.date
            );
    }
}


/* =========================================
   DISPLAY SCORE
========================================= */

function displayScore(report) {

    const score =
        getATSScore(report);

    const scoreElement =
        document.getElementById(
            "reportScore"
        );

    const scoreTitle =
        document.getElementById(
            "scoreTitle"
        );

    const scoreDescription =
        document.getElementById(
            "scoreDescription"
        );


    if (scoreElement) {

        scoreElement.textContent =
            score;
    }


    if (scoreTitle) {

        if (score >= 80) {

            scoreTitle.textContent =
                "Excellent Resume Score";

        }

        else if (score >= 60) {

            scoreTitle.textContent =
                "Good Resume Score";

        }

        else {

            scoreTitle.textContent =
                "Resume Needs Improvement";
        }
    }


    if (scoreDescription) {

        if (score >= 80) {

            scoreDescription.textContent =
                "Your resume has strong ATS compatibility. Keep refining it to make it even more effective.";

        }

        else if (score >= 60) {

            scoreDescription.textContent =
                "Your resume has a solid foundation, but some areas can be improved for better ATS performance.";

        }

        else {

            scoreDescription.textContent =
                "Your resume has several areas that could be improved to increase its ATS compatibility.";
        }
    }
}


/* =========================================
   DISPLAY SKILLS
========================================= */

function displaySkills(parsedResume) {

    const container =
        document.getElementById(
            "reportSkills"
        );

    const countElement =
        document.getElementById(
            "skillsCount"
        );


    if (!container) {
        return;
    }


    const skills =
        Array.isArray(
            parsedResume.skills
        )
            ? parsedResume.skills
            : [];


    if (countElement) {

        countElement.textContent =
            skills.length;
    }


    container.innerHTML = "";


    if (skills.length === 0) {

        container.innerHTML = `
            <div class="report-empty">
                No skills were detected.
            </div>
        `;

        return;
    }


    skills.forEach(
        function(skill) {

            const tag =
                document.createElement(
                    "span"
                );

            tag.className =
                "report-skill-tag";

            tag.textContent =
                skill;

            container.appendChild(
                tag
            );
        }
    );
}


/* =========================================
   DISPLAY EDUCATION
========================================= */

function displayEducation(parsedResume) {

    const container =
        document.getElementById(
            "reportEducation"
        );

    const countElement =
        document.getElementById(
            "educationCount"
        );


    if (!container) {
        return;
    }


    const education =
        Array.isArray(
            parsedResume.education
        )
            ? parsedResume.education
            : [];


    if (countElement) {

        countElement.textContent =
            education.length;
    }


    container.innerHTML = "";


    if (education.length === 0) {

        container.innerHTML = `
            <div class="report-empty">
                No education information detected.
            </div>
        `;

        return;
    }


    education.forEach(
        function(item) {

            const div =
                document.createElement(
                    "div"
                );

            div.className =
                "report-list-item";


            if (
                typeof item === "object"
            ) {

                div.innerHTML = `

                    <strong>
                        ${escapeHTML(
                            item.degree ||
                            item.title ||
                            "Education"
                        )}
                    </strong>

                    <p>
                        ${escapeHTML(
                            item.institution ||
                            item.school ||
                            item.university ||
                            ""
                        )}
                    </p>

                `;
            }

            else {

                div.innerHTML = `

                    <strong>
                        Education
                    </strong>

                    <p>
                        ${escapeHTML(item)}
                    </p>

                `;
            }


            container.appendChild(
                div
            );
        }
    );
}


/* =========================================
   DISPLAY EXPERIENCE
========================================= */

function displayExperience(parsedResume) {

    const container =
        document.getElementById(
            "reportExperience"
        );

    const countElement =
        document.getElementById(
            "experienceCount"
        );


    if (!container) {
        return;
    }


    const experience =
        Array.isArray(
            parsedResume.experience
        )
            ? parsedResume.experience
            : [];


    if (countElement) {

        countElement.textContent =
            experience.length;
    }


    container.innerHTML = "";


    if (experience.length === 0) {

        container.innerHTML = `
            <div class="report-empty">
                No experience information detected.
            </div>
        `;

        return;
    }


    experience.forEach(
        function(item) {

            const div =
                document.createElement(
                    "div"
                );

            div.className =
                "report-list-item";


            if (
                typeof item === "object"
            ) {

                div.innerHTML = `

                    <strong>
                        ${escapeHTML(
                            item.role ||
                            item.title ||
                            "Experience"
                        )}
                    </strong>

                    <p>
                        ${escapeHTML(
                            item.company ||
                            item.organization ||
                            item.description ||
                            ""
                        )}
                    </p>

                `;
            }

            else {

                div.innerHTML = `

                    <strong>
                        Experience
                    </strong>

                    <p>
                        ${escapeHTML(item)}
                    </p>

                `;
            }


            container.appendChild(
                div
            );
        }
    );
}


/* =========================================
   DISPLAY ATS FEEDBACK
========================================= */

function displayATSFeedback(report) {

    const container =
        document.getElementById(
            "atsFeedback"
        );

    if (!container) {
        return;
    }


    container.innerHTML = "";


    const analysis =
        getAnalysis(report);


    /*
       Backend currently returns:

       analysis.suggestions
    */

    let feedback = [];


    if (
        Array.isArray(
            analysis.feedback
        )
    ) {

        feedback.push(
            ...analysis.feedback
        );
    }


    if (
        Array.isArray(
            analysis.suggestions
        )
    ) {

        feedback.push(
            ...analysis.suggestions
        );
    }


    if (
        Array.isArray(
            analysis.improvements
        )
    ) {

        feedback.push(
            ...analysis.improvements
        );
    }


    /*
       Also create useful ATS feedback
       from the score and role analysis.
    */

    const score =
        getATSScore(report);


    if (score >= 80) {

        feedback.unshift({
            title: "Strong ATS Compatibility",
            description:
                "Your resume has a strong overall ATS score and contains a good amount of relevant resume content."
        });

    }

    else if (score >= 60) {

        feedback.unshift({
            title: "Moderate ATS Compatibility",
            description:
                "Your resume has a good foundation, but improving relevant keywords and resume sections can increase ATS compatibility."
        });

    }

    else {

        feedback.unshift({
            title: "ATS Compatibility Needs Improvement",
            description:
                "Your resume should be strengthened with more relevant skills, keywords, measurable achievements, and complete sections."
        });
    }


    /*
       Best-role feedback
    */

    if (
        analysis.bestRole &&
        analysis.bestRole.role
    ) {

        const bestRole =
            analysis.bestRole;

        feedback.push({
            title:
                "Best Matching Role: " +
                bestRole.role,

            description:
                "Current role match: " +
                bestRole.match +
                "%. Matched skills: " +
                (
                    Array.isArray(
                        bestRole.matchedSkills
                    )
                        ? bestRole.matchedSkills.join(", ")
                        : "None identified"
                ) +
                "."
        });


        /*
           Missing skills feedback
        */

        if (
            Array.isArray(
                bestRole.missingSkills
            ) &&
            bestRole.missingSkills.length > 0
        ) {

            feedback.push({
                title:
                    "Missing Job-Relevant Skills",

                description:
                    "Consider adding or developing: " +
                    bestRole.missingSkills.join(", ") +
                    "."
            });
        }
    }


    if (feedback.length === 0) {

        container.innerHTML = `

            <div class="feedback-item">

                <div class="feedback-icon">

                    <i class="fa-solid fa-circle-info"></i>

                </div>

                <p>
                    No additional ATS feedback is available for this analysis.
                </p>

            </div>

        `;

        return;
    }


    feedback.forEach(
        function(item) {

            const div =
                document.createElement(
                    "div"
                );

            div.className =
                "feedback-item";


            if (
                typeof item === "object"
            ) {

                div.innerHTML = `

                    <div class="feedback-icon">

                        <i class="fa-solid fa-lightbulb"></i>

                    </div>

                    <div>

                        ${
                            item.title
                                ? `
                                    <strong>
                                        ${escapeHTML(
                                            item.title
                                        )}
                                    </strong>
                                  `
                                : ""
                        }

                        <p>
                            ${escapeHTML(
                                item.description ||
                                item.message ||
                                JSON.stringify(item)
                            )}
                        </p>

                    </div>

                `;
            }

            else {

                div.innerHTML = `

                    <div class="feedback-icon">

                        <i class="fa-solid fa-lightbulb"></i>

                    </div>

                    <p>
                        ${escapeHTML(item)}
                    </p>

                `;
            }


            container.appendChild(
                div
            );
        }
    );
}

/* =========================================
   DISPLAY RECOMMENDATIONS
========================================= */

function displayRecommendations(report) {

    const container =
        document.getElementById(
            "reportRecommendations"
        );

    if (!container) {
        return;
    }


    container.innerHTML = "";


    const analysis =
        getAnalysis(report);


    /*
       GET RECOMMENDATIONS / SUGGESTIONS
       FROM ALL POSSIBLE DATA LEVELS
    */

    let recommendations = [];


    /* -----------------------------------------
       BACKEND SUGGESTIONS
       analysis.suggestions
    ----------------------------------------- */

    if (
        Array.isArray(
            analysis.suggestions
        )
    ) {

        recommendations.push(
            ...analysis.suggestions
        );
    }


    /* -----------------------------------------
       NESTED BACKEND SUGGESTIONS
       report.analysis.analysis.suggestions
    ----------------------------------------- */

    if (
        Array.isArray(
            report?.analysis?.analysis?.suggestions
        )
    ) {

        recommendations.push(
            ...report.analysis.analysis.suggestions
        );
    }


    /* -----------------------------------------
       DIRECT REPORT SUGGESTIONS
       report.suggestions
    ----------------------------------------- */

    if (
        Array.isArray(
            report?.suggestions
        )
    ) {

        recommendations.push(
            ...report.suggestions
        );
    }


    /* -----------------------------------------
       RECOMMENDATIONS
       analysis.recommendations
    ----------------------------------------- */

    if (
        Array.isArray(
            analysis.recommendations
        )
    ) {

        recommendations.push(
            ...analysis.recommendations
        );
    }


    /* -----------------------------------------
       DIRECT REPORT RECOMMENDATIONS
    ----------------------------------------- */

    if (
        Array.isArray(
            report?.recommendations
        )
    ) {

        recommendations.push(
            ...report.recommendations
        );
    }


    /* -----------------------------------------
       ADD MISSING SKILLS
    ----------------------------------------- */

    const bestRole =
        analysis?.bestRole ||
        report?.analysis?.bestRole ||
        report?.analysis?.analysis?.bestRole;


    if (
        bestRole &&
        Array.isArray(
            bestRole.missingSkills
        ) &&
        bestRole.missingSkills.length > 0
    ) {

        recommendations.push({

            title:
                "Develop Missing " +
                (
                    bestRole.role ||
                    "Role"
                ) +
                " Skills",

            description:
                "Focus on developing these relevant skills: " +
                bestRole.missingSkills.join(", ") +
                "."
        });
    }


    /* -----------------------------------------
       REMOVE DUPLICATES
    ----------------------------------------- */

    const uniqueRecommendations =
        [];

    const seen =
        new Set();


    recommendations.forEach(
        function(item) {

            const title =
                typeof item === "object"
                    ? (
                        item.title ||
                        item.skill ||
                        "Improvement Recommendation"
                    )
                    : "Improvement Recommendation";


            const description =
                typeof item === "object"
                    ? (
                        item.description ||
                        item.message ||
                        ""
                    )
                    : String(item);


            const key =
                title +
                "|" +
                description;


            if (
                !seen.has(key)
            ) {

                seen.add(key);

                uniqueRecommendations.push({

                    title:
                        title,

                    description:
                        description
                });
            }

        }
    );


    /* -----------------------------------------
       NO RECOMMENDATIONS
    ----------------------------------------- */

    if (
        uniqueRecommendations.length === 0
    ) {

        container.innerHTML = `

            <div class="report-empty">

                <i class="fa-solid fa-circle-info"></i>

                <p>
                    No improvement suggestions
                    are available for this analysis.
                </p>

            </div>

        `;

        return;
    }


    /* -----------------------------------------
       DISPLAY RECOMMENDATIONS
    ----------------------------------------- */

    uniqueRecommendations.forEach(
        function(item, index) {

            const div =
                document.createElement(
                    "div"
                );


            div.className =
                "recommendation-item";


            div.innerHTML = `

                <div class="recommendation-number">

                    ${index + 1}

                </div>


                <div class="recommendation-content">

                    <h3>

                        ${escapeHTML(
                            item.title
                        )}

                    </h3>


                    <p>

                        ${escapeHTML(
                            item.description
                        )}

                    </p>

                </div>

            `;


            container.appendChild(
                div
            );

        }
    );

}


    
/* =========================================
   SIDEBAR
========================================= */

function toggleSidebar() {

    const sidebar =
        document.getElementById(
            "sidebar"
        );

    if (sidebar) {

        sidebar.classList.toggle(
            "open"
        );
    }
}


/* =========================================
   LOGOUT
========================================= */

function logoutUser() {

    const confirmLogout =
        confirm(
            "Are you sure you want to logout?"
        );


    if (confirmLogout) {

        window.location.href =
            "index.html";
    }
}


/* =========================================
   INITIALIZE REPORT
========================================= */

function initializeReport() {

    const report =
        getSelectedResume();


    if (!report) {

        alert(
            "No saved resume report was selected."
        );

        window.location.href =
            "history.html";

        return;
    }


    console.log(
        "Selected report:",
        report
    );


    console.log(
        "Analysis:",
        getAnalysis(report)
    );


    displayHeader(
        report
    );


    displayScore(
        report
    );


    const parsedResume =
        getParsedResume(
            report
        );


    displaySkills(
        parsedResume
    );


    displayEducation(
        parsedResume
    );


    displayExperience(
        parsedResume
    );


    displayATSFeedback(
        report
    );


    displayRecommendations(
        report
    );
}

/* =========================================
   START
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeReport
);

/* =========================================
   DOWNLOAD REPORT AS PDF
========================================= */

function downloadReportPDF(event) {

    if (event) {
        event.preventDefault();
    }

    const filenameElement =
        document.getElementById(
            "reportFilename"
        );

    let filename =
        filenameElement
            ? filenameElement.textContent.trim()
            : "ResumeAI Analysis Report";

    filename =
        filename.replace(
            /\.pdf$/i,
            ""
        );

    const originalTitle =
        document.title;

    document.title =
        filename +
        " - ResumeAI Analysis Report";


    setTimeout(
        function() {

            window.print();

            setTimeout(
                function() {

                    document.title =
                        originalTitle;

                },
                1000
            );

        },
        150
    );
}