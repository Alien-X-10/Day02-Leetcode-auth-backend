const Comment = require('../models/comment');
const Discussion = require('../models/discussion');


// =========================================================
// CREATE COMMENT
// =========================================================

const createComment = async (req, res) => {

    try {

        const userId = req.result._id;

        const { discussionId, content } = req.body;


        // -------------------------------------------------
        // Validate discussionId
        // -------------------------------------------------

        if (!discussionId) {

            return res.status(400).json({
                success: false,
                message: "Discussion ID is required"
            });

        }


        // -------------------------------------------------
        // Validate content
        // -------------------------------------------------

        if (!content || !content.trim()) {

            return res.status(400).json({
                success: false,
                message: "Comment content is required"
            });

        }


        const trimmedContent = content.trim();


        if (trimmedContent.length > 1000) {

            return res.status(400).json({
                success: false,
                message:
                    "Comment cannot exceed 1000 characters"
            });

        }


        // -------------------------------------------------
        // Check discussion exists
        // -------------------------------------------------

        const discussion =
            await Discussion.findById(discussionId);


        if (!discussion) {

            return res.status(404).json({
                success: false,
                message: "Discussion not found"
            });

        }


        // -------------------------------------------------
        // Create comment
        // -------------------------------------------------

        const comment =
            await Comment.create({

                discussionId,

                userId,

                content: trimmedContent

            });


        // -------------------------------------------------
        // Populate user information
        // -------------------------------------------------

        const populatedComment =
            await Comment.findById(comment._id)
                .populate(
                    "userId",
                    "firstName lastName"
                );


        return res.status(201).json({

            success: true,

            message:
                "Comment created successfully",

            comment: populatedComment

        });

    }

    catch (err) {

        console.error(
            "Create Comment Error:",
            err
        );


        return res.status(500).json({

            success: false,

            message:
                "Failed to create comment"

        });

    }

};



// =========================================================
// GET COMMENTS FOR A DISCUSSION
// =========================================================

const getDiscussionComments = async (req, res) => {

    try {

        const { discussionId } = req.params;


        // -------------------------------------------------
        // Check discussion exists
        // -------------------------------------------------

        const discussion =
            await Discussion.findById(
                discussionId
            );


        if (!discussion) {

            return res.status(404).json({

                success: false,

                message:
                    "Discussion not found"

            });

        }


        // -------------------------------------------------
        // Get comments
        // -------------------------------------------------

        const comments =
            await Comment.find({

                discussionId

            })
                .populate(
                    "userId",
                    "firstName lastName"
                )
                .sort({
                    createdAt: 1
                });


        return res.status(200).json({

            success: true,

            comments

        });

    }

    catch (err) {

        console.error(
            "Get Comments Error:",
            err
        );


        return res.status(500).json({

            success: false,

            message:
                "Failed to load comments"

        });

    }

};



// =========================================================
// DELETE COMMENT
// =========================================================

const deleteComment = async (req, res) => {

    try {

        const userId = req.result._id;

        const { commentId } = req.params;


        // -------------------------------------------------
        // Find comment
        // -------------------------------------------------

        const comment =
            await Comment.findById(
                commentId
            );


        if (!comment) {

            return res.status(404).json({

                success: false,

                message:
                    "Comment not found"

            });

        }


        // -------------------------------------------------
        // Only comment owner can delete
        // -------------------------------------------------

        if (
            comment.userId.toString() !==
            userId.toString()
        ) {

            return res.status(403).json({

                success: false,

                message:
                    "You can only delete your own comment"

            });

        }


        // -------------------------------------------------
        // Delete comment
        // -------------------------------------------------

        await Comment.findByIdAndDelete(
            commentId
        );


        return res.status(200).json({

            success: true,

            message:
                "Comment deleted successfully"

        });

    }

    catch (err) {

        console.error(
            "Delete Comment Error:",
            err
        );


        return res.status(500).json({

            success: false,

            message:
                "Failed to delete comment"

        });

    }

};



module.exports = {

    createComment,

    getDiscussionComments,

    deleteComment

};