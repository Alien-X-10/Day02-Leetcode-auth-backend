const { getLanguageById, submitBatch, submitToken } = require("../utils/problemUtility");
const problem = require("../models/problems")
const User = require("../models/user");


// with judge0
// const createProblem = async (req, res) => {

//     const { title, description, difficulty, tags, visibleTestCases, hiddenTestCases, startCode, referenceSolution, problemCreator } = req.body;

//     try {

//         for (const { language, completeCode } of referenceSolution) {

//             //  source code
//             // language id
//             // stdin :
//             // expectedOutput

//             const languageId = getLanguageById(language);

//             //  i am creating batch submission
//             const submission = visibleTestCases.map(testCase => ({
//                 source_code: completeCode,
//                 language_id: languageId,
//                 stdin: testCase.input,
//                 expected_output: testCase.output
//             }));

//             // const submission = visibleTestCases.map((input, output) => ({
//             //     sopurce_code: completeCode,
//             //     language_id: languageId,
//             //     stdin: input,
//             //     expected_output: output
//             // }));


//             //    next few lines from chatGPT, real one afterwards
//             // const submitResult = await submitBatch(submission);

//             let submitResult;

//             try {
//                 submitResult = await submitBatch(submission);
//                 console.log("Submit Result:", submitResult);
//             } catch (err) {
//                 console.log("Judge0 submit error:");
//                 console.log(err.response?.data || err.message || err);
//                 throw err;
//             }



//             console.log("Judge0 Submit Result:");
//             console.log(submitResult);

//             /*const resultToken = submitResult.map(value => value.token);

//             // const testResult = await submitToken(resultToken);

//             let testResult;

//             try {
//                 testResult = await submitToken(resultToken);
//                 console.log("Judge0 Test Result:");
//                 console.log(testResult);
//             } catch (err) {
//                 console.log("Judge0 token error:");
//                 console.log(err.response?.data || err.message || err);
//                 throw err;
//             }

//             console.log("Judge0 Test Result:");
//             console.log(testResult);  */

//             const resultToken = submitResult.map(value => value.token);

//             let testResult;

//             // Wait until Judge0 finishes execution
//             let attempts = 0;

//             while (attempts < 30) {

//                 testResult = await submitToken(resultToken);

//                 console.log("Judge0 Test Result:");
//                 console.log(testResult);

//                 // check whether every submission has finished
//                 const allFinished = testResult.every(
//                     result => result.status.id !== 1 && result.status.id !== 2
//                 );

//                 if (allFinished) break;

//                 // wait 1 second before asking again
//                 await new Promise(resolve => setTimeout(resolve, 1000));
//                 attempts++;
//             }

//             if (attempts === 30) {
//                 return res.status(408).json({
//                     success: false,
//                     message: "Judge0 timed out."
//                 });
//             }

//             const failedTest = testResult.find(result => result.status.id !== 3);

//             if (failedTest) {

//                 return res.status(400).json({
//                     success: false,
//                     message: "Reference solution failed on Judge0.",
//                     judge0Result: testResult
//                 });

//             }

//             //     const submitResult = await submitBatch(submission);


//             //     const resultToken = submitResult.map((value)=> value.token);

//             //    const testTeasult = await submitToken(resultToken);
//         }

//         const userProblem = await problem.create({
//             ...req.body,
//             problemCreator: req.result._id
//         })

//         res.status(201).send("Problem Saved Successfully");

//     }
//     catch (err) {
//         res.status(400).send("Error: " + err);
//     }
// }




