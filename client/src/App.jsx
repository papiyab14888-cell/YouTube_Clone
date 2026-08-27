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

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // EDIT FORM
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    videoUrl: "",
    thumbnailUrl: "",
    channelName: "",
    category: "",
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

      if (!response.ok) {
        throw new Error("Failed to fetch videos");
      }

      const data = await response.json();

      setVideos(data);
      setError("");
    } catch (err) {
      setError(
        "Could not load videos. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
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

      const updatedVideo = await response.json();

      if (!response.ok) {
        throw new Error("Failed to open video");
      }

      setSelectedVideo(updatedVideo);

      setVideos((prevVideos) =>
        prevVideos.map((item) =>
          item._id === video._id ? updatedVideo : item
        )
      );
    } catch (error) {
      console.error("Failed to open video:", error);

      setSelectedVideo(video);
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
          video._id === selectedVideo._id
            ? updated
            : video
        )
      );
    } catch (error) {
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
          video._id === selectedVideo._id
            ? updated
            : video
        )
      );
    } catch (error) {
      alert("Could not connect to backend");
    }
  };

  // ==========================================
  // OPEN EDIT FORM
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
  // HANDLE EDIT INPUT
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
          video._id === updatedVideo._id
            ? updatedVideo
            : video
        )
      );

      setShowEditVideo(false);
    } catch (error) {
      alert("Could not connect to backend");
    }
  };

  // ==========================================
  // SEARCH + CATEGORY
  // ==========================================

  const filteredVideos = videos.filter((video) => {
    const matchesSearch = video.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" ||
      video.category === category;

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
        onShowRegister={() =>
          setShowRegister(true)
        }
      />
    );
  }

  // ==========================================
  // MY CHANNEL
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
  // CREATE VIDEO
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

          <p>
            Update your video information
          </p>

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

            <button type="submit">
              💾 Update Video
            </button>

            <button
              type="button"
              onClick={() =>
                setShowEditVideo(false)
              }
              style={{
                background: "#777",
              }}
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
              onChange={(e) =>
                setSearch(e.target.value)
              }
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
            onClick={() =>
              setSelectedVideo(null)
            }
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
                Your browser does not support
                video playback.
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
              👎 Dislike (
              {selectedVideo.dislikes || 0})
            </button>

            <button
              onClick={() => {
                navigator.clipboard.writeText(
                  window.location.href
                );

                alert(
                  "🔗 Video link copied!"
                );
              }}
            >
              🔗 Share
            </button>

            <button
              onClick={() =>
                alert(
                  "💾 Video saved successfully!"
                )
              }
            >
              💾 Save
            </button>

            {/* EDIT BUTTON */}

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

          <div className="description-box">

            <h3>📝 Description</h3>

            <p>
              {selectedVideo.description ||
                "No description available for this video."}
            </p>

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
            onChange={(e) =>
              setSearch(e.target.value)
            }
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
            onClick={() =>
              setShowChannel(true)
            }
          >
            📺 My Channel
          </button>

          <button
            onClick={() =>
              setShowCreateVideo(true)
            }
          >
            🎬 Create Video
          </button>

          <button>
            🕒 History
          </button>

        </aside>

        {/* CONTENT */}

        <section className="content">

          <h1>
            Recommended Videos
          </h1>

          {/* CATEGORIES */}

          <div className="categories">

            {categories.map((item) => (

              <button
                key={item}
                className={
                  category === item
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setCategory(item)
                }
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

          {!loading &&
            !error && (

              <div className="video-grid">

                {filteredVideos.length > 0 ? (

                  filteredVideos.map(
                    (video) => (

                      <article
                        className="video-card"
                        key={video._id}
                        onClick={() =>
                          openVideo(video)
                        }
                      >

                        <img
                          src={
                            video.thumbnailUrl
                          }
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
                              📺{" "}
                              {video.channelName}
                            </p>

                            <p className="details">
                              👁{" "}
                              {video.views ||
                                0}{" "}
                              views •{" "}
                              {video.category}
                            </p>

                          </div>

                        </div>

                      </article>

                    )
                  )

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