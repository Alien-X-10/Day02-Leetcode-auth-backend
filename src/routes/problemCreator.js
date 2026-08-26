const express = require('express');

const adminMiddleware = require("../middleware/adminMiddleware");
const userMiddleware = require("../middleware/userMiddleware");

const {
    createProblem,
    updateProblem,
    deleteProblem,
    getProblemById,
    getAllProblem,
    solvedAllProblemByUser,
    addFavoriteProblem,
    removeFavoriteProblem,
    getFavoriteProblems
} = require("../controllers/userProblem");


// =====================================================
// CREATE ROUTER FIRST
// =====================================================

const problemRouter = express.Router();


// =====================================================
// ADMIN ROUTES
// =====================================================

problemRouter.post(
    "/create",
    adminMiddleware,
    createProblem
);

problemRouter.put(
    "/update/:id",
    adminMiddleware,
    updateProblem
);

problemRouter.delete(
    "/delete/:id",
    adminMiddleware,
    deleteProblem
);


// =====================================================
// PROBLEM ROUTES
// =====================================================

problemRouter.get(
    "/problemById/:id",
    userMiddleware,
    getProblemById
);

problemRouter.get(
    "/getAllProblem",
    getAllProblem
);


// =====================================================
// FAVORITE ROUTES
// =====================================================

// Add problem to favorites
problemRouter.post(
    "/favorite/:id",
    userMiddleware,
    addFavoriteProblem
);


// Remove problem from favorites
problemRouter.delete(
    "/favorite/:id",
    userMiddleware,
    removeFavoriteProblem
);


// Get all favorite problems
problemRouter.get(
    "/favorites",
    userMiddleware,
    getFavoriteProblems
);


// =====================================================
// EXPORT
// =====================================================

module.exports = problemRouter;