/* =========================================
   RESUMEAI - HISTORY PAGE
========================================= */


/* =========================================
   GLOBAL VARIABLES
========================================= */

let historyData = [];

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
   DOM ELEMENTS
========================================= */

const tableBody =
    document.getElementById(
        "historyTableBody"
    );

const searchInput =
    document.getElementById(
        "searchResume"
    );

const scoreFilter =
    document.getElementById(
        "scoreFilter"
    );

const dateFilter =
    document.getElementById(
        "dateFilter"
    );

const emptyHistory =
    document.getElementById(
        "emptyHistory"
    );

const totalAnalyses =
    document.getElementById(
        "totalAnalyses"
    );

const averageScore =
    document.getElementById(
        "averageScore"
    );

const bestScore =
    document.getElementById(
        "bestScore"
    );

const monthlyAnalyses =
    document.getElementById(
        "monthlyAnalyses"
    );


/* =========================================
   LOAD REAL HISTORY
========================================= */

function loadHistory() {

    const savedHistory =
        localStorage.getItem(
            "resumeAI_analysisHistory"
        );


    if (!savedHistory) {

        historyData = [];

        return;

    }


    try {

        const storedData =
            JSON.parse(
                savedHistory
            );


        if (
            !Array.isArray(
                storedData
            )
        ) {

            historyData = [];

            return;

        }


        /*
         * Convert the data saved by upload.js
         * into the format used by history.html.
         */

        historyData =
            storedData.map(
                function(item) {

                    const analysis =
                        item.analysis || {};

                    const atsAnalysis =
                        analysis.analysis || {};


                    /*
                     * Find ATS score
                     */

                    const score =
                        Number(
                            item.score ||
                            atsAnalysis.atsScore ||
                            atsAnalysis.score ||
                            0
                        );


                    /*
                     * Convert ISO date
                     * into readable date/time.
                     */

                    const dateObject =
                        item.date
                            ? new Date(item.date)
                            : new Date();


                    return {

                        id:
                            item.id ||
                            Date.now(),

                        name:
                            item.filename ||
                            "Resume.pdf",

                        size:
                            "PDF",

                        date:
                            formatDate(
                                dateObject
                            ),

                        time:
                            formatTime(
                                dateObject
                            ),

                        score:
                            score,

                        role:
                            "Resume Analysis",

                        status:
                            "Completed",

                        originalData:
                            item

                    };

                }
            );

    }

    catch (error) {

        console.error(
            "Could not load resume history:",
            error
        );

        historyData = [];

    }

}


/* =========================================
   FORMAT DATE
========================================= */

function formatDate(date) {

    const today =
        new Date();


    const yesterday =
        new Date();

    yesterday.setDate(
        yesterday.getDate() - 1
    );


    if (
        date.toDateString() ===
        today.toDateString()
    ) {

        return "Today";

    }


    if (
        date.toDateString() ===
        yesterday.toDateString()
    ) {

        return "Yesterday";

    }


    return date.toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

}


/* =========================================
   FORMAT TIME
========================================= */

