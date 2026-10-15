/* =========================================
   RESUMEAI - DASHBOARD JAVASCRIPT
========================================= */


/* =========================================
   SIDEBAR TOGGLE
========================================= */

function toggleSidebar() {

    const sidebar =
        document.getElementById("sidebar");

    if (sidebar) {
        sidebar.classList.toggle("open");
    }
}


/* =========================================
   CLOSE SIDEBAR WHEN CLICKING OUTSIDE
========================================= */

document.addEventListener(
    "click",
    function(event) {

        const sidebar =
            document.getElementById("sidebar");

        const toggle =
            document.querySelector(".sidebar-toggle");

        if (
            window.innerWidth <= 800 &&
            sidebar &&
            toggle &&
            sidebar.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            !toggle.contains(event.target)
        ) {

            sidebar.classList.remove("open");
        }
    }
);


/* =========================================
   NUMBER ANIMATION
========================================= */

function animateNumber(
    element,
    target,
    duration = 1200
) {

    if (!element) {
        return;
    }

    target =
        Number(target) || 0;

    let start = 0;

    const startTime =
        performance.now();


    function update(currentTime) {

        const elapsed =
            currentTime - startTime;

        const progress =
            Math.min(
                elapsed / duration,
                1
            );

        const value =
            Math.floor(
                progress * target
            );

        element.textContent =
            value;


        if (progress < 1) {

            requestAnimationFrame(
                update
            );

        } else {

            element.textContent =
                target;
        }
    }


    requestAnimationFrame(
        update
    );
}


/* =========================================
   GET ANALYSIS HISTORY
========================================= */

function getAnalysisHistory() {

    const savedHistory =
        localStorage.getItem(
            "resumeAI_analysisHistory"
        );

    if (!savedHistory) {
        return [];
    }


    try {

        const history =
            JSON.parse(
                savedHistory
            );

        return Array.isArray(history)
            ? history
            : [];

    } catch (error) {

        console.error(
            "Could not read analysis history:",
            error
        );

        return [];
    }
}


/* =========================================
   GET LATEST ANALYSIS
========================================= */

function getLatestAnalysis() {

    const savedAnalysis =
        localStorage.getItem(
            "latestAnalysis"
        );

    if (!savedAnalysis) {
        return null;
    }


    try {

        return JSON.parse(
            savedAnalysis
        );

    } catch (error) {

        console.error(
            "Could not read latest analysis:",
            error
        );

        return null;
    }
}


/* =========================================
   CALCULATE DASHBOARD DATA
========================================= */

