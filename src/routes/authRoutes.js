import express from "express";
import { register, login, getMe } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public Routes (No token needed)
router.post("/register", register);
router.post("/login", login);

// Private Routes (Token required)
// We add 'protect' as the second argument to check the token first
router.get("/me", protect, getMe);

export default router;