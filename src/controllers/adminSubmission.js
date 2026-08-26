const Submission = require("../models/submission");


// =====================================================
// GET ALL SUBMISSIONS
// =====================================================

const getAllSubmissions = async (req, res) => {

    try {

        const submissions = await Submission.find({})

            // User information
            .populate(
                "userId",
                "firstName lastName emailId"
            )

            // Problem information
            .populate(
                "problemId",
                "title difficulty"
            )

            // Latest first
            .sort({
                createdAt: -1
            })

            // Never send submitted code
            // or internal error message to the
            // submission list page
            .select(
                "-code -errorMessage -updatedAt -__v"
            );


        return res.status(200).json({

            success: true,

            submissions,

            total:
                submissions.length

        });

    }
    catch (err) {

        console.error(
            "Get All Submissions Error:",
            err
        );


        return res.status(500).json({

            success: false,

            message:
                "Failed to load submissions"

        });

    }

};


// =====================================================
// GET ADMIN SUBMISSION DETAILS
// =====================================================

const getAdminSubmissionDetails = async (req, res) => {
    try {
        const { submissionId } = req.params;

        const submission = await Submission
            .findById(submissionId)
            .populate(
                "userId",
                "firstName lastName emailId"
            )
            .populate(
                "problemId",
                "title difficulty"
            );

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
        console.error(
            "ADMIN SUBMISSION DETAILS ERROR:",
            err
        );

        return res.status(500).json({
            success: false,
            message: "Failed to load submission details"
        });
    }
};

module.exports = {
    getAllSubmissions,
    getAdminSubmissionDetails
};