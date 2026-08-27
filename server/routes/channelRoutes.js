import express from "express";

import {
  createChannel,
  getMyChannel,
  updateChannel
} from "../controllers/channelController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createChannel);

router.get("/me", protect, getMyChannel);

router.put("/me", protect, updateChannel);

export default router;