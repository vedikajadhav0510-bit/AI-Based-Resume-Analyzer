/* =========================================
   RESUMEAI - SHARED API HELPER

   A plain fetch() has NO timeout: if the server stalls,
   the page waits forever and the spinner never stops.
   fetchWithTimeout() is a drop-in replacement that
   always finishes (success or a readable error).
========================================= */

(function () {

    const API_URL = window.RESUMEAI_API_URL || "http://127.0.0.1:5000";


    async function fetchWithTimeout(url, options, timeoutMs) {

        const controller = new AbortController();

        const timer = setTimeout(
            () => controller.abort(),
            timeoutMs || 20000
        );

        try {

            return await fetch(
                url,
                Object.assign({}, options || {}, { signal: controller.signal })
            );

        } catch (error) {

            if (error && error.name === "AbortError") {
                throw new Error(
                    "The server took too long to respond. Please try again."
                );
            }

            throw new Error(
                "Cannot reach the server. Make sure the Flask backend is running "
                + "(" + API_URL + ") and open this site from http://127.0.0.1:5500."
            );

        } finally {

            clearTimeout(timer);

        }
    }


    window.ResumeAPI = {
        API_URL: API_URL,
        fetchWithTimeout: fetchWithTimeout
    };

})();
