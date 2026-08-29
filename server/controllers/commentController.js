import Comment from "../models/Comment.js";

// CREATE COMMENT
export const createComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { videoId } = req.params;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty"
      });
    }

    const comment = await Comment.create({
      text: text.trim(),
      video: videoId,
      user: req.user.userId
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate("user", "username email");

    res.status(201).json({
      message: "Comment added successfully",
      comment: populatedComment
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add comment",
      error: error.message
    });
  }
};

// GET COMMENTS FOR VIDEO
export const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({
      video: req.params.videoId
    })
      .populate("user", "username email")
      .sort({ createdAt: -1 });

    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch comments",
      error: error.message
    });
  }
};

// UPDATE COMMENT
export const updateComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty"
      });
    }

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found"
      });
    }

    if (comment.user.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "You can only edit your own comments"
      });
    }

    comment.text = text.trim();

    await comment.save();

    const updatedComment = await Comment.findById(comment._id)
      .populate("user", "username email");

    res.status(200).json({
      message: "Comment updated successfully",
      comment: updatedComment
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update comment",
      error: error.message
    });
  }
};

// DELETE COMMENT
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found"
      });
    }

    if (comment.user.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "You can only delete your own comments"
      });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Comment deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete comment",
      error: error.message
    });
  }
};