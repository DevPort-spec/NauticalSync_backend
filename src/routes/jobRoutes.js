// src/routes/jobRoutes.js
import express from "express";

// The curly braces { } look for 'export const' in the file above
import { createJob, getJobs } from "../controllers/jobController.js"; 

const router = express.Router();

// Define your routes
router.post("/", createJob);
router.get("/", getJobs);

export default router;