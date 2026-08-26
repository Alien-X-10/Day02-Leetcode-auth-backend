const User = require("../models/user");
const Problem = require("../models/problems");
const Submission = require("../models/submission");


// =====================================================
// ADMIN DASHBOARD
// =====================================================

const getAdminDashboard = async (req, res) => {

    try {

        // ==========================================
        // TOTAL USERS
        // ==========================================

        const totalUsers = await User.countDocuments({
            role: "user"
        });


        // ==========================================
        // TOTAL ADMINS
        // ==========================================

        const totalAdmins = await User.countDocuments({
            role: "admin"
        });


        // ==========================================
        // TOTAL PROBLEMS
        // ==========================================

        const totalProblems =
            await Problem.countDocuments();


        // ==========================================
        // TOTAL SUBMISSIONS
        // ==========================================

        const totalSubmissions =
            await Submission.countDocuments();


        // ==========================================
        // ACCEPTED SUBMISSIONS
        // ==========================================

        const acceptedSubmissions =
            await Submission.countDocuments({
                status: "accepted"
            });


        // ==========================================
        // WRONG SUBMISSIONS
        // ==========================================

        const wrongSubmissions =
            await Submission.countDocuments({
                status: "wrong"
            });


        // ==========================================
        // PENDING SUBMISSIONS
        // ==========================================

        const pendingSubmissions =
            await Submission.countDocuments({
                status: "pending"
            });


        // ==========================================
        // PROBLEM DIFFICULTY
        // ==========================================

        const easyProblems =
            await Problem.countDocuments({
                difficulty: "easy"
            });

        const mediumProblems =
            await Problem.countDocuments({
                difficulty: "medium"
            });

        const hardProblems =
            await Problem.countDocuments({
                difficulty: "hard"
            });


        // ==========================================
        // RESPONSE
        // ==========================================

        return res.status(200).json({

            success: true,

            users: {
                total: totalUsers,
                admins: totalAdmins
            },

            problems: {
                total: totalProblems,
                easy: easyProblems,
                medium: mediumProblems,
                hard: hardProblems
            },

            submissions: {
                total: totalSubmissions,
                accepted: acceptedSubmissions,
                wrong: wrongSubmissions,
                pending: pendingSubmissions
            }

        });

    } catch (err) {

        console.error(
            "ADMIN DASHBOARD ERROR:",
            err
        );

        return res.status(500).json({

            success: false,

            message:
                "Failed to load admin dashboard"

        });

    }

};


// =====================================================
// ADMIN SUBMISSION DETAILS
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
    getAdminDashboard,
    getAdminSubmissionDetails
};