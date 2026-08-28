const User = require('../models/user')
const Problem = require('../models/problems');
const Submission = require('../models/submission')
const validate = require('../utils/validator')
const bcrypt = require("bcrypt")
const jwt = require('jsonwebtoken')
const redisClient = require("../config/redis")

const register = async (req, res) => {

    try {
        // valitete the data
        // if(req.result.role != admin)
        //     throw new Error("Invalid Credentials");

        validate(req.body);

        const { firstName, emailId, password } = req.body;

        const existingUser = await User.findOne({ emailId });
        if (existingUser) {
            throw new Error("Email already exists");
        }

        req.body.password = await bcrypt.hash(password, 10);
        req.body.role = 'user'

        // 
        const user = await User.create(req.body);

        const token = jwt.sign({ _id: user._id, emailId: emailId, role: 'user' }, process.env.JWT_KEY, { expiresIn: 3600 });
        // res.cookie('token', token, { maxAge: 60 * 60 * 1000 });
        res.cookie('token', token, {
            maxAge: 60 * 60 * 1000,
            httpOnly: true,
            secure: false,
        });

        res.status(201).send("User Registered Successfully");
    }
    catch (err) {
        res.status(400).send("Error: " + err);
    }
}

const login = async (req, res) => {
    try {
        const { emailId, password } = req.body;

        if (!emailId)
            throw new Error("Invalid Credentials")
        if (!password)
            throw new Error("Invalid Credentials")

        // const user = await User.findOne({ emailId });

        // const match = await bcrypt.compare(password, user.password);

        const user = await User.findOne({ emailId });

        if (!user) {
            throw new Error("Invalid Credentials");
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match)
            throw new Error("Invalid Credentials")

        const token = jwt.sign({ _id: user._id, emailId: emailId, role: user.role }, process.env.JWT_KEY, { expiresIn: 3600 });
        // res.cookie('token', token, { maxAge: 60 * 60 * 1000 });
        res.cookie("token", token, {
            maxAge: 60 * 60 * 1000,
            httpOnly: true,
            secure: true,
            sameSite: "none",
        });
        res.status(200).send("Logged In Successfully")
    }
    catch (err) {
        res.status(401).send("Error : " + err);
    }
}

// log out
const logout = async (req, res) => {
    try {
        const { token } = req.cookies;

        const payload = jwt.decode(token);


        await redisClient.set(`token:${token}`, 'Blocked')
        await redisClient.expireAt(`token:${token}`, payload.exp);

        // token add to redis blocklist
        // clear

        res.cookie("token", null, { expires: new Date(Date.now()) });
        res.send("Logged Out Successfully");
    }
    catch (err) {
        res.status(401).send("Error: " + err);
    }
}

const adminRegister = async (req, res) => {
    try {
        // valitete the data
        validate(req.body);

        const { firstName, emailId, password } = req.body;

        const existingUser = await User.findOne({ emailId });
        if (existingUser) {
            throw new Error("Email already exists");
        }

        req.body.password = await bcrypt.hash(password, 10);
        req.body.role = 'admin'

        // 
        const user = await User.create(req.body);

        const token = jwt.sign({ _id: user._id, emailId: emailId, role: 'admin' }, process.env.JWT_KEY, { expiresIn: 3600 });
        // res.cookie('token', token, { maxAge: 60 * 60 * 1000 });
        res.cookie('token', token, {
            maxAge: 60 * 60 * 1000,
            httpOnly: true,
            secure: false,
        });

        res.status(201).send("User Registered Successfully");
    }
    catch (err) {
        res.status(400).send("Error: " + err);
    }
}