function formatTime(date) {

    return date.toLocaleTimeString(
        "en-IN",
        {
            hour: "numeric",
            minute: "2-digit"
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
            "show"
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
   DISPLAY HISTORY
========================================= */

function displayHistory(data) {

    tableBody.innerHTML = "";


    /* -------------------------------------
       NO RESULTS
    ------------------------------------- */

    if (
        !data ||
        data.length === 0
    ) {

        emptyHistory.style.display =
            "block";

        updateStatistics([]);

        return;

    }


    emptyHistory.style.display =
        "none";


    /* -------------------------------------
       CREATE TABLE ROWS
    ------------------------------------- */

    data.forEach(
        function(resume) {

            const row =
                document.createElement(
                    "tr"
                );


            /* ---------------------------------
               SCORE COLOR
            --------------------------------- */

            let scoreClass =
                "good-score";


            if (
                resume.score >= 80
            ) {

                scoreClass =
                    "excellent-score";

            }

            else if (
                resume.score < 60
            ) {

                scoreClass =
                    "needs-score";

            }


            /* ---------------------------------
               JOB ROLE COLOR
            --------------------------------- */

            let roleDot =
                "blue-dot";


            if (
                resume.score >= 80
            ) {

                roleDot =
                    "green-dot";

            }

            else if (
                resume.score < 60
            ) {

                roleDot =
                    "pink-dot";

            }


            /* ---------------------------------
               TABLE ROW
            --------------------------------- */

            row.innerHTML = `

                <td>

                    <div class="resume-name">

                        <div class="pdf-icon">

                            <i class="fa-solid fa-file-pdf"></i>

                        </div>


                        <div>

                            <strong>
                                ${escapeHTML(resume.name)}
                            </strong>

                            <small>
                                ${resume.size}
                            </small>

                        </div>

                    </div>

                </td>


                <td>

                    <span class="date-text">
                        ${resume.date}
                    </span>

                    <small class="time-text">
                        ${resume.time}
                    </small>

                </td>


                <td>

                    <div class="table-score ${scoreClass}">

                        <span>
                            ${resume.score}
                        </span>

                        /100

                    </div>

                </td>


                <td>

                    <div class="job-role">

                        <div class="role-dot ${roleDot}">
                        </div>

                        Resume Analysis

                    </div>

                </td>


                <td>

                    <span class="status-badge completed">

                        <i class="fa-solid fa-circle-check"></i>

                        Completed

                    </span>

                </td>


                <td>

                    <div class="action-buttons">

                        <button
                            class="action-btn view-btn"
                            onclick="viewReport(${resume.id})"
                            title="View Report">

                            <i class="fa-regular fa-eye"></i>

                        </button>


                        <button
                            class="action-btn delete-btn"
                            onclick="deleteResume(${resume.id})"
                            title="Delete">

                            <i class="fa-regular fa-trash-can"></i>

                        </button>

                    </div>

                </td>

            `;


            tableBody.appendChild(
                row
            );

        }
    );


    updateStatistics(data);

}


/* =========================================
   SEARCH & FILTER
========================================= */

function filterHistory() {

    const searchValue =
        searchInput.value
            .toLowerCase()
            .trim();


    const scoreValue =
        scoreFilter.value;


    const dateValue =
        dateFilter.value;


    const now =
        new Date();


    const filteredData =
        historyData.filter(
            function(resume) {

                /* -----------------------------
                   SEARCH
                ----------------------------- */

                const matchesSearch =

                    resume.name
                        .toLowerCase()
                        .includes(
                            searchValue
                        );


                /* -----------------------------
                   SCORE
                ----------------------------- */

                let matchesScore =
                    true;


                if (
                    scoreValue ===
                    "excellent"
                ) {

                    matchesScore =
                        resume.score >= 80;

                }

                else if (
                    scoreValue ===
                    "good"
                ) {

                    matchesScore =
                        resume.score >= 60 &&
                        resume.score < 80;

                }

                else if (
                    scoreValue ===
                    "needs"
                ) {

                    matchesScore =
                        resume.score < 60;

                }


                /* -----------------------------
                   DATE
                ----------------------------- */

                let matchesDate =
                    true;


                if (
                    dateValue !==
                    "all"
                ) {

                    const originalDate =
                        resume.originalData?.date
                            ? new Date(
                                resume.originalData.date
                              )
                            : null;


                    if (
                        originalDate
                    ) {

                        if (
                            dateValue ===
                            "today"
                        ) {

                            matchesDate =
                                originalDate.toDateString() ===
                                now.toDateString();

                        }


                        else if (
                            dateValue ===
                            "week"
                        ) {

                            const sevenDaysAgo =
                                new Date(
                                    now
                                );

                            sevenDaysAgo.setDate(
                                now.getDate() - 7
                            );


                            matchesDate =
                                originalDate >=
                                sevenDaysAgo;

                        }


                        else if (
                            dateValue ===
                            "month"
                        ) {

                            matchesDate =
                                originalDate.getMonth() ===
                                now.getMonth() &&

                                originalDate.getFullYear() ===
                                now.getFullYear();

                        }

                    }

                }


                return (
                    matchesSearch &&
                    matchesScore &&
                    matchesDate
                );

            }
        );


    displayHistory(
        filteredData
    );

}


/* =========================================
   UPDATE STATISTICS
========================================= */

function updateStatistics(data) {

    const total =
        data.length;


    /* -------------------------------------
       TOTAL ANALYSES
    ------------------------------------- */

    totalAnalyses.textContent =
        total;


    /* -------------------------------------
       AVERAGE SCORE
    ------------------------------------- */

    if (
        total > 0
    ) {

        const scoreTotal =
            data.reduce(
                function(
                    sum,
                    resume
                ) {

                    return (
                        sum +
                        Number(
                            resume.score
                        )
                    );

                },
                0
            );


        averageScore.textContent =
            Math.round(
                scoreTotal / total
            );

    }

    else {

        averageScore.textContent =
            "0";

    }


    /* -------------------------------------
       BEST SCORE
    ------------------------------------- */

    if (
        total > 0
    ) {

        const best =
            Math.max(
                ...data.map(
                    function(resume) {

                        return Number(
                            resume.score
                        );

                    }
                )
            );


        bestScore.textContent =
            best;

    }

    else {

        bestScore.textContent =
            "0";

    }


    /* -------------------------------------
       THIS MONTH
    ------------------------------------- */

    const now =
        new Date();


    let monthlyCount =
        0;


    historyData.forEach(
        function(resume) {

            const originalDate =
                resume.originalData?.date
                    ? new Date(
                        resume.originalData.date
                      )
                    : null;


            if (
                originalDate &&
                originalDate.getMonth() ===
                    now.getMonth() &&

                originalDate.getFullYear() ===
                    now.getFullYear()
            ) {

                monthlyCount++;

            }

        }
    );


    monthlyAnalyses.textContent =
        monthlyCount;

}


/* =========================================
   DELETE RESUME
========================================= */

function deleteResume(id) {

    const resume =
        historyData.find(
            function(item) {

                return item.id === id;

            }
        );


    if (!resume) {

        return;

    }


    const confirmDelete =
        confirm(
            `Delete "${resume.name}" from history?`
        );


    if (!confirmDelete) {

        return;

    }


    /* -------------------------------------
       Remove from main history
    ------------------------------------- */

    const savedHistory =
        JSON.parse(
            localStorage.getItem(
                "resumeAI_analysisHistory"
            )
        ) || [];


    const updatedHistory =
        savedHistory.filter(
            function(item) {

                return item.id !== id;

            }
        );


    localStorage.setItem(

        "resumeAI_analysisHistory",

        JSON.stringify(
            updatedHistory
        )

    );


    /* -------------------------------------
       Reload page data
    ------------------------------------- */

    loadHistory();

    filterHistory();

}


/* =========================================
   VIEW SAVED REPORT
========================================= */

function viewReport(id) {

    console.log(
        "View Report clicked. ID:",
        id
    );


    /* Find selected resume */

    const resume =
        historyData.find(
            function(item) {

                return String(item.id) ===
                       String(id);

            }
        );


    /* Check resume */

    if (!resume) {

        console.error(
            "Selected resume was not found:",
            id
        );

        console.log(
            "Available history:",
            historyData
        );

        alert(
            "Could not find this resume report."
        );

        return;

    }


    /* Check original data */

    if (!resume.originalData) {

        alert(
            "The saved analysis data is unavailable."
        );

        return;

    }


    /* Save selected report */

    localStorage.setItem(

        "selectedResume",

        JSON.stringify(
            resume.originalData
        )

    );


    /* Open report */

    window.location.href =
        "report.html";

}
/* =========================================
   EVENT LISTENERS
========================================= */

if (searchInput) {

    searchInput.addEventListener(
        "input",
        filterHistory
    );

}


if (scoreFilter) {

    scoreFilter.addEventListener(
        "change",
        filterHistory
    );

}


if (dateFilter) {

    dateFilter.addEventListener(
        "change",
        filterHistory
    );

}


/* =========================================
   INITIALIZE HISTORY PAGE
========================================= */

loadHistory();

displayHistory(
    historyData
);