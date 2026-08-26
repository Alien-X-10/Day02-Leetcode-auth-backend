const jwt = require("jsonwebtoken");
const User = require("../models/user");
const redisClient = require("../config/redis");

const adminMiddleware = async (req, res, next) => {

    try {

        const { token } = req.cookies;

        if (!token) {
            throw new Error("Token is not present");
        }

        const payload = jwt.verify(
            token,
            process.env.JWT_KEY
        );

        const { _id } = payload;

        if (!_id) {
            throw new Error("Invalid token");
        }

        const user = await User.findById(_id);

        if (!user) {
            throw new Error("User does not exist");
        }

        // ==========================================
        // ADMIN CHECK
        // ==========================================

        if (user.role !== "admin") {
            throw new Error("Admin access required");
        }

        // ==========================================
        // CHECK TOKEN BLOCKLIST
        // ==========================================

        const isBlocked = await redisClient.exists(
            `token:${token}`
        );

        if (isBlocked) {
            throw new Error("Invalid token");
        }

        // ==========================================
        // STORE USER
        // ==========================================

        req.result = user;

        next();

    } catch (err) {

        console.error(
            "ADMIN AUTH ERROR:",
            err.message
        );

        return res.status(401).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = adminMiddleware;







// const jwt = require
// ("jsonwebtoken");
// const User = require("../models/user");
// const redisClient = require("../config/redis");

// const adminMiddleware = async (req, res, next) => {
//     try {

//         // ==========================================
//         // 1. GET TOKEN
//         // ==========================================

//         const { token } = req.cookies;

//         if (!token) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Authentication token is not present"
//             });
//         }


//         // ==========================================
//         // 2. VERIFY JWT
//         // ==========================================

//         const payload = jwt.verify(
//             token,
//             process.env.JWT_KEY
//         );

//         const { _id } = payload;

//         if (!_id) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Invalid token"
//             });
//         }


//         // ==========================================
//         // 3. CHECK TOKEN BLACKLIST
//         // ==========================================

//         const isBlocked = await redisClient.exists(
//             `token: ${token}`
//         );

//         if (isBlocked) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Token has been revoked"
//             });
//         }


//         // ==========================================
//         // 4. FIND USER
//         // ==========================================

//         const user = await User.findById(_id);

//         if (!user) {
//             return res.status(401).json({
//                 success: false,
//                 message: "User does not exist"
//             });
//         }


//         // ==========================================
//         // 5. CHECK ADMIN ROLE
//         // ==========================================

//         if (user.role !== "admin") {
//             return res.status(403).json({
//                 success: false,
//                 message: "Access denied. Admin privileges required."
//             });
//         }


//         // ==========================================
//         // 6. ATTACH USER TO REQUEST
//         // ==========================================

//         req.result = user;

//         next();

//     } catch (err) {

//         console.error(
//             "ADMIN AUTH ERROR:",
//             err.message
//         );

//         return res.status(401).json({
//             success: false,
//             message: "Authentication failed"
//         });
//     }
// };

// module.exports = adminMiddleware;