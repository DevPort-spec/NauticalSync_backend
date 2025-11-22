// src/routes/documentRoutes.js
import express from "express";

// Import controller functions
import { createDocument, getDocuments } from "../controllers/documentController.js";

const router = express.Router();

// Define routes
router.post("/", createDocument);
router.get("/", getDocuments);

// 👇 THIS IS THE MISSING LINE
export default router;