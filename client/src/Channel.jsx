import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

function Channel({ token, onBack }) {
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [videoLoading, setVideoLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [editingVideo, setEditingVideo] = useState(null);

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    videoUrl: "",
    thumbnailUrl: "",
    channelName: "",
    category: "Technology",
  });

  // ==========================================
  // GET MY CHANNEL
  // ==========================================

  useEffect(() => {
    fetchMyChannel();
    fetchMyVideos();
  }, []);

  const fetchMyChannel = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/channels/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load channel"
        );
      }

      setChannel(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // GET ALL MY VIDEOS
  // ==========================================

  const fetchMyVideos = async () => {
    try {
      setVideoLoading(true);

      const response = await fetch(
        `${API_URL}/api/videos`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load videos"
        );
      }

      // Decode logged-in user ID from JWT
      const payload = JSON.parse(
        atob(token.split(".")[1])
      );

      const myUserId = payload.userId;

      // Only show videos belonging to this user
      const myVideos = data.filter(
        (video) => {
          const uploaderId =
            typeof video.uploader === "object"
              ? video.uploader?._id
              : video.uploader;

          return (
            uploaderId &&
            uploaderId.toString() ===
              myUserId.toString()
          );
        }
      );

      setVideos(myVideos);
    } catch (error) {
      console.error("Failed to load videos:", error);
    } finally {
      setVideoLoading(false);
    }
  };

  // ==========================================
  // DELETE VIDEO
  // ==========================================

  const handleDeleteVideo = async (videoId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this video?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/videos/${videoId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message ||
            "Failed to delete video"
        );
        return;
      }

      alert("🗑️ Video deleted successfully!");

      setVideos((prevVideos) =>
        prevVideos.filter(
          (video) =>
            video._id !== videoId
        )
      );

      fetchMyChannel();
    } catch (error) {
      console.error(error);
      alert(
        "Could not connect to backend"
      );
    }
  };

  // ==========================================
  // OPEN EDIT
  // ==========================================

  const handleEditVideo = (video) => {
    setEditingVideo(video);

    setEditForm({
      title: video.title || "",
      description:
        video.description || "",
      videoUrl:
        video.videoUrl || "",
      thumbnailUrl:
        video.thumbnailUrl || "",
      channelName:
        video.channelName || "",
      category:
        video.category || "Technology",
    });
  };

  // ==========================================
  // EDIT INPUT
  // ==========================================

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]:
        e.target.value,
    });
  };

  // ==========================================
  // UPDATE VIDEO
  // ==========================================

  const handleUpdateVideo = async (e) => {
    e.preventDefault();

    if (!editingVideo) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/videos/${editingVideo._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(editForm),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        alert(
          data.message ||
            "Failed to update video"
        );
        return;
      }

      alert(
        "✅ Video updated successfully!"
      );

      setVideos((prevVideos) =>
        prevVideos.map((video) =>
          video._id ===
          editingVideo._id
            ? data.video
            : video
        )
      );

      setEditingVideo(null);

    } catch (error) {
      console.error(error);
      alert(
        "Could not connect to backend"
      );
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="channel-page">
        <div className="channel-card">
          <h2>
            📺 Loading channel...
          </h2>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="channel-page">

      <div
        className="channel-card"
        style={{
          maxWidth: "1100px",
          width: "92%",
        }}
      >

        <h1>
          📺 My Channel
        </h1>

        <button
          onClick={onBack}
        >
          ← Back to Home
        </button>

        {message && (
          <p className="error">
            {message}
          </p>
        )}

        {/* CHANNEL INFORMATION */}

        {channel && (
          <div
            style={{
              marginTop: "20px",
              marginBottom: "30px",
            }}
          >

            <h2>
              {channel.channelName}
            </h2>

            <p>
              {channel.description}
            </p>

            <p>
              👥 Subscribers:{" "}
              {channel.subscribers || 0}
            </p>

            <p>
              🎬 Videos:{" "}
              {videos.length}
            </p>

          </div>
        )}

        {/* EDIT FORM */}

        {editingVideo && (
          <div
            style={{
              background: "#ffffff",
              padding: "25px",
              borderRadius: "15px",
              marginBottom: "30px",
              boxShadow:
                "0 8px 25px rgba(0,0,0,0.12)",
            }}
          >

            <h2>
              ✏️ Edit Video
            </h2>

            <form
              onSubmit={
                handleUpdateVideo
              }
            >

              <input
                type="text"
                name="title"
                placeholder="Video title"
                value={editForm.title}
                onChange={
                  handleEditChange
                }
                required
              />

              <textarea
                name="description"
                placeholder="Video description"
                value={
                  editForm.description
                }
                onChange={
                  handleEditChange
                }
                required
                rows="4"
                style={{
                  width: "100%",
                  padding: "12px",
                  marginBottom: "12px",
                  borderRadius: "8px",
                  border:
                    "1px solid #ccc",
                  boxSizing:
                    "border-box",
                }}
              />

              <input
                type="url"
                name="videoUrl"
                placeholder="Video URL"
                value={
                  editForm.videoUrl
                }
                onChange={
                  handleEditChange
                }
                required
              />

              <input
                type="url"
                name="thumbnailUrl"
                placeholder="Thumbnail URL"
                value={
                  editForm.thumbnailUrl
                }
                onChange={
                  handleEditChange
                }
                required
              />

              <input
                type="text"
                name="channelName"
                placeholder="Channel name"
                value={
                  editForm.channelName
                }
                onChange={
                  handleEditChange
                }
                required
              />

              <select
                name="category"
                value={
                  editForm.category
                }
                onChange={
                  handleEditChange
                }
                required
                style={{
                  width: "100%",
                  padding: "12px",
                  marginBottom: "12px",
                  borderRadius: "8px",
                  border:
                    "1px solid #ccc",
                }}
              >
                <option value="Technology">
                  Technology
                </option>

                <option value="Education">
                  Education
                </option>

                <option value="Music">
                  Music
                </option>

                <option value="Gaming">
                  Gaming
                </option>

                <option value="Sports">
                  Sports
                </option>

                <option value="News">
                  News
                </option>
              </select>

              <button
                type="submit"
              >
                💾 Update Video
              </button>

              <button
                type="button"
                onClick={() =>
                  setEditingVideo(null)
                }
                style={{
                  background:
                    "#777",
                  marginLeft:
                    "10px",
                }}
              >
                Cancel
              </button>

            </form>

          </div>
        )}

        {/* MY VIDEOS */}

        <div
          style={{
            marginTop: "20px",
          }}
        >

          <h2>
            🎬 My Videos
          </h2>

          {videoLoading ? (
            <p>
              Loading videos...
            </p>
          ) : videos.length === 0 ? (
            <p>
              No videos uploaded yet.
            </p>
          ) : (

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "20px",
                marginTop: "20px",
              }}
            >

              {videos.map(
                (video) => (

                  <div
                    key={video._id}
                    style={{
                      background:
                        "#fff",
                      borderRadius:
                        "14px",
                      padding:
                        "12px",
                      boxShadow:
                        "0 5px 18px rgba(0,0,0,0.1)",
                    }}
                  >

                    <img
                      src={
                        video.thumbnailUrl
                      }
                      alt={
                        video.title
                      }
                      style={{
                        width:
                          "100%",
                        height:
                          "150px",
                        objectFit:
                          "cover",
                        borderRadius:
                          "10px",
                      }}
                    />

                    <h3>
                      {video.title}
                    </h3>

                    <p>
                      👁{" "}
                      {video.views || 0}{" "}
                      views
                    </p>

                    <p>
                      🏷️{" "}
                      {video.category}
                    </p>

                    <div
                      style={{
                        display:
                          "flex",
                        gap: "8px",
                        flexWrap:
                          "wrap",
                      }}
                    >

                      <button
                        onClick={() =>
                          handleEditVideo(
                            video
                          )
                        }
                        style={{
                          background:
                            "linear-gradient(135deg, #667eea, #764ba2)",
                          color:
                            "white",
                        }}
                      >
                        ✏️ Edit
                      </button>

                      <button
                        onClick={() =>
                          handleDeleteVideo(
                            video._id
                          )
                        }
                        style={{
                          background:
                            "#e53935",
                          color:
                            "white",
                        }}
                      >
                        🗑️ Delete
                      </button>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default Channel;