import Channel from "../models/Channel.js";
import Video from "../models/Video.js";

// CREATE CHANNEL
export const createChannel = async (req, res) => {
  try {
    console.log("Logged in user:", req.user);

    const { channelName, description, channelBanner } = req.body;

    if (!channelName || !description) {
      return res.status(400).json({
        message: "Channel name and description are required"
      });
    }

    const existingChannel = await Channel.findOne({
      owner: req.user.userId
    });

    if (existingChannel) {
      return res.status(400).json({
        message: "You already have a channel"
      });
    }

    const channel = await Channel.create({
      channelName,
      description,
      channelBanner,
      owner: req.user.userId
    });

    res.status(201).json({
      message: "Channel created successfully",
      channel
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// GET MY CHANNEL
export const getMyChannel = async (req, res) => {
  try {
    const channel = await Channel.findOne({
      owner: req.user.userId
    });

    if (!channel) {
      return res.status(404).json({
        message: "Channel not found"
      });
    }

    const videoCount = await Video.countDocuments({
      uploader: req.user.userId
    });

    res.status(200).json({
      ...channel.toObject(),
      videoCount
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch channel",
      error: error.message
    });
  }
};
// UPDATE MY CHANNEL
export const updateChannel = async (req, res) => {
  try {
    const { channelName, description, channelBanner } = req.body;

    const channel = await Channel.findOne({
      owner: req.user.userId
    });

    if (!channel) {
      return res.status(404).json({
        message: "Channel not found"
      });
    }

    if (channelName) channel.channelName = channelName;
    if (description) channel.description = description;
    if (channelBanner) channel.channelBanner = channelBanner;

    await channel.save();

    res.status(200).json({
      message: "Channel updated successfully",
      channel
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};