// without judge0
const createProblem = async (req, res) => {

    const {
        title,
        description,
        difficulty,
        tags,
        visibleTestCases,
        hiddenTestCases,
        startCode,
        referenceSolution
    } = req.body;

    // =====================================================
    // TEMPORARY DEVELOPMENT SWITCH
    // =====================================================

    const SKIP_JUDGE0 = true;


    try {

        // =================================================
        // JUDGE0 VALIDATION
        // =================================================
        // When SKIP_JUDGE0 = true, this entire section
        // is skipped.
        //
        // Later, when Judge0 is running again:
        //
        // const SKIP_JUDGE0 = false;
        //
        // and reference solutions will be validated again.
        // =================================================

        if (!SKIP_JUDGE0) {

            for (const {
                language,
                completeCode
            } of referenceSolution) {

                const languageId =
                    getLanguageById(language);


                const submission =
                    visibleTestCases.map(
                        testCase => ({
                            source_code:
                                completeCode,

                            language_id:
                                languageId,

                            stdin:
                                testCase.input,

                            expected_output:
                                testCase.output
                        })
                    );


                let submitResult;

                try {

                    submitResult =
                        await submitBatch(
                            submission
                        );

                    console.log(
                        "Judge0 Submit Result:",
                        submitResult
                    );

                } catch (err) {

                    console.log(
                        "Judge0 submit error:"
                    );

                    console.log(
                        err.response?.data ||
                        err.message ||
                        err
                    );

                    throw err;

                }


                const resultToken =
                    submitResult.map(
                        value => value.token
                    );


                let testResult;

                let attempts = 0;


                // =========================================
                // WAIT FOR JUDGE0
                // =========================================

                while (attempts < 30) {

                    testResult =
                        await submitToken(
                            resultToken
                        );


                    console.log(
                        "Judge0 Test Result:",
                        testResult
                    );


                    const allFinished =
                        testResult.every(
                            result =>
                                result.status.id !== 1 &&
                                result.status.id !== 2
                        );


                    if (allFinished) {
                        break;
                    }


                    await new Promise(
                        resolve =>
                            setTimeout(
                                resolve,
                                1000
                            )
                    );


                    attempts++;

                }


                if (attempts === 30) {

                    return res.status(408).json({

                        success: false,

                        message:
                            "Judge0 timed out."

                    });

                }


                const failedTest =
                    testResult.find(
                        result =>
                            result.status.id !== 3
                    );


                if (failedTest) {

                    return res.status(400).json({

                        success: false,

                        message:
                            "Reference solution failed on Judge0.",

                        judge0Result:
                            testResult

                    });

                }

            }

        }


        // =================================================
        // SAVE PROBLEM
        // =================================================

        const userProblem =
            await problem.create({

                ...req.body,

                problemCreator:
                    req.result._id

            });


        // =================================================
        // SUCCESS
        // =================================================

        return res.status(201).json({

            success: true,

            message:
                "Problem Saved Successfully",

            problem:
                userProblem

        });


    } catch (err) {

        console.error(
            "Create Problem Error:",
            err
        );


        return res.status(400).json({

            success: false,

            message:
                "Error: " +
                (err.message || err)

        });

    }

};


// with judge0
// const updateProblem = async (req, res) => {

//     const { id } = req.params;

//     const { title, description, difficulty, tags, visibleTestCases, hiddenTestCases, startCode, referenceSolution, problemCreator } = req.body;

//     try {

//         if(!id){
//            return res.status(400).send("Missing Id");
//         }

//         const DsaProblem = await problem.findById(id);
//         if(!DsaProblem){
//             return res.status(400).send("ID is not present in server");
//         }

//         for (const { language, completeCode } of referenceSolution) {

//             //  source code
//             // language id
//             // stdin :
//             // expectedOutput

//             const languageId = getLanguageById(language);

//             //  i am creating batch submission
//             const submission = visibleTestCases.map(testCase => ({
//                 source_code: completeCode,
//                 language_id: languageId,
//                 stdin: testCase.input,
//                 expected_output: testCase.output
//             }));

//             // const submission = visibleTestCases.map((input, output) => ({
//             //     sopurce_code: completeCode,
//             //     language_id: languageId,
//             //     stdin: input,
//             //     expected_output: output
//             // }));


//             //    next few lines from chatGPT, real one afterwards
//             // const submitResult = await submitBatch(submission);

//             let submitResult;

//             try {
//                 submitResult = await submitBatch(submission);
//                 console.log("Submit Result:", submitResult);
//             } catch (err) {
//                 console.log("Judge0 submit error:");
//                 console.log(err.response?.data || err.message || err);
//                 throw err;
//             }



//             console.log("Judge0 Submit Result:");
//             console.log(submitResult);

//             /*const resultToken = submitResult.map(value => value.token);

//             // const testResult = await submitToken(resultToken);

//             let testResult;

//             try {
//                 testResult = await submitToken(resultToken);
//                 console.log("Judge0 Test Result:");
//                 console.log(testResult);
//             } catch (err) {
//                 console.log("Judge0 token error:");
//                 console.log(err.response?.data || err.message || err);
//                 throw err;
//             }

//             console.log("Judge0 Test Result:");
//             console.log(testResult);  */

//             const resultToken = submitResult.map(value => value.token);

//             let testResult;

//             // Wait until Judge0 finishes execution
//             let attempts = 0;

//             while (attempts < 30) {

//                 testResult = await submitToken(resultToken);

//                 console.log("Judge0 Test Result:");
//                 console.log(testResult);

//                 // check whether every submission has finished
//                 const allFinished = testResult.every(
//                     result => result.status.id !== 1 && result.status.id !== 2
//                 );

//                 if (allFinished) break;

//                 // wait 1 second before asking again
//                 await new Promise(resolve => setTimeout(resolve, 1000));
//                 attempts++;
//             }

