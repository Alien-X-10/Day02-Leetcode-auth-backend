const Discussion = require('../models/discussion');
const Problem = require('../models/problems');


// =========================================================
// CREATE DISCUSSION
// =========================================================

const createDiscussion = async (req, res) => {

    try {

        const userId = req.result._id;

        const { problemId, content } = req.body;

        // Validate problemId
        if (!problemId) {
            return res.status(400).json({
                success: false,
                message: "Problem ID is required"
            });
        }

        // Validate content
        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Discussion content is required"
            });
        }

        const trimmedContent = content.trim();

        if (trimmedContent.length < 5) {
            return res.status(400).json({
                success: false,
                message: "Discussion must contain at least 5 characters"
            });
        }

        if (trimmedContent.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Discussion cannot exceed 2000 characters"
            });
        }


        // Check whether problem exists
        const problem = await Problem.findById(problemId);

        if (!problem) {
            return res.status(404).json({
                success: false,
                message: "Problem not found"
            });
        }


        // Create discussion
        const discussion = await Discussion.create({
            userId,
            problemId,
            content: trimmedContent
        });


        // Return populated discussion
        const populatedDiscussion =
            await Discussion.findById(discussion._id)
                .populate(
                    "userId",
                    "firstName lastName"
                )
                .populate(
                    "problemId",
                    "title difficulty"
                );


        return res.status(201).json({

            success: true,

            message: "Discussion created successfully",

            discussion: populatedDiscussion

        });

    }

    catch (err) {

        console.error(
            "Create Discussion Error:",
            err
        );

        return res.status(500).json({

            success: false,

            message: "Failed to create discussion"

        });

    }

};



// =========================================================
// GET DISCUSSIONS FOR A PROBLEM
// =========================================================

const getProblemDiscussions = async (req, res) => {

    try {

        const { problemId } = req.params;


        // Check problem exists
        const problem =
            await Problem.findById(problemId);

        if (!problem) {

            return res.status(404).json({

                success: false,

                message: "Problem not found"

            });

        }


        // Get discussions
        const discussions =
            await Discussion.find({
                problemId
            })

                .populate(
                    "userId",
                    "firstName lastName"
                )

                .sort({
                    createdAt: -1
                });


        return res.status(200).json({

            success: true,

            discussions

        });

    }

    catch (err) {

        console.error(
            "Get Discussions Error:",
            err
        );

        return res.status(500).json({

            success: false,

            message: "Failed to load discussions"

        });

    }

};



// =========================================================
// DELETE DISCUSSION
// =========================================================

const deleteDiscussion = async (req, res) => {

    try {

        const userId = req.result._id;

        const { discussionId } = req.params;


        const discussion =
            await Discussion.findById(
                discussionId
            );


        if (!discussion) {

            return res.status(404).json({

                success: false,

                message: "Discussion not found"

            });

        }


        // Only discussion owner can delete
        if (
            discussion.userId.toString() !==
            userId.toString()
        ) {

            return res.status(403).json({

                success: false,

                message:
                    "You can only delete your own discussion"

            });

        }


        await Discussion.findByIdAndDelete(
            discussionId
        );


        return res.status(200).json({

            success: true,

            message:
                "Discussion deleted successfully"

        });

    }

    catch (err) {

        console.error(
            "Delete Discussion Error:",
            err
        );

        return res.status(500).json({

            success: false,

            message:
                "Failed to delete discussion"

        });

    }

};



module.exports = {

    createDiscussion,

    getProblemDiscussions,

    deleteDiscussion

};