function getDashboardData() {

    const history =
        getAnalysisHistory();


    if (!history.length) {

        return {

            atsScore: 0,

            resumesAnalyzed: 0,

            skillsDetected: 0,

            jobMatch: 0,

            bestRole: "No analysis yet",

            averageScore: 0,

            bestScore: 0,

            thisMonth: 0
        };
    }


    /* -------------------------------------
       SCORES
    ------------------------------------- */

    const scores =
        history
            .map(function(item) {

                return Number(
                    item.score
                );

            })
            .filter(function(score) {

                return !isNaN(score);

            });


    const total =
        scores.length;


    const averageScore =
        total > 0
            ? Math.round(
                scores.reduce(
                    function(
                        sum,
                        score
                    ) {

                        return sum + score;

                    },
                    0
                ) / total
            )
            : 0;


    const bestScore =
        total > 0
            ? Math.max(...scores)
            : 0;


    /* -------------------------------------
       LATEST ANALYSIS
    ------------------------------------- */

    const latest =
        history[0];


    const atsScore =
        latest &&
        latest.score !== undefined
            ? Number(latest.score)
            : 0;


    /* -------------------------------------
       SKILLS
    ------------------------------------- */

    let skillsDetected = 0;


    if (
        latest &&
        latest.analysis &&
        latest.analysis.data &&
        Array.isArray(
            latest.analysis.data.skills
        )
    ) {

        skillsDetected =
            latest.analysis.data.skills.length;

    }


    else if (
        latest &&
        latest.originalData &&
        latest.originalData.parsedResume &&
        Array.isArray(
            latest.originalData.parsedResume.skills
        )
    ) {

        skillsDetected =
            latest.originalData.parsedResume.skills.length;

    }


    

    /* -------------------------------------
   BEST ROLE / JOB MATCH
------------------------------------- */

let bestRole =
    "No role detected";

let jobMatch = 0;


/* -------------------------------------
   GET ACTUAL ANALYSIS OBJECT
------------------------------------- */

let analysisData = null;


/* Current saved history structure:
   
   latest
   └── analysis
       └── analysis
           └── bestRole
*/

if (
    latest &&
    latest.analysis &&
    latest.analysis.analysis
) {

    analysisData =
        latest.analysis.analysis;
}


/* Compatibility with direct structure */

else if (
    latest &&
    latest.analysis
) {

    analysisData =
        latest.analysis;
}


/* Compatibility with originalData */

else if (
    latest &&
    latest.originalData &&
    latest.originalData.analysis
) {

    if (
        latest.originalData.analysis.analysis
    ) {

        analysisData =
            latest.originalData.analysis.analysis;

    } else {

        analysisData =
            latest.originalData.analysis;
    }
}


/* -------------------------------------
   READ BEST ROLE
------------------------------------- */

if (
    analysisData &&
    analysisData.bestRole
) {

    const role =
        analysisData.bestRole;


    bestRole =
        role.role ||
        "No role detected";


    jobMatch =
        Number(
            role.match
        ) || 0;
}
    /* -------------------------------------
       THIS MONTH
    ------------------------------------- */

    const now =
        new Date();


    let thisMonth = 0;


    history.forEach(
        function(item) {

            let date = null;


            if (
                item.originalData &&
                item.originalData.date
            ) {

                date =
                    new Date(
                        item.originalData.date
                    );
            }

            else if (item.date) {

                date =
                    new Date(
                        item.date
                    );
            }


            if (
                date &&
                !isNaN(date.getTime()) &&
                date.getMonth() ===
                    now.getMonth() &&
                date.getFullYear() ===
                    now.getFullYear()
            ) {

                thisMonth++;
            }
        }
    );


    return {

        atsScore:
            atsScore,

        resumesAnalyzed:
            history.length,

        skillsDetected:
            skillsDetected,

        jobMatch:
            jobMatch,

        bestRole:
            bestRole,

        averageScore:
            averageScore,

        bestScore:
            bestScore,

        thisMonth:
            thisMonth
    };
}


/* =========================================
   UPDATE SUMMARY CARDS
========================================= */

function updateDashboard() {

    const data =
        getDashboardData();


    const atsScore =
        document.getElementById(
            "atsScore"
        );


    const largeScore =
        document.getElementById(
            "largeScore"
        );


    const resumes =
        document.getElementById(
            "resumeCount"
        );


    const skills =
        document.getElementById(
            "skillsCount"
        );


    const match =
        document.getElementById(
            "jobMatch"
        );


    /* ATS SCORE */

    if (atsScore) {

        animateNumber(
            atsScore,
            data.atsScore
        );
    }


    /* LARGE SCORE */

    if (largeScore) {

        animateNumber(
            largeScore,
            data.atsScore
        );
    }


    /* RESUMES */

    if (resumes) {

        animateNumber(
            resumes,
            data.resumesAnalyzed
        );
    }


    /* SKILLS */

    if (skills) {

        animateNumber(
            skills,
            data.skillsDetected
        );
    }


    /* JOB MATCH */

    if (match) {

        animateNumber(
            match,
            data.jobMatch
        );
    }


    /* ATS PROGRESS */

    const atsProgress =
        document.getElementById(
            "atsProgress"
        );


    if (atsProgress) {

        atsProgress.style.width =
            Math.min(
                Math.max(
                    data.atsScore,
                    0
                ),
                100
            ) + "%";
    }


    /* BEST ROLE TEXT */

    const jobMatchCard =
        document.querySelector(
            ".summary-card:nth-child(4) .summary-description"
        );


    if (jobMatchCard) {

        jobMatchCard.innerHTML =
            data.bestRole;
    }
}


/* =========================================
   UPDATE SKILLS ANALYSIS
========================================= */

