// server.js
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.js";
import quizRoutes from "./routes/quizzes.js";
import quizResultsRoutes from "./routes/quizResults.js";

// ✅ Load environment variables explicitly
dotenv.config({ path: "./.env" }); // if running from backend folder
// If running from project root, use: dotenv.config({ path: "./backend/.env" });

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Debug to confirm .env is loaded
console.log("🧩 Mongo URI from .env:", process.env.MONGO_URI);

// ✅ Connect to MongoDB
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI not found in .env file");
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

connectDB();

// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/quiz-results", quizResultsRoutes);

// ✅ Health Check
app.get("/api/health", (req, res) => res.json({ status: "OK" }));

// ✅ Serve React Frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve React static files
app.use(express.static(path.join(__dirname, "build")));

// ✅ Catch-all route for SPA
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "build", "index.html"));
});

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
