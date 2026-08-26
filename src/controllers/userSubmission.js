const Problem = require("../models/problems")
const Submission = require("../models/submission");
const {
    getLanguageById,
    submitBatch,
    submitToken
} = require("../utils/problemUtility");
// const {getLanguageById, submitBatch} = require("../utils/problemUtility");


const submitCode = async (req, res) => {

    try {
        const userId = req.result._id;
        const problemId = req.params.id;

        const { code, language } = req.body;

        if (!userId || !code || !problemId || !language)
            return res.status(400).send("Some Field Missing");

        // fetch th problem from database
        const problem = await Problem.findById(problemId)
            .select("hiddenTestCases");
        if (!problem) {
            return res.status(404).send("Problem not found");
        }


        //  judge0 code submit
        const languageId = getLanguageById(language);
        if (!languageId) {
            return res.status(400).json({
                success: false,
                message: "Unsupported language"
            });
        }


        // testcases{hidden}

        const submissionResult = await Submission.create({
            userId,
            problemId,
            code,
            language,
            status: "pending",
            testCasesTotal: problem.hiddenTestCases.length
        });


        const submissions = problem.hiddenTestCases.map((testcase) => ({
            source_code: code,
            language_id: languageId,
            stdin: testcase.input,
            expected_output: testcase.output
        }));

        console.log("Language ID:", languageId);
        console.log("Submissions:", JSON.stringify(submissions, null, 2));

        const submitResult = await submitBatch(submissions);
        // const submitResult = await submitBatch(submission);

        const resultToken = submitResult.map((value) => value.token);

        // const testResult = await submitToken(resultToken);
        let testResult;
        let attempts = 0;

        while (attempts < 30) {

            testResult = await submitToken(resultToken);
            console.log(JSON.stringify(testResult, null, 2));

            const allFinished = testResult.every(
                result => result.status.id !== 1 &&
                    result.status.id !== 2
            );

            if (allFinished) break;

            await new Promise(resolve => setTimeout(resolve, 1000));

            attempts++;
        }

        if (attempts === 30) {

            await Submission.findByIdAndUpdate(
                submissionResult._id,
                {
                    status: "error",
                    errorMessage: "Judge0 timed out"
                }
            );

            return res.status(408).json({
                success: false,
                message: "Judge0 timed out"
            });
        }

        // decide verdict

        // const accepted = testResult.every(
        //     result => result.status.id === 3
        // );
        const accepted = testResult.every(
            result => result.status.id === 3
        );

        // Count passed test cases
        const testCasesPassed = testResult.filter(
            result => result.status.id === 3
        ).length;

        // Take runtime and memory from the first execution
        const runtime = Number(testResult[0].time || 0) * 1000; // milliseconds
        const memory = testResult[0].memory || 0;

        // Store compile/runtime/internal errors
        // const errorMessage =
        //     testResult[0].compile_output ||
        //     testResult[0].stderr ||
        //     testResult[0].message ||
        //     "";
        const errorMessage = testResult[0].compile_output
            ? Buffer.from(testResult[0].compile_output, "base64").toString("utf-8")
            : testResult[0].stderr
                ? Buffer.from(testResult[0].stderr, "base64").toString("utf-8")
                : testResult[0].message || "";

        // Update submission document
        const updatedSubmission = await Submission.findByIdAndUpdate(
            submissionResult._id,
            {
                status:
    accepted ? "accepted" :
        testResult.some(result => result.status.id === 6)
            ? "compile_error" :
        testResult.some(result => result.status.id === 5)
            ? "tle" :
        testResult.some(
            result =>
                result.status.id === 7 ||
                result.status.id === 11
        )
            ? "runtime_error" :
        "wrong",
                runtime,
                memory,
                testCasesPassed,
                errorMessage
            },
            {
                new: true
            }
        );

        console.log("Updated Status:", updatedSubmission.status);
        console.log("Problem ID:", problemId);
        console.log("Solved Array:", req.result.problemSolved);

        if (
            updatedSubmission.status === "accepted" &&
            !req.result.problemSolved.some(
                problem => problem.toString() === problemId.toString()
            )
        ) {
            console.log("Inside IF");

            req.result.problemSolved.push(problemId);

            console.log("After Push:", req.result.problemSolved);

            await req.result.save();

            console.log("User Saved");
            // const updatedUser = await User.findById(userId);

            // console.log("MongoDB problemSolved:", updatedUser.problemSolved);
        }

        return res.status(200).json({
            success: true,
            status: updatedSubmission.status,
            submission: updatedSubmission,
            result: testResult
        });


        // if (!req.result.problemSolved.includes(prooblemId)) {
        //     req.result.prooblemSolved.push(prooblemId);
        //     await req.result.save();
        // }

    }
    catch (err) {
        console.error("========== ERROR ==========");
        console.error(err);
        console.error("===========================");

        return res.status(500).send(err.message);
    }
}


