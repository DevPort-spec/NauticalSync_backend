// 1. Load environment variables
import dotenv from 'dotenv';
dotenv.config();
console.log("DEBUG: MONGO_URI =", process.env.MONGO_URI);

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";

// 3. Stop app if MONGO_URI is missing
if (!process.env.MONGO_URI) {
  console.error("❌ FATAL ERROR: MONGO_URI is undefined. Check your .env file.");
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

// 4. Routes
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/documents", documentRoutes);

// 5. Connect to MongoDB
mongoose.connect(process.env.MONGO_URI) // <--- Options object removed!
  .then(() => {
    console.log("✅ MongoDB Connected");
    // ... rest of code

  // 6. Start server AFTER DB connects
  app.listen(3000, () => {
    console.log("Server is running on port 3000");
  });
})
.catch((err) => {
  console.error("❌ MongoDB Connection Error:", err.message);
  process.exit(1); // Stop the app if DB fails
});
