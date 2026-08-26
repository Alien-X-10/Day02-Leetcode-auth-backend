const express = require("express");

const adminMiddleware = require("../middleware/adminMiddleware");

const {
    getAdminDashboard
} = require("../controllers/adminController");

const {
    getAllUsers
} = require("../controllers/userAdmin");

const {
    getAllSubmissions,
    getAdminSubmissionDetails
} = require("../controllers/adminSubmission");


const adminRouter = express.Router();


// =====================================================
// ADMIN DASHBOARD
// =====================================================

adminRouter.get(
    "/dashboard",
    adminMiddleware,
    getAdminDashboard
);


// =====================================================
// ADMIN USERS
// =====================================================

adminRouter.get(
    "/users",
    adminMiddleware,
    getAllUsers
);


// =====================================================
// ADMIN SUBMISSIONS
// =====================================================

adminRouter.get(
    "/submissions",
    adminMiddleware,
    getAllSubmissions
);


// =====================================================
// ADMIN SUBMISSION DETAILS
// =====================================================

adminRouter.get(
    "/submissions/:submissionId",
    adminMiddleware,
    getAdminSubmissionDetails
);


module.exports = adminRouter;