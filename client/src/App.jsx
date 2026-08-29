import { useEffect, useState } from "react";
import Login from "./Login";
import Register from "./Register";
import Channel from "./Channel";
import CreateVideo from "./CreateVideo";
import "./App.css";

const API_URL = "http://localhost:5000";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  const [showRegister, setShowRegister] = useState(false);
  const [showChannel, setShowChannel] = useState(false);
  const [showCreateVideo, setShowCreateVideo] = useState(false);
  const [showEditVideo, setShowEditVideo] = useState(false);

  const [videos, setVideos] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [selectedVideo, setSelectedVideo] = useState(null);

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    videoUrl: "",
    thumbnailUrl: "",
    channelName: "",
    category: "Technology",
  });

  const categories = [
    "All",
    "Technology",
    "Education",
    "Music",
    "Gaming",
    "Sports",
    "News",
  ];

  // ==========================================
  // GET ALL VIDEOS
  // ==========================================

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/videos`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch videos");
      }

      setVideos(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError(
        "Could not load videos. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // GET COMMENTS
  // ==========================================

  const fetchComments = async (videoId) => {
    try {
      setCommentLoading(true);

      const response = await fetch(
        `${API_URL}/api/comments/${videoId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch comments");
      }

      setComments(data);
    } catch (error) {
      console.error("Failed to fetch comments:", error);
      setComments([]);
    } finally {
      setCommentLoading(false);
    }
  };

  // ==========================================
  // OPEN VIDEO
  // ==========================================

  const openVideo = async (video) => {
    try {
      const response = await fetch(
        `${API_URL}/api/videos/${video._id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to open video");
      }

      setSelectedVideo(data);
      await fetchComments(video._id);

      setVideos((prevVideos) =>
        prevVideos.map((item) =>
          item._id === video._id ? data : item
        )
      );
    } catch (error) {
      console.error("Failed to open video:", error);
      setSelectedVideo(video);
      await fetchComments(video._id);
    }
  };

  // ==========================================
  // ADD COMMENT
  // ==========================================

  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim() || !selectedVideo) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/comments/${selectedVideo._id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            text: commentText.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to add comment");
        return;
      }

      setComments((prev) => [data.comment, ...prev]);
      setCommentText("");
    } catch (error) {
      console.error(error);
      alert("Could not connect to backend");
    }
  };

  // ==========================================
  // UPDATE COMMENT
  // ==========================================

  const handleUpdateComment = async (commentId) => {
    if (!editingCommentText.trim()) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/comments/${commentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            text: editingCommentText.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to update comment");
        return;
      }

      setComments((prev) =>
        prev.map((comment) =>
          comment._id === commentId ? data.comment : comment
        )
      );

      setEditingCommentId(null);
      setEditingCommentText("");
    } catch (error) {
      console.error(error);
      alert("Could not connect to backend");
    }
  };

  // ==========================================
  // DELETE COMMENT
  // ==========================================

  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/comments/${commentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete comment");
        return;
      }

      setComments((prev) =>
        prev.filter((comment) => comment._id !== commentId)
      );
    } catch (error) {
      console.error(error);
      alert("Could not connect to backend");
    }
  };

  // ==========================================
  // LIKE VIDEO
  // ==========================================

  const handleLike = async () => {
    if (!selectedVideo) return;

    try {
      const response = await fetch(
        `${API_URL}/api/videos/${selectedVideo._id}/like`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to like video");
        return;
      }

      const updated = {
        ...selectedVideo,
        likes: data.likes,
        dislikes: data.dislikes,
      };

      setSelectedVideo(updated);

      setVideos((prevVideos) =>
        prevVideos.map((video) =>
          video._id === selectedVideo._id ? updated : video
        )
      );
    } catch (error) {
      console.error(error);
      alert("Could not connect to backend");
    }
  };

  // ==========================================
  // DISLIKE VIDEO
  // ==========================================

  const handleDislike = async () => {
    if (!selectedVideo) return;

    try {
      const response = await fetch(
        `${API_URL}/api/videos/${selectedVideo._id}/dislike`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to dislike video");
        return;
      }

      const updated = {
        ...selectedVideo,
        likes: data.likes,
        dislikes: data.dislikes,
      };

      setSelectedVideo(updated);

      setVideos((prevVideos) =>
        prevVideos.map((video) =>
          video._id === selectedVideo._id ? updated : video
        )
      );
    } catch (error) {
      console.error(error);
      alert("Could not connect to backend");
    }
  };

  // ==========================================
  // OPEN EDIT VIDEO
  // ==========================================

  const openEditVideo = () => {
    if (!selectedVideo) return;

    setEditForm({
      title: selectedVideo.title || "",
      description: selectedVideo.description || "",
      videoUrl: selectedVideo.videoUrl || "",
      thumbnailUrl: selectedVideo.thumbnailUrl || "",
      channelName: selectedVideo.channelName || "",
      category: selectedVideo.category || "Technology",
    });

    setShowEditVideo(true);
  };

  // ==========================================
  // EDIT INPUT
  // ==========================================

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================================
  // UPDATE VIDEO
  // ==========================================

  const handleUpdateVideo = async (e) => {
    e.preventDefault();

    if (!selectedVideo) return;

    try {
      const response = await fetch(
        `${API_URL}/api/videos/${selectedVideo._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(editForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to update video");
        return;
      }

      alert("✅ Video updated successfully!");

      const updatedVideo = data.video;

      setSelectedVideo(updatedVideo);

      setVideos((prevVideos) =>
        prevVideos.map((video) =>
          video._id === updatedVideo._id ? updatedVideo : video
        )
      );

      setShowEditVideo(false);
    } catch (error) {
      console.error(error);
      alert("Could not connect to backend");
    }
  };

  // ==========================================
  // SEARCH + CATEGORY
  // ==========================================

  const filteredVideos = videos.filter((video) => {
    const title = video.title || "";

    const matchesSearch = title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || video.category === category;

    return matchesSearch && matchesCategory;
  });

  // ==========================================
  // LOGIN / REGISTER
  // ==========================================

  if (!token) {
    if (showRegister) {
      return (
        <Register
          onRegister={() => setShowRegister(false)}
        />
      );
    }

    return (
      <Login
        onLogin={(newToken) => {
          localStorage.setItem("token", newToken);
          setToken(newToken);
        }}
        onShowRegister={() => setShowRegister(true)}
      />
    );
  }

  // ==========================================
  // CHANNEL PAGE
  // ==========================================

  if (showChannel) {
    return (
      <Channel
        token={token}
        onBack={() => setShowChannel(false)}
      />
    );
  }

  // ==========================================
  // CREATE VIDEO PAGE
  // ==========================================

  if (showCreateVideo) {
    return (
      <CreateVideo
        token={token}
        onVideoCreated={() => {
          fetchVideos();
          setShowCreateVideo(false);
        }}
      />
    );
  }

  // ==========================================
  // EDIT VIDEO PAGE
  // ==========================================

  if (showEditVideo) {
    return (
      <div className="login-page">
        <div
          className="login-card"
          style={{ maxWidth: "650px" }}
        >
          <h1>✏️ Edit Video</h1>

          <p>Update your video information</p>

          <form onSubmit={handleUpdateVideo}>
            <input
              type="text"
              name="title"
              placeholder="Video title"
              value={editForm.title}
              onChange={handleEditChange}
              required
            />

            <textarea
              name="description"
              placeholder="Video description"
              value={editForm.description}
              onChange={handleEditChange}
              required
              rows="4"
              style={{
                padding: "13px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                fontSize: "15px",
                resize: "vertical",
              }}
            />

            <input
              type="url"
              name="videoUrl"
              placeholder="Video URL"
              value={editForm.videoUrl}
              onChange={handleEditChange}
              required
            />

            <input
              type="url"
              name="thumbnailUrl"
              placeholder="Thumbnail URL"
              value={editForm.thumbnailUrl}
              onChange={handleEditChange}
              required
            />

            <input
              type="text"
              name="channelName"
              placeholder="Channel name"
              value={editForm.channelName}
              onChange={handleEditChange}
              required
            />

            <select
              name="category"
              value={editForm.category}
              onChange={handleEditChange}
              required
              style={{
                padding: "13px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                fontSize: "15px",
              }}
            >
              <option value="Technology">Technology</option>
              <option value="Education">Education</option>
              <option value="Music">Music</option>
              <option value="Gaming">Gaming</option>
              <option value="Sports">Sports</option>
              <option value="News">News</option>
            </select>

            <button type="submit">
              💾 Update Video
            </button>

            <button
              type="button"
              onClick={() => setShowEditVideo(false)}
              style={{ background: "#777" }}
            >
              ← Cancel
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================
  // WATCH VIDEO PAGE
  // ==========================================

  if (selectedVideo) {
    return (
      <div className="app">

        <header className="header">
          <div className="logo">
            ☰ <span>▶ PapiyaTube</span>
          </div>

          <div className="search-box">
            <input
              type="text"
              placeholder="Search videos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button>🔍</button>
          </div>

          <div className="user-area">
            👤
          </div>
        </header>

        <main className="watch-page">

          <button
            className="back-button"
            onClick={() => {
              setSelectedVideo(null);
              setComments([]);
            }}
          >
            ← Back to videos
          </button>

          <div className="player-container">

            {selectedVideo.videoUrl ? (
              <video
                className="video-player"
                controls
                src={selectedVideo.videoUrl}
              >
                Your browser does not support video playback.
              </video>
            ) : (
              <div className="video-placeholder">
                <img
                  src={selectedVideo.thumbnailUrl}
                  alt={selectedVideo.title}
                />

                <p>
                  Video URL is not available yet.
                </p>
              </div>
            )}

          </div>

          <h1 className="watch-title">
            {selectedVideo.title}
          </h1>

          <p className="watch-channel">
            📺 {selectedVideo.channelName}
          </p>

          <p className="watch-details">
            👁 {selectedVideo.views || 0} views •{" "}
            {selectedVideo.category}
          </p>

          {/* ACTION BUTTONS */}

          <div className="watch-actions">

            <button onClick={handleLike}>
              👍 Like ({selectedVideo.likes || 0})
            </button>

            <button onClick={handleDislike}>
              👎 Dislike ({selectedVideo.dislikes || 0})
            </button>

            <button
              onClick={() => {
                navigator.clipboard
                  .writeText(window.location.href)
                  .then(() => alert("🔗 Video link copied!"))
                  .catch(() => alert("Could not copy link"));
              }}
            >
              🔗 Share
            </button>

            <button
              onClick={() =>
                alert("💾 Video saved successfully!")
              }
            >
              💾 Save
            </button>

            <button
              onClick={openEditVideo}
              style={{
                background:
                  "linear-gradient(135deg, #667eea, #764ba2)",
                color: "white",
                fontWeight: "bold",
              }}
            >
              ✏️ Edit Video
            </button>

          </div>

          {/* DESCRIPTION */}

          <div className="description-box">

            <h3>📝 Description</h3>

            <p>
              {selectedVideo.description ||
                "No description available for this video."}
            </p>

          </div>

          {/* ==========================================
              COMMENTS SECTION
          ========================================== */}

          <div className="comments-section">

            <h2>💬 Comments</h2>

            <form
              onSubmit={handleAddComment}
              className="comment-form"
            >

              <input
                type="text"
                placeholder="Add a comment..."
                value={commentText}
                onChange={(e) =>
                  setCommentText(e.target.value)
                }
                required
              />

              <button type="submit">
                💬 Comment
              </button>

            </form>

            {commentLoading && (
              <p>Loading comments...</p>
            )}

            {!commentLoading &&
              comments.length === 0 && (
                <p className="no-comments">
                  No comments yet. Be the first to comment! 😊
                </p>
              )}

            {!commentLoading &&
              comments.map((comment) => (

                <div
                  className="comment-card"
                  key={comment._id}
                >

                  <div className="comment-header">

                    <strong>
                      👤{" "}
                      {comment.user?.username ||
                        comment.user?.email ||
                        "User"}
                    </strong>

                  </div>

                  {editingCommentId !== comment._id ? (

                    <>
                      <p className="comment-text">
                        {comment.text}
                      </p>

                      <div className="comment-actions">

                        <button
                          type="button"
                          onClick={() => {
                            setEditingCommentId(
                              comment._id
                            );

                            setEditingCommentText(
                              comment.text
                            );
                          }}
                        >
                          ✏️ Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteComment(
                              comment._id
                            )
                          }
                        >
                          🗑️ Delete
                        </button>

                      </div>
                    </>

                  ) : (

                    <div className="edit-comment">

                      <input
                        type="text"
                        value={editingCommentText}
                        onChange={(e) =>
                          setEditingCommentText(
                            e.target.value
                          )
                        }
                      />

                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateComment(
                            comment._id
                          )
                        }
                      >
                        💾 Save
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingCommentId(null);
                          setEditingCommentText("");
                        }}
                      >
                        Cancel
                      </button>

                    </div>

                  )}

                </div>

              ))}

          </div>

        </main>

      </div>
    );
  }

  // ==========================================
  // HOME PAGE
  // ==========================================

  return (
    <div className="app">

      <header className="header">

        <div className="logo">
          ☰ <span>▶ PapiyaTube</span>
        </div>

        <div className="search-box">

          <input
            type="text"
            placeholder="Search videos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button>🔍</button>

        </div>

        <div className="user-area">

          <button
            onClick={() => {
              localStorage.removeItem("token");
              setToken(null);
            }}
          >
            🚪 Logout
          </button>

        </div>

      </header>

      <main className="main">

        {/* SIDEBAR */}

        <aside className="sidebar">

          <button
            onClick={() => {
              setShowChannel(false);
              setShowCreateVideo(false);
              setSelectedVideo(null);
            }}
          >
            🏠 Home
          </button>

          <button>
            🔥 Trending
          </button>

          <button>
            📺 Subscriptions
          </button>

          <button
            onClick={() => setShowChannel(true)}
          >
            📺 My Channel
          </button>

          <button
            onClick={() => setShowCreateVideo(true)}
          >
            🎬 Create Video
          </button>

          <button>
            🕒 History
          </button>

        </aside>

        {/* CONTENT */}

        <section className="content">

          <h1>Recommended Videos</h1>

          {/* CATEGORIES */}

          <div className="categories">

            {categories.map((item) => (

              <button
                key={item}
                className={
                  category === item ? "active" : ""
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>

            ))}

          </div>

          {/* LOADING */}

          {loading && (
            <p className="message">
              Loading videos...
            </p>
          )}

          {/* ERROR */}

          {error && (
            <p className="message error">
              {error}
            </p>
          )}

          {/* VIDEO GRID */}

          {!loading && !error && (

            <div className="video-grid">

              {filteredVideos.length > 0 ? (

                filteredVideos.map((video) => (

                  <article
                    className="video-card"
                    key={video._id}
                    onClick={() => openVideo(video)}
                  >

                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="thumbnail"
                    />

                    <div className="video-info">

                      <div className="channel-avatar">
                        {video.channelName
                          ?.charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>

                        <h2>
                          {video.title}
                        </h2>

                        <p className="channel">
                          📺 {video.channelName}
                        </p>

                        <p className="details">
                          👁 {video.views || 0} views •{" "}
                          {video.category}
                        </p>

                      </div>

                    </div>

                  </article>

                ))

              ) : (

                <p className="message">
                  No videos found.
                </p>

              )}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default App;