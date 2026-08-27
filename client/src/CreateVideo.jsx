import { useState } from "react";

const API_URL = "http://localhost:5000";

function CreateVideo({ token, onVideoCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [channelName, setChannelName] = useState("");
  const [category, setCategory] = useState("Technology");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(`${API_URL}/api/videos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          videoUrl,
          thumbnailUrl,
          channelName,
          category,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create video");
      }

      setMessage("🎉 Video created successfully!");

      setTitle("");
      setDescription("");
      setVideoUrl("");
      setThumbnailUrl("");
      setChannelName("");
      setCategory("Technology");

      if (onVideoCreated) {
        onVideoCreated();
      }

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="channel-page">

      <div className="channel-card">

        <h1>🎬 Create Video</h1>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            placeholder="Video title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea
            placeholder="Video description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <input
            type="url"
            placeholder="Video URL"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            required
          />

          <input
            type="url"
            placeholder="Thumbnail URL"
            value={thumbnailUrl}
            onChange={(e) => setThumbnailUrl(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Channel name"
            value={channelName}
            onChange={(e) => setChannelName(e.target.value)}
            required
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Technology</option>
            <option>Education</option>
            <option>Music</option>
            <option>Gaming</option>
            <option>Sports</option>
            <option>News</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Video"}
          </button>

        </form>

        {message && (
          <p className="login-message">
            {message}
          </p>
        )}

      </div>

    </div>
  );
}

export default CreateVideo;