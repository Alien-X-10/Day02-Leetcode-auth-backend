const express = require('express');
const submitRouter = express.Router();
const userMiddleware = require("../middleware/userMiddleware")
const {
    submitCode,
    runCode,
    runCustomCode,
    getMySubmissions,
    getSubmissionDetails,
    getSolvedProblems
} = require("../controllers/userSubmission");


submitRouter.post("/submit/:id", userMiddleware, submitCode);

submitRouter.post("/run/:id", userMiddleware, runCode);

submitRouter.get(
    "/solved-problems",
    userMiddleware,
    getSolvedProblems
);

submitRouter.get("/my", userMiddleware, getMySubmissions);

submitRouter.get("/:submissionId", userMiddleware, getSubmissionDetails);

submitRouter.post('/run-custom/:id', userMiddleware, runCustomCode);


module.exports = submitRouter;