/* =========================================
   RESUMEAI - UPLOAD PAGE

   Flow: choose PDF -> validate -> POST to Flask
   (real upload progress, 90 s timeout) -> cache the
   result -> open the dashboard.

   Every path ends with either a redirect or a visible
   error message, so the page can never spin forever.
========================================= */

const API_URL = window.RESUMEAI_API_URL || "http://127.0.0.1:5000";

const MAX_FILE_BYTES = 10 * 1024 * 1024;     // must match MAX_UPLOAD_BYTES in app.py
const REQUEST_TIMEOUT_MS = 90 * 1000;        // upload + analysis
const SESSION_TIMEOUT_MS = 6 * 1000;

const dropZone    = document.getElementById("dropZone");
const resumeInput = document.getElementById("resumeInput");
const browseBtn   = document.getElementById("browseBtn");
const filePreview = document.getElementById("filePreview");
const fileName    = document.getElementById("fileName");
const fileSize    = document.getElementById("fileSize");
const progressBar = document.getElementById("progressBar");
const removeFile  = document.getElementById("removeFile");
const analyzeBtn  = document.getElementById("analyzeBtn");
const uploadAlert = document.getElementById("uploadAlert");
const steps       = document.querySelectorAll(".upload-step");

const ANALYZE_BUTTON_HTML = `
    <i class="fa-solid fa-wand-magic-sparkles"></i>
    Analyze Resume
    <i class="fa-solid fa-arrow-right"></i>
`;

let selectedFile = null;
let isAnalyzing = false;
let fillTimer = null;


/* =========================================
   ALERT BANNER (replaces alert() popups)
========================================= */

function showAlert(message, type, linkHref, linkText) {

    if (!uploadAlert) {
        window.alert(message);
        return;
    }

    const icons = {
        error: "fa-circle-exclamation",
        warning: "fa-triangle-exclamation",
        success: "fa-circle-check",
        info: "fa-circle-info"
    };

    uploadAlert.className = "upload-alert show " + (type || "info");
    uploadAlert.textContent = "";

    const icon = document.createElement("i");
    icon.className = "fa-solid " + (icons[type] || icons.info);
    uploadAlert.appendChild(icon);

    const text = document.createElement("span");
    text.textContent = message;
    uploadAlert.appendChild(text);

    if (linkHref && linkText) {
        const link = document.createElement("a");
        link.href = linkHref;
        link.textContent = linkText;
        uploadAlert.appendChild(link);
    }
}

function hideAlert() {
    if (uploadAlert) {
        uploadAlert.className = "upload-alert";
        uploadAlert.textContent = "";
    }
}


/* =========================================
   STEP INDICATOR   (0 Upload, 1 Analysis, 2 Results)
========================================= */

function setStep(activeIndex) {
    steps.forEach(function (step, index) {
        step.classList.toggle("done", index < activeIndex);
        step.classList.toggle("active", index === activeIndex);
    });
}


/* =========================================
   OPEN FILE SELECTOR
========================================= */

browseBtn.addEventListener("click", function (event) {
    event.stopPropagation();
    if (!isAnalyzing) resumeInput.click();
});

dropZone.setAttribute("tabindex", "0");
dropZone.setAttribute("role", "button");
dropZone.setAttribute("aria-label", "Upload your resume PDF");

dropZone.addEventListener("click", function (event) {
    // The hidden <input> lives inside the drop zone. Its own click bubbles up here,
    // which used to trigger a second picker. Ignore clicks that came from the input/button.
    if (event.target === resumeInput || event.target.closest("#browseBtn")) return;
    if (!isAnalyzing) resumeInput.click();
});

dropZone.addEventListener("keydown", function (event) {
    if ((event.key === "Enter" || event.key === " ") && !isAnalyzing) {
        event.preventDefault();
        resumeInput.click();
    }
});


/* =========================================
   FILE SELECTED
========================================= */

resumeInput.addEventListener("change", function () {
    if (this.files && this.files.length > 0) {
        handleFile(this.files[0]);
    }
    // Reset so choosing the same file again still fires "change".
    this.value = "";
});


/* =========================================
   DRAG & DROP
========================================= */