const runCode = async (req, res) => {

    try {

        const problemId = req.params.id;
        const { code, language } = req.body;

        if (!code || !problemId || !language) {
            return res.status(400).json({
                success: false,
                message: "Some Field Missing"
            });
        }

        // Get visible test cases
        const problem = await Problem.findById(problemId)
            .select("visibleTestCases");

        if (!problem) {
            return res.status(404).json({
                success: false,
                message: "Problem not found"
            });
        }

        const languageId = getLanguageById(language);

        if (!languageId) {
            return res.status(400).json({
                success: false,
                message: "Unsupported language"
            });
        }

        // Create Judge0 submissions
        const submissions = problem.visibleTestCases.map((testcase) => ({
            source_code: code,
            language_id: languageId,
            stdin: testcase.input,
            expected_output: testcase.output
        }));

        console.log("RUN CODE");
        console.log("Language ID:", languageId);
        console.log(
            "Submissions:",
            JSON.stringify(submissions, null, 2)
        );

        const submitResult = await submitBatch(submissions);

        const resultToken = submitResult.map(
            (value) => value.token
        );

        let testResult;
        let attempts = 0;

        while (attempts < 30) {

            testResult = await submitToken(resultToken);

            console.log(
                JSON.stringify(testResult, null, 2)
            );

            const allFinished = testResult.every(
                result =>
                    result.status.id !== 1 &&
                    result.status.id !== 2
            );

            if (allFinished) break;

            await new Promise(resolve =>
                setTimeout(resolve, 1000)
            );

            attempts++;
        }

        if (attempts === 30) {

            return res.status(408).json({
                success: false,
                message: "Judge0 timed out"
            });
        }

        // Count passed test cases
        const testCasesPassed = testResult.filter(
            result => result.status.id === 3
        ).length;

        const testCasesTotal = testResult.length;

        return res.status(200).json({
            success: true,
            testCasesPassed,
            testCasesTotal,
            result: testResult
        });

    } catch (err) {

        console.error("========== RUN CODE ERROR ==========");
        console.error(err);
        console.error("====================================");

        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const runCustomCode = async (req, res) => {

    try {

        const problemId = req.params.id;
        const { code, language, input } = req.body;

        // Validate fields
        if (!code || !problemId || !language) {
            return res.status(400).json({
                success: false,
                message: "Some Field Missing"
            });
        }

        // Custom input can be empty
        const customInput = input || "";

        // Check problem exists
        const problem = await Problem.findById(problemId)
            .select("_id");

        if (!problem) {
            return res.status(404).json({
                success: false,
                message: "Problem not found"
            });
        }

        // Get Judge0 language ID
        const languageId = getLanguageById(language);

        if (!languageId) {
            return res.status(400).json({
                success: false,
                message: "Unsupported language"
            });
        }

        // Create ONE Judge0 submission
        const submission = {
            source_code: code,
            language_id: languageId,
            stdin: customInput
        };

        console.log("========== CUSTOM CODE ==========");
        console.log("Problem ID:", problemId);
        console.log("Language ID:", languageId);
        console.log("Input:", customInput);

        // Submit to Judge0
        const submitResult = await submitBatch([submission]);

        const token = submitResult[0].token;

        let testResult;
        let attempts = 0;

        // Wait for Judge0
        while (attempts < 30) {

            const results = await submitToken([token]);

            testResult = results[0];

            console.log(
                "Custom Test Result:",
                JSON.stringify(testResult, null, 2)
            );

            const statusId = testResult.status?.id;

            // 1 = In Queue
            // 2 = Processing
            const finished =
                statusId !== 1 &&
                statusId !== 2;

            if (finished) {
                break;
            }

            await new Promise(resolve =>
                setTimeout(resolve, 1000)
            );

            attempts++;
        }

        // Timeout
        if (attempts === 30) {

            return res.status(408).json({
                success: false,
                message: "Judge0 timed out"
            });
        }

        // Convert Judge0 status
        const statusId = testResult.status?.id;

        let status;

        if (statusId === 3) {
            status = "accepted";
        }
        else if (statusId === 4) {
            status = "wrong";
        }
        else if (statusId === 5) {
            status = "tle";
        }
        else if (statusId === 6) {
            status = "compile_error";
        }
        else if (statusId === 7 || statusId === 11) {
            status = "runtime_error";
        }
        else {
            status = "error";
        }

        // Decode Judge0 errors
        const errorMessage =
            testResult.compile_output
                ? Buffer.from(
                    testResult.compile_output,
                    "base64"
                ).toString("utf-8")
                : testResult.stderr
                    ? Buffer.from(
                        testResult.stderr,
                        "base64"
                    ).toString("utf-8")
                    : testResult.message || "";

        const runtime =
            Number(testResult.time || 0) * 1000;

        const memory =
            testResult.memory || 0;

        return res.status(200).json({
            success: true,

            status,

            output: testResult.stdout || "",

            error: errorMessage,

            runtime,

            memory
        });

    }
    catch (err) {

        console.error(
            "========== CUSTOM CODE ERROR =========="
        );

        console.error(err);

        console.error(
            "======================================="
        );

        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


const getMySubmissions = async (req, res) => {

    try {

        const userId = req.result._id;

        const submissions = await Submission.find({
            userId
        })
            .sort({ createdAt: -1 })
            .select("-code -errorMessage -userId -updatedAt -__v")
            .populate("problemId", "title difficulty");

        return res.status(200).json({
            success: true,
            submissions
        });

    } catch (err) {

        console.error(err);

        return res.status(500).send(err.message);
    }
}



const getSubmissionDetails = async (req, res) => {

    try {

        const submissionId = req.params.submissionId;
        const userId = req.result._id;

        const submission = await Submission.findOne({
            _id: submissionId,
            userId: userId
        })
            .select("-__v")
            .populate("problemId", "title difficulty");

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Submission not found"
            });
        }

        return res.status(200).json({
            success: true,
            submission
        });

    } catch (err) {

        console.error("GET SUBMISSION DETAILS ERROR:", err);

        return res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


const getSolvedProblems = async (req, res) => {

    try {

        await req.result.populate("problemSolved");

        const solvedProblems = [
            ...new Map(
                req.result.problemSolved.map(problem => [
                    problem._id.toString(),
                    {
                        _id: problem._id,
                        title: problem.title,
                        difficulty: problem.difficulty
                    }
                ])
            ).values()
        ];

        return res.status(200).json({
            success: true,
            solvedProblems
        });

    } catch (err) {

        console.error(err);

        return res.status(500).send(err.message);
    }
}



module.exports = {
    submitCode,
    runCode,
    runCustomCode,
    getMySubmissions,
    getSubmissionDetails,
    getSolvedProblems
};



