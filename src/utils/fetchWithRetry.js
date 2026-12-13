
const sleep = (ms, signal) =>
    new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(new DOMException("Aborted", "AbortError"));
            return;
        }

        const timer = setTimeout(resolve, ms);

        signal?.addEventListener(
            "abort",
            () => {
                clearTimeout(timer);
                reject(new DOMException("Aborted", "AbortError"));
            },
            { once: true },
        );
    });

const fetchWithRetry = async (url, signal, attempts = 3) => {
    let lastError;

    for (let attempt = 1; attempt <= attempts; attempt++) {
        if (signal?.aborted) {
            throw new DOMException("Aborted", "AbortError");
        }

        const controller = new AbortController();
        let timedOut = false;

        const abortRequest = () => controller.abort();

        signal?.addEventListener("abort", abortRequest, { once: true });

        const timeout = setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, 15000);

        try {
            const response = await fetch(url, {
                method: "GET",
                headers: { Accept: "application/json" },
                cache: "no-store",
                signal: controller.signal,
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                const error = new Error(
                    data.message ||
                    data.error ||
                    `API request failed: ${response.status}`,
                );

                if (response.status < 500 && response.status !== 429) {
                    error.noRetry = true;
                }

                throw error;
            }

            return data;
        } catch (error) {
            if (signal?.aborted) {
                throw new DOMException("Aborted", "AbortError");
            }

            lastError = timedOut
                ? new Error("Request timed out.")
                : error;

            if (
                error.noRetry ||
                attempt === attempts
            ) {
                throw lastError;
            }

            console.warn(
                `Request failed. Retry ${attempt}/${attempts}:`,
                lastError.message,
            );
        } finally {
            clearTimeout(timeout);
            signal?.removeEventListener("abort", abortRequest);
        }

        await sleep(attempt * 1500, signal);
    }

    throw lastError || new Error("Unable to complete request.");
};

export default fetchWithRetry;
