import express from "express";
import {
  createVideo,
  getVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
  likeVideo,
  dislikeVideo
} from "../controllers/videoController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Create video
router.post("/", protect, createVideo);

// Get all videos
router.get("/", getVideos);

// Get single video
router.get("/:id", getVideoById);

// Update video
router.put("/:id", protect, updateVideo);

// Delete video
router.delete("/:id", protect, deleteVideo);

// Like video
router.put("/:id/like", protect, likeVideo);

// Dislike video
router.put("/:id/dislike", protect, dislikeVideo);

export default router;