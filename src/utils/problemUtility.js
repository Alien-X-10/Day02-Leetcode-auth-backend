const axios = require("axios");

const language = {
    "c++": 54,
    "cpp": 54,
    "java": 62,
    "javascript": 63
};

const JUDGE0_URL = "http://127.0.0.1:2358";

const getLanguageById = (lang) => {
    return language[lang.toLowerCase()];
};


const submitBatch = async (submissions) => {

    try {

        const url =
            `${JUDGE0_URL}/submissions/batch?base64_encoded=false&wait=false`;

        console.log("========== JUDGE0 SUBMIT ==========");
        console.log("URL:", url);
        console.log(
            "Payload:",
            JSON.stringify({ submissions }, null, 2)
        );

        const response = await axios.post(
            url,
            {
                submissions
            },
            {
                headers: {
                    "Content-Type": "application/json"
                },

                // Explicitly tell Axios not to use a proxy
                proxy: false,

                // Give Judge0 enough time to respond
                timeout: 10000
            }
        );

        console.log("Judge0 Response:");
        console.log(response.data);
        console.log("===================================");

        return response.data;

    } catch (err) {

        console.log("========== AXIOS ERROR ==========");

        console.log("Code:", err.code);
        console.log("Message:", err.message);

        if (err.response) {
            console.log("Status:", err.response.status);
            console.log("Response:", err.response.data);
        }

        console.log("================================");

        throw err;
    }
};


const submitToken = async (tokens) => {

    try {

        const response = await axios.get(
            `${JUDGE0_URL}/submissions/batch`,
            {
                params: {
                    tokens: tokens.join(","),
                    base64_encoded: false
                },

                proxy: false,

                timeout: 10000
            }
        );

        return response.data.submissions;

    } catch (err) {

        console.log("========== JUDGE0 TOKEN ERROR ==========");

        console.log("Code:", err.code);
        console.log("Message:", err.message);

        if (err.response) {
            console.log("Status:", err.response.status);
            console.log("Response:", err.response.data);
        }

        console.log("========================================");

        throw err;
    }
};


module.exports = {
    getLanguageById,
    submitBatch,
    submitToken
};