function updateSkillsAnalysis() {

    const history =
        getAnalysisHistory();


    if (!history.length) {
        return;
    }


    const latest =
        history[0];


    let skills = [];


    /* -------------------------------------
       TRY HISTORY STRUCTURE
    ------------------------------------- */

    if (
        latest &&
        latest.analysis &&
        latest.analysis.data &&
        Array.isArray(
            latest.analysis.data.skills
        )
    ) {

        skills =
            latest.analysis.data.skills;
    }


    /* -------------------------------------
       TRY ORIGINAL DATA STRUCTURE
    ------------------------------------- */

    else if (
        latest &&
        latest.originalData &&
        latest.originalData.parsedResume &&
        Array.isArray(
            latest.originalData.parsedResume.skills
        )
    ) {

        skills =
            latest.originalData.parsedResume.skills;
    }


    if (
        !skills ||
        !Array.isArray(skills) ||
        skills.length === 0
    ) {

        return;
    }


    const skillsContainer =
        document.querySelector(
            ".skills-container"
        );


    if (!skillsContainer) {
        return;
    }


    skillsContainer.innerHTML = "";


    skills
        .slice(0, 5)
        .forEach(
            function(skill) {

                const skillElement =
                    document.createElement(
                        "div"
                    );


                skillElement.className =
                    "skill";


                skillElement.innerHTML = `

                    <div class="skill-info">

                        <span>
                            ${escapeHTML(
                                String(skill)
                            )}
                        </span>

                        <strong>
                            Detected
                        </strong>

                    </div>

                    <div class="skill-bar">

                        <div style="width:100%">
                        </div>

                    </div>

                `;


                skillsContainer.appendChild(
                    skillElement
                );
            }
        );
}


/* =========================================
   UPDATE RECENT ANALYSIS
========================================= */

function updateRecentAnalyses() {

    const history =
        getAnalysisHistory();


    const recentList =
        document.querySelector(
            ".recent-list"
        );


    if (!recentList) {
        return;
    }


    if (!history.length) {

        recentList.innerHTML = `

            <div class="recent-empty">

                <i class="fa-regular fa-file-lines"></i>

                <p>
                    No resume analyses yet.
                </p>

            </div>

        `;

        return;
    }


    recentList.innerHTML = "";


    history
        .slice(0, 3)
        .forEach(
            function(item) {

                const name =
                    item.name ||
                    item.filename ||
                    "Resume";


                const score =
                    Number(
                        item.score
                    ) || 0;


                let dateText =
                    "Recently";


                if (
                    item.originalData &&
                    item.originalData.date
                ) {

                    const date =
                        new Date(
                            item.originalData.date
                        );


                    if (
                        !isNaN(
                            date.getTime()
                        )
                    ) {

                        dateText =
                            date.toLocaleDateString(
                                undefined,
                                {
                                    day: "numeric",
                                    month: "short"
                                }
                            );
                    }
                }


                const itemElement =
                    document.createElement(
                        "div"
                    );


                itemElement.className =
                    "recent-item";


                itemElement.innerHTML = `

                    <div class="recent-file-icon">

                        <i class="fa-solid fa-file-pdf"></i>

                    </div>

                    <div class="recent-info">

                        <strong>
                            ${escapeHTML(
                                String(name)
                            )}
                        </strong>

                        <small>
                            ${escapeHTML(
                                dateText
                            )}
                        </small>

                    </div>

                    <div class="recent-score">

                        ${score}

                    </div>

                `;


                recentList.appendChild(
                    itemElement
                );
            }
        );
}



/* =========================================
   ESCAPE HTML
========================================= */

function escapeHTML(value) {

    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );
}


/* =========================================
   NOTIFICATION
========================================= */

function setupNotifications() {

    const notificationButton =
        document.querySelector(
            ".notification-btn"
        );


    if (!notificationButton) {
        return;
    }


    notificationButton.addEventListener(
        "click",
        function() {

            alert(
                "Your latest resume insights are ready."
            );
        }
    );
}


/* =========================================
   SCORE PERIOD
========================================= */

function setupScorePeriod() {

    const scorePeriod =
        document.getElementById(
            "scorePeriod"
        );


    if (!scorePeriod) {
        return;
    }


    scorePeriod.addEventListener(
        "change",
        function() {

            console.log(
                "Selected score period:",
                this.value
            );
        }
    );
}


/* =========================================
   JOB MATCH INTERACTION
========================================= */

function setupJobMatches() {

    document
        .querySelectorAll(
            ".job-match"
        )
        .forEach(
            function(job) {

                job.style.cursor =
                    "pointer";


                job.addEventListener(
                    "click",
                    function() {

                        const role =
                            this.querySelector(
                                ".job-info strong"
                            );


                        if (role) {

                            alert(
                                "Job analysis for " +
                                role.textContent +
                                " will be available soon."
                            );
                        }
                    }
                );
            }
        );
}


/* =========================================
   VIEW ALL SKILLS
========================================= */

