import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

function Channel({ token, onBack }) {
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchMyChannel();
  }, []);

  const fetchMyChannel = async () => {
    try {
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

  if (loading) {
    return <h2>Loading channel...</h2>;
  }

  return (
    <div className="channel-page">

      <div className="channel-card">

        <h1>📺 My Channel</h1>

        <button onClick={onBack}>
          ← Back to Home
        </button>

        {message && (
          <p className="error">
            {message}
          </p>
        )}

        {channel && (
          <>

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
              {channel.videoCount || 0}
            </p>

          </>
        )}

      </div>

    </div>
  );
}

export default Channel;