//             if (attempts === 30) {
//                 return res.status(408).json({
//                     success: false,
//                     message: "Judge0 timed out."
//                 });
//             }

//             const failedTest = testResult.find(result => result.status.id !== 3);

//             if (failedTest) {
//                 return res.status(400).json({
//                     success: false,
//                     message: "Reference solution failed on Judge0.",
//                     judge0Result: testResult
//                 });
//             }

//         } // end of for loop

//         // update database here

//        const newProblem = await problem.findByIdAndUpdate(id, {...req.body}, {runValidators:true, new:true})

//         res.status(200).send(newProblem);

//     } catch (err) {
//         res.status(400).send("Error: " + err);
//     }

//     // res.send("Update Problem");
// }

// without judge0
const updateProblem = async (req, res) => {

    const { id } = req.params;

    const {
        title,
        description,
        difficulty,
        tags,
        visibleTestCases,
        hiddenTestCases,
        startCode,
        referenceSolution
    } = req.body;


    // =====================================================
    // TEMPORARY DEVELOPMENT SWITCH
    // =====================================================

    const SKIP_JUDGE0 = true;


    try {

        // =================================================
        // VALIDATE ID
        // =================================================

        if (!id) {

            return res.status(400).json({
                success: false,
                message: "Missing Id"
            });

        }


        // =================================================
        // CHECK PROBLEM EXISTS
        // =================================================

        const DsaProblem =
            await problem.findById(id);


        if (!DsaProblem) {

            return res.status(404).json({
                success: false,
                message: "Problem is not present in server"
            });

        }


        // =================================================
        // JUDGE0 VALIDATION
        // =================================================
        // Temporarily skipped because Judge0 is not running.
        //
        // When your RAM is back and Judge0 is running:
        //
        // const SKIP_JUDGE0 = false;
        // =================================================

        if (!SKIP_JUDGE0) {

            for (const {
                language,
                completeCode
            } of referenceSolution) {

                const languageId =
                    getLanguageById(language);


                const submission =
                    visibleTestCases.map(
                        testCase => ({
                            source_code:
                                completeCode,

                            language_id:
                                languageId,

                            stdin:
                                testCase.input,

                            expected_output:
                                testCase.output
                        })
                    );


                let submitResult;

                try {

                    submitResult =
                        await submitBatch(
                            submission
                        );

                    console.log(
                        "Judge0 Submit Result:",
                        submitResult
                    );

                } catch (err) {

                    console.log(
                        "Judge0 submit error:"
                    );

                    console.log(
                        err.response?.data ||
                        err.message ||
                        err
                    );

                    throw err;

                }


                const resultToken =
                    submitResult.map(
                        value => value.token
                    );


                let testResult;

                let attempts = 0;


                while (attempts < 30) {

                    testResult =
                        await submitToken(
                            resultToken
                        );


                    console.log(
                        "Judge0 Test Result:",
                        testResult
                    );


                    const allFinished =
                        testResult.every(
                            result =>
                                result.status.id !== 1 &&
                                result.status.id !== 2
                        );


                    if (allFinished) {
                        break;
                    }


                    await new Promise(
                        resolve =>
                            setTimeout(
                                resolve,
                                1000
                            )
                    );


                    attempts++;

                }


                if (attempts === 30) {

                    return res.status(408).json({
                        success: false,
                        message: "Judge0 timed out."
                    });

                }


                const failedTest =
                    testResult.find(
                        result =>
                            result.status.id !== 3
                    );


                if (failedTest) {

                    return res.status(400).json({

                        success: false,

                        message:
                            "Reference solution failed on Judge0.",

                        judge0Result:
                            testResult

                    });

                }

            }

        }


        // =================================================
        // UPDATE DATABASE
        // =================================================

        const updatedProblem =
            await problem.findByIdAndUpdate(
                id,
                {
                    title,
                    description,
                    difficulty,
                    tags,
                    visibleTestCases,
                    hiddenTestCases,
                    startCode,
                    referenceSolution
                },
                {
                    runValidators: true,
                    new: true
                }
            );


        // =================================================
        // SUCCESS
        // =================================================

        return res.status(200).json({

            success: true,

            message:
                "Problem updated successfully",

            problem:
                updatedProblem

        });


    } catch (err) {

        console.error(
            "Update Problem Error:",
            err
        );


        return res.status(400).json({

            success: false,

            message:
                "Error: " +
                (err.message || err)

        });

    }

};

const deleteProblem = async (req, res) => {

    const {id} = req.params;

    try{
        if(!id)
            return res.status(400).send("Id is missing");
        const deletedProblem = await problem.findByIdAndDelete(id);

        if(!deletedProblem)
                return res.status(404).send("Problem is missing");

            res.status(200).send("Sucessfully Deleted");
    }
    catch(err){
        res.status(500).send("Error: "+err);
    }
}