const getProfile = async (req, res) => {

    try {

        const userId = req.result._id;


        // ==========================================
        // 1. USER INFORMATION
        // ==========================================

        const user = await User.findById(userId)
            .select("-password -__v");

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User not found"
            });

        }


        // ==========================================
        // 2. TOTAL NUMBER OF PROBLEMS
        // ==========================================

        const totalProblems =
            await Problem.countDocuments();


        // ==========================================
        // 3. GET ALL SUBMISSIONS
        //
        // We DON'T return code/errorMessage.
        // ==========================================

        const submissions =
            await Submission.find({
                userId
            })
                .sort({
                    createdAt: -1
                })
                .select(
                    "-code -errorMessage -userId -updatedAt -__v"
                )
                .populate(
                    "problemId",
                    "title difficulty"
                );


        // ==========================================
        // 4. TOTAL SUBMISSIONS
        // ==========================================

        const totalSubmissions =
            submissions.length;


        // ==========================================
        // 5. ACCEPTED SUBMISSIONS
        // ==========================================

        const acceptedSubmissions =
            submissions.filter(
                (submission) => {

                    const status =
                        typeof submission.status === "object"
                            ? submission.status.description
                            : submission.status;

                    return (
                        status &&
                        status.toLowerCase() === "accepted"
                    );

                }
            );


        const acceptedCount =
            acceptedSubmissions.length;


        // ==========================================
        // 6. ACCEPTANCE RATE
        // ==========================================

        const acceptanceRate =
            totalSubmissions > 0
                ? Math.round(
                    (
                        acceptedCount /
                        totalSubmissions
                    ) * 100
                )
                : 0;


        // ==========================================
        // 7. UNIQUE SOLVED PROBLEMS
        // ==========================================

        const solvedMap = new Map();

        acceptedSubmissions.forEach(
            (submission) => {

                const problem =
                    submission.problemId;

                if (!problem?._id) {
                    return;
                }

                const problemId =
                    problem._id.toString();

                if (!solvedMap.has(problemId)) {

                    solvedMap.set(
                        problemId,
                        problem
                    );

                }

            }
        );


        const solvedProblems =
            Array.from(
                solvedMap.values()
            );


        // ==========================================
        // 8. DIFFICULTY STATISTICS
        // ==========================================

        const easySolved =
            solvedProblems.filter(
                (problem) =>
                    problem.difficulty === "easy"
            ).length;


        const mediumSolved =
            solvedProblems.filter(
                (problem) =>
                    problem.difficulty === "medium"
            ).length;


        const hardSolved =
            solvedProblems.filter(
                (problem) =>
                    problem.difficulty === "hard"
            ).length;


        // ==========================================
        // 9. SUBMISSION ACTIVITY
        //
        // Count submissions for every date.
        //
        // Example:
        //
        // 2026-08-01 -> 5
        // 2026-08-02 -> 0
        // 2026-08-03 -> 2
        // ==========================================

        const activityResult =
            await Submission.aggregate([

                {
                    $match: {
                        userId: user._id
                    }
                },

                {
                    $group: {

                        _id: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: "$createdAt",
                                timezone: "Asia/Kolkata"
                            }
                        },

                        count: {
                            $sum: 1
                        }

                    }
                },

                {
                    $sort: {
                        _id: 1
                    }
                }

            ]);


        // Convert MongoDB result into
        // easy frontend object.
        //
        // Example:
        //
        // {
        //   "2026-08-01": 5,
        //   "2026-08-02": 2
        // }

        const submissionActivity = {};

        activityResult.forEach(
            (item) => {

                submissionActivity[item._id] =
                    item.count;

            }
        );


        // ==========================================
        // 10. RESPONSE
        // ==========================================

        return res.status(200).json({

            success: true,

            user: {

                _id: user._id,

                firstName:
                    user.firstName,

                lastName:
                    user.lastName,

                emailId:
                    user.emailId,

                role:
                    user.role,

                createdAt:
                    user.createdAt

            },


            stats: {

                solved:
                    solvedProblems.length,

                submissions:
                    totalSubmissions,

                accepted:
                    acceptedCount,

                acceptanceRate,

                easy:
                    easySolved,

                medium:
                    mediumSolved,

                hard:
                    hardSolved,

                totalProblems

            },


            solvedProblems,


            recentSubmissions:
                submissions.slice(0, 10),


            // ======================================
            // NEW
            // ======================================

            submissionActivity

        });

    }
    catch (err) {

        console.error(
            "Get Profile Error:",
            err
        );

        return res.status(500).json({

            success: false,

            message:
                "Failed to load profile"

        });

    }

};

module.exports = {
    register,
    login,
    logout,
    adminRegister,
    getProfile
};


















//  ye emailID already exist to nehi karti system me
// const ans = User.exists({emailId});