function setupViewAllSkills() {

    document
        .querySelectorAll(
            ".text-btn"
        )
        .forEach(
            function(button) {

                button.addEventListener(
                    "click",
                    function() {

                        if (
                            this.textContent
                                .trim()
                                .toLowerCase()
                                .includes(
                                    "history"
                                )
                        ) {

                            window.location.href =
                                "history.html";

                            return;
                        }


                        alert(
                            "Full resume analysis will be available here."
                        );
                    }
                );
            }
        );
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
   DYNAMIC JOB ROLE MATCH
========================================= */

function updateJobRoleMatches() {

    const container =
        document.getElementById(
            "jobRoleMatchList"
        );


    if (!container) {
        return;
    }


    let history;


    try {

        history =
            JSON.parse(
                localStorage.getItem(
                    "resumeAI_analysisHistory"
                )
            );

    } catch (error) {

        console.error(
            "Error reading history:",
            error
        );

        return;
    }


    if (
        !Array.isArray(history) ||
        history.length === 0
    ) {

        container.innerHTML = `
            <div class="job-match-empty">
                <p>
                    Analyze a resume to see job role matches.
                </p>
            </div>
        `;

        return;
    }


    /* -------------------------------------
       YOUR EXACT DATA PATH
       
       history[0]
       → analysis
       → analysis
       → roleMatches
    ------------------------------------- */

    const roleMatches =
        history[0]
            .analysis
            .analysis
            .roleMatches;


    console.log(
        "Dashboard role matches:",
        roleMatches
    );


    if (
        !Array.isArray(roleMatches) ||
        roleMatches.length === 0
    ) {

        container.innerHTML = `
            <div class="job-match-empty">
                <p>
                    No job role matches available.
                </p>
            </div>
        `;

        return;
    }


    /* -------------------------------------
       CLEAR EXISTING SAMPLE DATA
    ------------------------------------- */

    container.innerHTML = "";


    /* -------------------------------------
       DISPLAY REAL ROLE MATCHES
    ------------------------------------- */

    roleMatches.forEach(
        function(role, index) {

            const roleName =
                role.role ||
                "Unknown Role";


            const match =
                Number(
                    role.match
                ) || 0;


            const matchedSkills =
                Array.isArray(
                    role.matchedSkills
                )
                    ? role.matchedSkills.length
                    : 0;


            const initials =
                roleName
                    .split(/\s+/)
                    .map(
                        function(word) {

                            return word
                                .charAt(0)
                                .toUpperCase();

                        }
                    )
                    .join("")
                    .substring(
                        0,
                        2
                    );


            const job =
                document.createElement(
                    "div"
                );


            job.className =
                "job-match";


            job.innerHTML = `

                <div class="job-info">

                    <div class="job-icon ${
                        index === 0
                            ? "purple-bg"
                            : index === 1
                                ? "blue-bg"
                                : index === 2
                                    ? "pink-bg"
                                    : "green-bg"
                    }">

                        ${initials}

                    </div>


                    <div>

                        <strong>
                            ${roleName}
                        </strong>


                        <small>
                            ${matchedSkills}
                            matching skills
                        </small>

                    </div>

                </div>


                <div class="match-score">

                    ${match}%

                </div>

            `;


            container.appendChild(
                job
            );

        }
    );
}



/* =========================================
   UPDATE AI RECOMMENDATIONS
========================================= */

function updateRecommendations() {

    const history =
        getAnalysisHistory();


    const container =
        document.querySelector(
            ".suggestions-list"
        );


    if (!container) {
        return;
    }


    /* -------------------------------------
       NO HISTORY
    ------------------------------------- */

    if (
        !Array.isArray(history) ||
        history.length === 0
    ) {

        return;
    }


    const latest =
        history[0];


    /* -------------------------------------
       GET ANALYSIS
       
       Actual structure:

       history[0]
       └── analysis
           └── analysis
               └── suggestions
    ------------------------------------- */

    let analysis = null;


    if (
        latest &&
        latest.analysis &&
        latest.analysis.analysis
    ) {

        analysis =
            latest.analysis.analysis;
    }


    else if (
        latest &&
        latest.analysis
    ) {

        analysis =
            latest.analysis;
    }


    else if (
        latest &&
        latest.originalData &&
        latest.originalData.analysis
    ) {

        analysis =
            latest.originalData.analysis;
    }


    if (!analysis) {
        return;
    }


    /* -------------------------------------
       GET SUGGESTIONS
    ------------------------------------- */

    let suggestions = [];


    if (
        Array.isArray(
            analysis.suggestions
        )
    ) {

        suggestions =
            analysis.suggestions;
    }


    else if (
        Array.isArray(
            analysis.recommendations
        )
    ) {

        suggestions =
            analysis.recommendations;
    }


    if (
        suggestions.length === 0
    ) {

        container.innerHTML = `

            <div class="suggestion">

                <div class="suggestion-number">
                    ✓
                </div>

                <div>

                    <strong>
                        Your resume looks good
                    </strong>

                    <p>
                        No additional improvement suggestions were generated.
                    </p>

                </div>

            </div>

        `;

        return;
    }


    /* -------------------------------------
       CLEAR SAMPLE RECOMMENDATIONS
    ------------------------------------- */

    container.innerHTML = "";


    /* -------------------------------------
       DISPLAY REAL SUGGESTIONS
    ------------------------------------- */

    suggestions
        .slice(0, 3)
        .forEach(
            function(item, index) {

                let title =
                    "Resume Improvement";


                let description =
                    "";


                if (
                    typeof item === "object"
                ) {

                    title =
                        item.title ||
                        item.skill ||
                        "Resume Improvement";


                    description =
                        item.description ||
                        item.message ||
                        "";

                }

                else {

                    description =
                        String(item);
                }


                const suggestion =
                    document.createElement(
                        "div"
                    );


                suggestion.className =
                    "suggestion";


                suggestion.innerHTML = `

                    <div class="suggestion-number">

                        ${String(
                            index + 1
                        ).padStart(
                            2,
                            "0"
                        )}

                    </div>


                    <div>

                        <strong>

                            ${escapeHTML(
                                title
                            )}

                        </strong>


                        <p>

                            ${escapeHTML(
                                description
                            )}

                        </p>

                    </div>

                `;


                container.appendChild(
                    suggestion
                );

            }
        );
}
/* =========================================
   INITIALIZE DASHBOARD
========================================= */

async function initializeDashboard() {

    // Load the signed-in user's saved analyses from MySQL first.
    // This prevents one browser user's local history from being shown to another.
    try {
        // 6 s timeout: a slow or offline server must never leave the dashboard blank.
        const fetcher = (window.ResumeAPI && window.ResumeAPI.fetchWithTimeout) ||
            function (url, options) { return fetch(url, options); };
        const apiBase = (window.ResumeAPI && window.ResumeAPI.API_URL) || "http://127.0.0.1:5000";
        const response = await fetcher(apiBase + "/api/resume/history", { credentials: "include" }, 6000);
        if (response.ok) {
            const result = await response.json();
            if (result.success && Array.isArray(result.history)) {
                const serverHistory = result.history.map(function (item) {
                    return {
                        id: item.id,
                        filename: item.filename,
                        score: Number(item.score) || 0,
                        analysis: {
                            id: item.id,
                            filename: item.filename,
                            name: item.filename,
                            date: item.date,
                            data: item.data || {},
                            analysis: item.analysis || {}
                        },
                        date: item.date || new Date().toISOString()
                    };
                });

                // Keep a report analyzed moments ago that could not be saved to MySQL,
                // otherwise this refresh would overwrite (and lose) it.
                const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
                const unsavedRecent = getAnalysisHistory().filter(function (entry) {
                    return entry && entry.saved === false &&
                        new Date(entry.date).getTime() > tenMinutesAgo;
                });
                const history = unsavedRecent.concat(serverHistory);

                try {
                    localStorage.setItem("resumeAI_analysisHistory", JSON.stringify(history));
                    if (history.length) {
                        localStorage.setItem("latestAnalysis", JSON.stringify(history[0].analysis));
                    } else {
                        localStorage.removeItem("latestAnalysis");
                    }
                } catch (storageError) {
                    console.warn("Could not cache server history in browser storage.", storageError);
                }
            }
        }
    } catch (error) {
        // Local history remains available if the API is temporarily unreachable.
        console.warn("Could not load server-side analysis history; using local history.", error);
    }

    // Run each section independently so one bad record cannot blank the whole dashboard.
    [
        updateDashboard,
        updateDynamicSummaryDetails,
        updateJobRoleMatches,
        updateSkillsAnalysis,
        updateRecentAnalyses,
        updateRecommendations,
        setupNotifications,
        setupScorePeriod,
        setupJobMatches,
        setupViewAllSkills
    ].forEach(function (section) {
        try {
            section();
        } catch (error) {
            console.error("Dashboard section failed: " + section.name, error);
        }
    });
}

/* =========================================
   START
========================================= */

document.addEventListener("DOMContentLoaded", initializeDashboard);
/* =========================================
   DYNAMIC SUMMARY CARD DETAILS
========================================= */

function updateDynamicSummaryDetails() {

    const history =
        getAnalysisHistory();


    const cards =
        document.querySelectorAll(
            ".summary-card"
        );


    if (!cards.length) {
        return;
    }


    /* -------------------------------------
       THIS MONTH
    ------------------------------------- */

    let thisMonth = 0;

    const now =
        new Date();


    history.forEach(
        function(item) {

            const rawDate =
                item.date ||
                (
                    item.originalData &&
                    item.originalData.date
                );


            if (!rawDate) {
                return;
            }


            const date =
                new Date(rawDate);


            if (
                !isNaN(date.getTime()) &&
                date.getMonth() ===
                    now.getMonth() &&
                date.getFullYear() ===
                    now.getFullYear()
            ) {

                thisMonth++;
            }
        }
    );


    /* Resumes Analyzed card */

    if (cards[1]) {

        const description =
            cards[1].querySelector(
                ".summary-description"
            );


        if (description) {

            description.innerHTML = `

                <i class="fa-solid fa-arrow-trend-up"></i>

                ${thisMonth} this month

            `;
        }
    }


    /* -------------------------------------
       NEW SKILLS
    ------------------------------------- */

    let latestSkills = [];

    let previousSkills = [];


    if (history.length > 0) {

        const latest =
            history[0];


        /* Latest skills */

        if (
            latest &&
            latest.analysis &&
            latest.analysis.data &&
            Array.isArray(
                latest.analysis.data.skills
            )
        ) {

            latestSkills =
                latest.analysis.data.skills;
        }


        else if (
            latest &&
            latest.originalData &&
            latest.originalData.data &&
            Array.isArray(
                latest.originalData.data.skills
            )
        ) {

            latestSkills =
                latest.originalData.data.skills;
        }


        /* Previous resume skills */

        if (history.length > 1) {

            const previous =
                history[1];


            if (
                previous &&
                previous.analysis &&
                previous.analysis.data &&
                Array.isArray(
                    previous.analysis.data.skills
                )
            ) {

                previousSkills =
                    previous.analysis.data.skills;
            }


            else if (
                previous &&
                previous.originalData &&
                previous.originalData.data &&
                Array.isArray(
                    previous.originalData.data.skills
                )
            ) {

                previousSkills =
                    previous.originalData.data.skills;
            }
        }
    }


    const previousSkillSet =
        new Set(
            previousSkills.map(
                function(skill) {

                    return String(
                        skill
                    ).toLowerCase().trim();

                }
            )
        );


    const newSkills =
        latestSkills.filter(
            function(skill) {

                return !previousSkillSet.has(
                    String(
                        skill
                    ).toLowerCase().trim()
                );
            }
        );


    /* Skills Detected card */

    if (cards[2]) {

        const description =
            cards[2].querySelector(
                ".summary-description"
            );


        if (description) {

            if (
                history.length > 1
            ) {

                description.innerHTML = `

                    <i class="fa-solid fa-plus"></i>

                    ${newSkills.length} new skills found

                `;

            }

            else {

                description.innerHTML = `

                    <i class="fa-solid fa-plus"></i>

                    ${latestSkills.length} skills detected

                `;
            }
        }
    }


    /* -------------------------------------
       PREVIOUS ATS SCORE
    ------------------------------------- */

    if (cards[0]) {

        const description =
            cards[0].querySelector(
                ".positive-text"
            );


        if (description) {

            if (history.length > 1) {

                const latestScore =
                    Number(
                        history[0].score
                    ) || 0;


                const previousScore =
                    Number(
                        history[1].score
                    ) || 0;


                const difference =
                    latestScore -
                    previousScore;


                if (difference > 0) {

                    description.innerHTML = `

                        <i class="fa-solid fa-arrow-trend-up"></i>

                        ${difference}% higher than your previous resume

                    `;

                }

                else if (
                    difference < 0
                ) {

                    description.innerHTML = `

                        <i class="fa-solid fa-arrow-trend-down"></i>

                        ${Math.abs(difference)}% lower than your previous resume

                    `;

                }

                else {

                    description.innerHTML = `

                        <i class="fa-solid fa-minus"></i>

                        Same score as your previous resume

                    `;
                }

            }

            else {

                description.innerHTML = `

                    <i class="fa-solid fa-circle-check"></i>

                    First resume analyzed

                `;
            }
        }
    }
}