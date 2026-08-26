const User = require("../models/user");


// =====================================================
// GET ALL USERS
// =====================================================

const getAllUsers = async (req, res) => {

    try {

        const users = await User.find({})
            .select(
                "_id firstName lastName emailId age role problemSolved favoriteProblems createdAt"
            )
            .sort({
                createdAt: -1
            });


        const formattedUsers = users.map(
            (user) => ({

                _id: user._id,

                firstName:
                    user.firstName,

                lastName:
                    user.lastName,

                emailId:
                    user.emailId,

                age:
                    user.age,

                role:
                    user.role,

                solvedCount:
                    user.problemSolved?.length || 0,

                favoriteCount:
                    user.favoriteProblems?.length || 0,

                createdAt:
                    user.createdAt

            })
        );


        return res.status(200).json({

            success: true,

            users:
                formattedUsers,

            total:
                formattedUsers.length

        });

    }
    catch (err) {

        console.error(
            "Get All Users Error:",
            err
        );


        return res.status(500).json({

            success: false,

            message:
                "Failed to load users"

        });

    }

};


module.exports = {
    getAllUsers
};