/* =========================================
   RESUMEAI - MAIN JAVASCRIPT
========================================= */


/* =========================================
   MOBILE MENU
========================================= */

function toggleMenu() {

    const menu = document.getElementById("mobileMenu");

    menu.classList.toggle("show");

}


/* Close mobile menu after clicking a link */

document.querySelectorAll(".mobile-menu a").forEach(link => {

    link.addEventListener("click", () => {

        document
            .getElementById("mobileMenu")
            .classList.remove("show");

    });

});


/* =========================================
   SMOOTH SCROLL
========================================= */

function scrollToSection(sectionId) {

    const section = document.getElementById(sectionId);

    if (section) {

        section.scrollIntoView({
            behavior: "smooth"
        });

    }

}


/* =========================================
   LOGIN MODAL
========================================= */

function openLogin() {

    const modal = document.getElementById("loginModal");

    modal.classList.add("show");

    document.body.style.overflow = "hidden";

}


function closeLogin() {

    const modal = document.getElementById("loginModal");

    modal.classList.remove("show");

    document.body.style.overflow = "";

}


/* =========================================
   CLOSE MODAL WHEN CLICKING OUTSIDE
========================================= */

const loginModal = document.getElementById("loginModal");

if (loginModal) loginModal.addEventListener("click", function(event) {

    if (event.target === loginModal) {

        closeLogin();

    }

});


/* =========================================
   ESC KEY CLOSE MODAL
========================================= */

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        closeLogin();

    }

});


/* =========================================
   BACKEND AUTHENTICATION
========================================= */

const API_URL = "http://127.0.0.1:5000";
const apiFetch = (window.ResumeAPI && window.ResumeAPI.fetchWithTimeout) ||
    function (url, options) { return fetch(url, options); };
let authMode = "login";

function showAuthMessage(message, isError = true) {
    const node = document.getElementById("authMessage");
    if (!node) return;
    node.textContent = message || "";
    node.style.display = message ? "block" : "none";
    node.style.color = isError ? "#ffb4b4" : "#a8f0c6";
}

function setAuthMode(mode) {
    authMode = mode;
    const isSignup = mode === "signup";
    const nameInput = document.getElementById("signupName");
    const passwordInput = document.getElementById("loginPassword");
    const title = document.getElementById("authTitle");
    const description = document.getElementById("authDescription");
    const button = document.getElementById("authSubmitButton");
    const footer = document.getElementById("authFooter");
    if (nameInput) nameInput.style.display = isSignup ? "block" : "none";
    if (passwordInput) {
        passwordInput.autocomplete = isSignup ? "new-password" : "current-password";
        passwordInput.placeholder = isSignup ? "Create password (minimum 8 characters)" : "Password";
    }
    if (title) title.textContent = isSignup ? "Create Your Account" : "Welcome Back";
    if (description) description.textContent = isSignup ? "Sign up to save and review your resume analyses." : "Login to continue analyzing your resume.";
    if (button) button.textContent = isSignup ? "Create Account" : "Login";
    if (footer) footer.innerHTML = isSignup
        ? 'Already have an account? <span onclick="loginMode()">Login</span>'
        : 'Don\'t have an account? <span onclick="signupUser()">Sign Up</span>';
    showAuthMessage("");
}

function loginMode() { setAuthMode("login"); }

function signupUser() {
    setAuthMode("signup");
    const modal = document.getElementById("loginModal");
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
}

async function loginUser() {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const name = document.getElementById("signupName").value.trim();
    const button = document.getElementById("authSubmitButton");

    if (!email || !password || (authMode === "signup" && !name)) {
        showAuthMessage(authMode === "signup" ? "Enter your name, email and password." : "Enter your email and password.");
        return;
    }
    if (authMode === "signup" && password.length < 8) {
        showAuthMessage("Password must be at least 8 characters.");
        return;
    }

    const endpoint = authMode === "signup" ? "/api/auth/signup" : "/api/auth/login";
    const payload = authMode === "signup" ? { name, email, password } : { email, password };
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = authMode === "signup" ? "Creating account..." : "Logging in...";
    showAuthMessage("");

    try {
        const response = await apiFetch(`${API_URL}${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) {
            throw new Error(result.message || `Request failed (${response.status}).`);
        }
        if (result.user) localStorage.setItem("resumeAI_user", JSON.stringify(result.user));
        showAuthMessage(result.message || "Success.", false);
        window.location.href = "upload.html";
    } catch (error) {
        console.error("Authentication error:", error);
        showAuthMessage(error.message || "Could not connect to the server. Make sure Flask is running.");
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
}

/* Open the analyzer only after the server confirms the session. */
async function startAnalyzer() {
    try {
        const response = await apiFetch(`${API_URL}/api/auth/me`, { credentials: "include" }, 6000);
        const result = await response.json();
        if (response.ok && result.authenticated) {
            window.location.href = "upload.html";
            return;
        }
    } catch (error) {
        console.error("Session check failed:", error);
    }
    setAuthMode("login");
    openLogin();
}

/* =========================================
   NAVBAR SCROLL EFFECT
========================================= */

window.addEventListener("scroll", function() {

    const navbar =
        document.querySelector(".navbar");


    if (window.scrollY > 40) {

        navbar.style.background =
            "rgba(7, 8, 22, 0.75)";

        navbar.style.backdropFilter =
            "blur(18px)";

        navbar.style.borderRadius =
            "0 0 18px 18px";

    } else {

        navbar.style.background =
            "transparent";

        navbar.style.backdropFilter =
            "none";

        navbar.style.borderRadius =
            "0";

    }

});


/* =========================================
   ACTIVE NAVIGATION
========================================= */

const sections =
    document.querySelectorAll("section[id]");

const navLinks =
    document.querySelectorAll(".nav-links a");


window.addEventListener("scroll", () => {

    let currentSection = "";

    sections.forEach(section => {

        const sectionTop =
            section.offsetTop - 150;

        const sectionHeight =
            section.offsetHeight;

        if (
            window.scrollY >= sectionTop &&
            window.scrollY < sectionTop + sectionHeight
        ) {

            currentSection =
                section.getAttribute("id");

        }

    });


    navLinks.forEach(link => {

        link.classList.remove("active");

        if (
            link.getAttribute("href") ===
            "#" + currentSection
        ) {

            link.classList.add("active");

        }

    });

});


/* =========================================
   BUTTON RIPPLE EFFECT
========================================= */

document
    .querySelectorAll(".primary-btn, .secondary-btn")
    .forEach(button => {

        button.addEventListener("click", function(event) {

            const ripple =
                document.createElement("span");

            ripple.classList.add("ripple");

            const rect =
                button.getBoundingClientRect();

            ripple.style.left =
                (event.clientX - rect.left) + "px";

            ripple.style.top =
                (event.clientY - rect.top) + "px";

            button.appendChild(ripple);


            setTimeout(() => {

                ripple.remove();

            }, 600);

        });

    });


/* =========================================
   FEATURE CARD INTERACTION
========================================= */

document
    .querySelectorAll(".feature-card")
    .forEach(card => {

        card.addEventListener("mouseenter", () => {

            card.style.cursor = "pointer";

        });

    });


/* =========================================
   PAGE LOAD ANIMATION
========================================= */

window.addEventListener("load", () => {

    document.body.classList.add("page-loaded");

});