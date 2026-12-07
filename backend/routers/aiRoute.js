import express from "express";
import mongoose from "mongoose";
import { aiService } from "../services/aiService.js";
import { aiLimiter } from "../middlewares/rateLimiter.js";
import doctorModel from "../models/doctorModel.js";

const aiRouter = express.Router();

aiRouter.post("/diagnose", aiLimiter, async (req, res) => {
  try {
    const { content } = req.body;

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Content is required and must be a non-empty string.",
      });
    }

    const trimmedContent = content.trim();
    if (trimmedContent.length > aiService.MAX_INPUT_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Content must be at most ${aiService.MAX_INPUT_LENGTH} characters.`,
      });
    }

    const triageResult = await aiService.diagnose(trimmedContent);

    let recommendedDoctors = [];
    if (
      triageResult.recommendedSpecialty &&
      mongoose.connection.readyState === 1
    ) {
      recommendedDoctors = await doctorModel
        .find({ speciality: triageResult.recommendedSpecialty })
        .select("-password -email")
        .sort({ available: -1, date: -1 })
        .limit(3)
        .lean();
    }

    return res.json({
      success: true,
      ...triageResult,
      recommendedDoctors,
    });
  } catch (err) {
    const statusCode = err?.statusCode || 500;
    if (statusCode >= 500) {
      console.error("/api/ai/diagnose error:", err.message);
    }
    return res.status(statusCode).json({
      success: false,
      message: err?.message || "AI triage request failed.",
    });
  }
});

export default aiRouter;
