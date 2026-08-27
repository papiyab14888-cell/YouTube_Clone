import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Video title is required"],
      trim: true
    },

    description: {
      type: String,
      required: [true, "Video description is required"],
      trim: true
    },

    videoUrl: {
      type: String,
      required: [true, "Video URL is required"]
    },

    thumbnailUrl: {
      type: String,
      required: [true, "Thumbnail URL is required"]
    },

    channelName: {
      type: String,
      required: [true, "Channel name is required"]
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true
    },

    views: {
      type: Number,
      default: 0
    },

    likes: {
      type: Number,
      default: 0
    },

    dislikes: {
      type: Number,
      default: 0
    },

    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Video = mongoose.model("Video", videoSchema);

export default Video;