dropZone.addEventListener("dragover", function (event) {
    event.preventDefault();
    dropZone.classList.add("dragging");
});

dropZone.addEventListener("dragleave", function () {
    dropZone.classList.remove("dragging");
});

dropZone.addEventListener("drop", function (event) {
    event.preventDefault();
    dropZone.classList.remove("dragging");
    if (isAnalyzing) return;
    const file = event.dataTransfer.files[0];
    if (file) handleFile(file);
});

// If a file is dropped slightly outside the zone the browser would navigate
// away to the PDF and the user loses the page. Block that.
window.addEventListener("dragover", function (event) { event.preventDefault(); });
window.addEventListener("drop", function (event) { event.preventDefault(); });


/* =========================================
   HANDLE FILE
========================================= */

function isPdfFile(file) {
    // file.type is sometimes empty on Windows, so the extension is the reliable check.
    return /\.pdf$/i.test(file.name || "");
}

function handleFile(file) {

    hideAlert();

    if (!isPdfFile(file)) {
        showAlert("Only PDF resumes are supported right now. Please export your resume as a PDF.", "error");
        return;
    }

    if (file.size === 0) {
        showAlert("This file is empty. Please choose a different PDF.", "error");
        return;
    }

    if (file.size > MAX_FILE_BYTES) {
        showAlert("This file is " + formatFileSize(file.size) + ". The maximum size is 10 MB.", "error");
        return;
    }

    selectedFile = file;

    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    filePreview.classList.add("show");

    analyzeBtn.disabled = false;
    setStep(0);
    fillProgress();
}


/* =========================================
   FILE SIZE
========================================= */

function formatFileSize(bytes) {
    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(1) + " KB";
    }
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}


/* =========================================
   "FILE READY" FILL ANIMATION
========================================= */

function fillProgress() {

    if (fillTimer) clearInterval(fillTimer);   // previous version leaked one timer per selection

    let progress = 0;
    progressBar.style.width = "0%";

    fillTimer = setInterval(function () {
        progress += 10;
        progressBar.style.width = progress + "%";
        if (progress >= 100) {
            clearInterval(fillTimer);
            fillTimer = null;
        }
    }, 40);
}


/* =========================================
   REMOVE FILE
========================================= */

removeFile.addEventListener("click", function () {

    if (isAnalyzing) return;

    selectedFile = null;
    resumeInput.value = "";
    filePreview.classList.remove("show");
    progressBar.style.width = "0%";
    analyzeBtn.disabled = true;
    hideAlert();
    setStep(0);
});


/* =========================================
   SEND TO FLASK (XMLHttpRequest = real upload progress)
========================================= */

function sendResume(file, onUploadProgress) {

    return new Promise(function (resolve, reject) {

        const xhr = new XMLHttpRequest();

        xhr.open("POST", API_URL + "/api/resume/upload");
        xhr.withCredentials = true;
        xhr.timeout = REQUEST_TIMEOUT_MS;

        xhr.upload.onprogress = function (event) {
            if (event.lengthComputable) {
                onUploadProgress(event.loaded / event.total, false);
            }
        };

        xhr.upload.onload = function () {
            onUploadProgress(1, true);     // file is on the server; it is now being analyzed
        };

        xhr.onload = function () {

            let data = null;

            try {
                data = JSON.parse(xhr.responseText);
            } catch (parseError) {
                data = null;
            }

            if (xhr.status >= 200 && xhr.status < 300 && data && data.success) {
                resolve(data);
                return;
            }

            reject(new Error(
                (data && data.message) ||
                "The server sent an unexpected response (HTTP " + xhr.status + "). Check the Flask terminal."
            ));
        };

        xhr.onerror = function () {
            reject(new Error(
                "Cannot reach the server. Make sure Flask is running at " + API_URL +
                " and that you opened this page from http://127.0.0.1:5500."
            ));
        };

        xhr.ontimeout = function () {
            reject(new Error(
                "The analysis took longer than " + (REQUEST_TIMEOUT_MS / 1000) +
                " seconds. Please try again with a smaller PDF."
            ));
        };

        xhr.onabort = function () {
            reject(new Error("The upload was cancelled."));
        };

        const formData = new FormData();
        formData.append("resume", file);
        xhr.send(formData);
    });
}