const getProblemById = async (req, res) => {
      const {id} = req.params;

    try{
        if(!id)
            return res.status(400).send("Id is missing");
        const getProblem =
    await problem.findById(id).select(
        '_id title description difficulty tags visibleTestCases hiddenTestCases startCode referenceSolution'
    );

        if(!getProblem)
                return res.status(404).send("Problem is missing");

            res.status(200).send(getProblem);
    }
    catch(err){
        res.status(500).send("Error: "+err);
    }
}

// const getAllProblem = async (req, res) => {
     

//     try{
//         if(!id)
            
//         const getProblem = await problem.find({});

//         if(getProblem.length==0)
//                 return res.status(404).send("Problem is missing");

//             res.status(200).send(getProblem);
//     }
//     catch(err){
//         res.status(500).send("Error: "+err);
//     }
// }

const getAllProblem = async (req, res) => {
    try {
        const getProblem = await problem.find({}).select('_id title difficulty tags');

        if (getProblem.length === 0) {
            return res.status(404).send("Problem is missing");
        }

        return res.status(200).send(getProblem);
    } catch (err) {
        return res.status(500).send("Error: " + err);
    }
};

const solvedAllProblemByUser = async (req, res) => {

    try {

        const userId = req.result._id;

        const user = await User.findById(userId)
            .populate("problemSolved");

        if (!user) {
            return res.status(404).send("User not found");
        }

        return res.status(200).json({
            success: true,
            solvedProblems: user.problemSolved
        });

    }
    catch (err) {
        return res.status(500).send(err.message);
    }
}

// =====================================================
// ADD PROBLEM TO FAVORITES
// =====================================================

const addFavoriteProblem = async (req, res) => {

    try {

        const userId = req.result._id;
        const problemId = req.params.id;

        if (!problemId) {
            return res.status(400).json({
                success: false,
                message: "Problem ID is required"
            });
        }

        // Make sure problem exists
        const existingProblem = await problem.findById(problemId);

        if (!existingProblem) {
            return res.status(404).json({
                success: false,
                message: "Problem not found"
            });
        }

        // $addToSet prevents duplicate favorites
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                $addToSet: {
                    favoriteProblems: problemId
                }
            },
            {
                new: true
            }
        ).populate(
            "favoriteProblems",
            "_id title difficulty tags"
        );

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Problem added to favorites",
            favoriteProblems:
                updatedUser.favoriteProblems
        });

    } catch (err) {

        console.error(
            "Add Favorite Error:",
            err
        );

        return res.status(500).json({
            success: false,
            message: err.message
        });

    }
};


// =====================================================
// REMOVE PROBLEM FROM FAVORITES
// =====================================================

const removeFavoriteProblem = async (req, res) => {

    try {

        const userId = req.result._id;
        const problemId = req.params.id;

        if (!problemId) {
            return res.status(400).json({
                success: false,
                message: "Problem ID is required"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                $pull: {
                    favoriteProblems: problemId
                }
            },
            {
                new: true
            }
        ).populate(
            "favoriteProblems",
            "_id title difficulty tags"
        );

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Problem removed from favorites",
            favoriteProblems:
                updatedUser.favoriteProblems
        });

    } catch (err) {

        console.error(
            "Remove Favorite Error:",
            err
        );

        return res.status(500).json({
            success: false,
            message: err.message
        });

    }
};


// =====================================================
// GET USER FAVORITE PROBLEMS
// =====================================================

const getFavoriteProblems = async (req, res) => {

    try {

        const userId = req.result._id;

        const user = await User.findById(userId)
            .populate(
                "favoriteProblems",
                "_id title difficulty tags"
            );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            favoriteProblems:
                user.favoriteProblems || []
        });

    } catch (err) {

        console.error(
            "Get Favorites Error:",
            err
        );

        return res.status(500).json({
            success: false,
            message: err.message
        });

    }
};

module.exports = {
    createProblem,
    updateProblem,
    deleteProblem,
    getProblemById,
    getAllProblem,
    solvedAllProblemByUser,

    addFavoriteProblem,
    removeFavoriteProblem,
    getFavoriteProblems
};







//  temporary sol from chatGPT
// const createProblem = async (req, res) => {
//     try {

//         const userProblem = await Problem.create({
//             ...req.body,
//             problemCreator: req.result._id
//         });

//         res.status(201).json(userProblem);

//     } catch (err) {
//         res.status(400).json({
//             success: false,
//             message: err.message
//         });
//     }
// };