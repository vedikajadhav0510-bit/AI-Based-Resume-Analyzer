/* =========================================
   RESUMEAI - SETTINGS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =========================================
       ELEMENTS
    ========================================= */

    const saveButton =
        document.getElementById("saveSettings");

    const resetButton =
        document.getElementById("resetSettings");

    const saveMessage =
        document.getElementById("saveMessage");

    const deleteButton =
        document.getElementById("deleteAccount");


    /* =========================================
       LOAD SAVED SETTINGS
    ========================================= */

    const savedSettings =
        JSON.parse(
            localStorage.getItem("resumeAISettings")
        );


    if (savedSettings) {

        applySettings(savedSettings);

    }


    /* =========================================
       SAVE SETTINGS
    ========================================= */

    if (saveButton) {

        saveButton.addEventListener(
            "click",
            function () {

                const settings =
                    getCurrentSettings();

                localStorage.setItem(
                    "resumeAISettings",
                    JSON.stringify(settings)
                );

                showSaveMessage();

            }
        );

    }


    /* =========================================
       RESET SETTINGS
    ========================================= */

    if (resetButton) {

        resetButton.addEventListener(
            "click",
            function () {

                const confirmReset =
                    confirm(
                        "Reset all settings to default?"
                    );

                if (!confirmReset) {
                    return;
                }


                localStorage.removeItem(
                    "resumeAISettings"
                );


                location.reload();

            }
        );

    }


    /* =========================================
       DELETE ACCOUNT
    ========================================= */

    if (deleteButton) {

        deleteButton.addEventListener(
            "click",
            function () {

                const confirmation =
                    confirm(
                        "Are you sure you want to delete your account?"
                    );


                if (confirmation) {

                    localStorage.clear();

                    alert(
                        "Your local ResumeAI data has been deleted."
                    );

                    window.location.href =
                        "index.html";

                }

            }
        );

    }


    /* =========================================
       GET CURRENT SETTINGS
    ========================================= */

    function getCurrentSettings() {

        const toggles =
            document.querySelectorAll(
                ".toggle input"
            );

        const selects =
            document.querySelectorAll(
                ".setting-select"
            );


        return {

            notifications:
                toggles[0]
                    ? toggles[0].checked
                    : false,

            emailNotifications:
                toggles[1]
                    ? toggles[1].checked
                    : false,

            autoAnalysis:
                toggles[2]
                    ? toggles[2].checked
                    : false,

            appearance:
                selects[0]
                    ? selects[0].value
                    : "dark",

            language:
                selects[1]
                    ? selects[1].value
                    : "english"

        };

    }


    /* =========================================
       APPLY SETTINGS
    ========================================= */

    function applySettings(settings) {

        const toggles =
            document.querySelectorAll(
                ".toggle input"
            );

        const selects =
            document.querySelectorAll(
                ".setting-select"
            );


        if (toggles[0]) {

            toggles[0].checked =
                settings.notifications;

        }


        if (toggles[1]) {

            toggles[1].checked =
                settings.emailNotifications;

        }


        if (toggles[2]) {

            toggles[2].checked =
                settings.autoAnalysis;

        }


        if (
            selects[0] &&
            settings.appearance
        ) {

            selects[0].value =
                settings.appearance;

        }


        if (
            selects[1] &&
            settings.language
        ) {

            selects[1].value =
                settings.language;

        }

    }


    /* =========================================
       SAVE MESSAGE
    ========================================= */

    function showSaveMessage() {

        if (!saveMessage) {
            return;
        }


        saveMessage.classList.add("show");


        setTimeout(function () {

            saveMessage.classList.remove(
                "show"
            );

        }, 2500);

    }

});