/* =========================================
   SAVE A LOCAL COPY FOR THE DASHBOARD
========================================= */

function cacheAnalysis(result, file) {

    const id = (result.id !== null && result.id !== undefined) ? result.id : Date.now();
    const saved = Boolean(result.saved);

    // The full resume text is NOT cached: it can be 100 KB per resume and filled the
    // 5 MB localStorage quota. The server keeps it in MySQL.
    const analysisResult = {
        id: id,
        name: result.filename || file.name,
        filename: result.filename || file.name,
        size: formatFileSize(file.size),
        date: "Today",
        time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        status: "Completed",
        data: result.data,
        analysis: result.analysis,
        saved: saved
    };

    try {

        let history = [];

        try {
            const previous = JSON.parse(localStorage.getItem("resumeAI_analysisHistory") || "[]");
            history = Array.isArray(previous) ? previous : [];
        } catch (readError) {
            console.warn("Previous history was invalid and has been reset.", readError);
        }

        history.unshift({
            id: id,
            filename: analysisResult.filename,
            score: (result.analysis && (result.analysis.atsScore ?? result.analysis.score)) || 0,
            analysis: analysisResult,
            date: new Date().toISOString(),
            saved: saved
        });

        localStorage.setItem("latestAnalysis", JSON.stringify(analysisResult));
        localStorage.setItem("resumeAI_analysisHistory", JSON.stringify(history.slice(0, 20)));

    } catch (storageError) {
        // Cache is only a fallback; never block the redirect because of it.
        console.warn("Could not cache the analysis in browser storage.", storageError);
    }
}


/* =========================================
   ANALYZE RESUME
========================================= */

analyzeBtn.addEventListener("click", async function () {

    if (isAnalyzing) return;                // blocks double-clicks

    if (!selectedFile) {
        showAlert("Please choose your resume PDF first.", "error");
        return;
    }

    isAnalyzing = true;
    hideAlert();
    analyzeBtn.disabled = true;
    removeFile.disabled = true;
    setStep(1);
    progressBar.style.width = "0%";
    analyzeBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Uploading... 0%';

    try {

        const result = await sendResume(selectedFile, function (fraction, uploadDone) {

            progressBar.style.width = Math.round(fraction * 100) + "%";

            analyzeBtn.innerHTML = uploadDone
                ? '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing resume...'
                : '<i class="fa-solid fa-spinner fa-spin"></i> Uploading... ' + Math.round(fraction * 100) + "%";
        });

        cacheAnalysis(result, selectedFile);

        setStep(2);
        analyzeBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Done! Opening your report...';

        if (result.warning) {
            showAlert(result.warning, "warning");
        }

        setTimeout(function () {
            window.location.href = "dashboard.html";
        }, result.warning ? 1800 : 500);

    } catch (error) {

        console.error("Resume upload error:", error);

        showAlert(error.message || "Could not analyze this resume. Please try again.", "error");

        // Always restore the UI so the user can retry.
        isAnalyzing = false;
        analyzeBtn.disabled = false;
        removeFile.disabled = false;
        analyzeBtn.innerHTML = ANALYZE_BUTTON_HTML;
        progressBar.style.width = "100%";
        setStep(0);
    }
});


/* =========================================
   SESSION CHECK ON PAGE LOAD
   (tells the user early if they are signed out or the server is down)
========================================= */

async function checkSession() {

    try {

        const fetcher = window.ResumeAPI ? window.ResumeAPI.fetchWithTimeout : fetch;

        const response = await fetcher(
            API_URL + "/api/auth/me",
            { credentials: "include" },
            SESSION_TIMEOUT_MS
        );

        const data = await response.json();

        if (!data.authenticated) {
            showAlert(
                "You are not signed in, so your report will not be saved to your account.",
                "warning",
                "index.html",
                "Sign in"
            );
        }

    } catch (error) {
        showAlert(error.message, "error");
    }
}

analyzeBtn.disabled = true;
checkSession();
