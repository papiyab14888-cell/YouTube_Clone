import Video from "../models/Video.js";

// CREATE VIDEO
export const createVideo = async (req, res) => {
  try {
    const {
      title,
      description,
      videoUrl,
      thumbnailUrl,
      channelName,
      category
    } = req.body;

    if (
      !title ||
      !description ||
      !videoUrl ||
      !thumbnailUrl ||
      !channelName ||
      !category
    ) {
      return res.status(400).json({
        message: "All video fields are required"
      });
    }

    const video = await Video.create({
      title,
      description,
      videoUrl,
      thumbnailUrl,
      channelName,
      category,
      uploader: req.user.userId
    });

    res.status(201).json({
      message: "Video created successfully",
      video
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create video",
      error: error.message
    });
  }
};

// GET ALL VIDEOS
export const getVideos = async (req, res) => {
  try {
    const videos = await Video.find()
      .populate("uploader", "username email")
      .sort({ createdAt: -1 });

    res.status(200).json(videos);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch videos",
      error: error.message
    });
  }
};

// GET SINGLE VIDEO + INCREASE VIEWS
export const getVideoById = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate("uploader", "username email");

    if (!video) {
      return res.status(404).json({
        message: "Video not found"
      });
    }

    video.views += 1;
    await video.save();

    res.status(200).json(video);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch video",
      error: error.message
    });
  }
};
// UPDATE VIDEO
export const updateVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        message: "Video not found"
      });
    }

    if (video.uploader.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "You can only update your own videos"
      });
    }

    const updatedVideo = await Video.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: "Video updated successfully",
      video: updatedVideo
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update video",
      error: error.message
    });
  }
};

// DELETE VIDEO
export const deleteVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        message: "Video not found"
      });
    }

    if (video.uploader.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "You can only delete your own videos"
      });
    }

    await Video.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Video deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete video",
      error: error.message
    });
  }
};
// LIKE VIDEO
export const likeVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        message: "Video not found"
      });
    }

    video.likes += 1;

    await video.save();

    res.status(200).json({
      message: "Video liked successfully",
      likes: video.likes,
      dislikes: video.dislikes
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to like video",
      error: error.message
    });
  }
};

// DISLIKE VIDEO
export const dislikeVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({
        message: "Video not found"
      });
    }

    video.dislikes += 1;

    await video.save();

    res.status(200).json({
      message: "Video disliked successfully",
      likes: video.likes,
      dislikes: video.dislikes
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to dislike video",
      error: error.message
    });
  }
};