import express from "express";

import {
  createComment,
  getComments,
  updateComment,
  deleteComment
} from "../controllers/commentController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Add comment
router.post("/:videoId", protect, createComment);

// Get comments
router.get("/:videoId", getComments);

// Update comment
router.put("/:id", protect, updateComment);

// Delete comment
router.delete("/:id", protect, deleteComment);

export default router;