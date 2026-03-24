import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { Box, Typography, CircularProgress, IconButton } from "@mui/material";
import {
  PlayArrow,
  Pause,
  SkipNext,
  SkipPrevious,
  Settings,
} from "@mui/icons-material";
import io from "socket.io-client";
import { screensAPI, playlistsAPI } from "../services/api";

const Player = () => {
  const [currentPlaylist, setCurrentPlaylist] = useState(null);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showControls, setShowControls] = useState(false);
  const [controlsTimeout, setControlsTimeout] = useState(null);
  const videoRef = useRef(null);
  const imageRef = useRef(null);
  const timeoutRef = useRef(null);
  const socketRef = useRef(null);
  const { screenId } = useParams();

  useEffect(() => {
    initializePlayer();
    setupSocket();

    return () => {
      // Cleanup
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (controlsTimeout) {
        clearTimeout(controlsTimeout);
      }
    };
  }, [screenId]);

  const setupSocket = () => {
    socketRef.current = io("http://localhost:5000", {
      transports: ["websocket", "polling"],
    });

    socketRef.current.on("connect", () => {
      console.log("✅ Socket connected:", socketRef.current.id);
      setSocketConnected(true);
      socketRef.current.emit("join-screen", screenId);
    });

    socketRef.current.on("disconnect", () => {
      console.log("❌ Socket disconnected");
      setSocketConnected(false);
    });

    socketRef.current.on("playlist-updated", (playlist) => {
      console.log("🔄 Received playlist update via socket:", playlist);
      setCurrentPlaylist(playlist);
      setCurrentItemIndex(0); // Restart from beginning

      // Show notification (optional)
      showNotification("Playlist updated!");
    });

    socketRef.current.on("connect_error", (error) => {
      console.error("❌ Socket connection error:", error);
      setSocketConnected(false);
    });

    socketRef.current.on("reconnect", (attemptNumber) => {
      console.log("🔁 Socket reconnected after", attemptNumber, "attempts");
      setSocketConnected(true);
      socketRef.current.emit("join-screen", screenId);
    });
  };

  const showNotification = (message) => {
    // Create a temporary notification
    const notification = document.createElement("div");
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: rgba(0, 150, 0, 0.9);
      color: white;
      padding: 10px 20px;
      border-radius: 5px;
      z-index: 10000;
      font-family: Arial, sans-serif;
      font-size: 14px;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  };

  const initializePlayer = async () => {
    try {
      console.log("🎬 Initializing player for screen:", screenId);

      // Get all screens and find the current one
      const response = await screensAPI.getAll();
      const screen = response.data.find((s) => s.uniqueId === screenId);

      if (!screen) {
        setError("❌ Screen not found");
        return;
      }

      if (!screen.currentPlaylist) {
        setError("📝 No playlist assigned to this screen");
        return;
      }

      // Fetch the actual playlist with media items
      const playlistId = screen.currentPlaylist._id || screen.currentPlaylist;
      const playlistResponse = await playlistsAPI.getById(playlistId);
      console.log("📋 Playlist data:", playlistResponse.data);

      if (
        !playlistResponse.data.items ||
        playlistResponse.data.items.length === 0
      ) {
        setError("🖼️ No media items in playlist");
        return;
      }

      setCurrentPlaylist(playlistResponse.data);
    } catch (error) {
      console.error("💥 Error initializing player:", error);
      setError(
        "🚫 Error loading playlist: " +
          (error.response?.data?.message || error.message)
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentPlaylist && currentPlaylist.items.length > 0) {
      if (isPlaying) {
        playCurrentItem();
      } else {
        // Clear timeout if paused
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        // Pause video if currently playing video
        if (
          videoRef.current &&
          currentPlaylist.items[currentItemIndex]?.media?.fileType === "video"
        ) {
          videoRef.current.pause();
        }
      }
    }
  }, [currentItemIndex, currentPlaylist, isPlaying]);

  const playCurrentItem = () => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    const currentItem = currentPlaylist.items[currentItemIndex];
    if (!currentItem || !currentItem.media) {
      console.log("⏭️ No valid media item, moving to next...");
      if (isPlaying) {
        timeoutRef.current = setTimeout(playNextItem, 3000);
      }
      return;
    }

    const duration = (currentItem.duration || 10) * 1000; // Default to 10 seconds
    const media = currentItem.media;

    console.log(
      `🎵 Now playing: ${media.originalName} (${media.fileType}) for ${duration}ms`
    );

    // Play video if it's a video
    if (media.fileType === "video" && videoRef.current) {
      videoRef.current.play().catch((error) => {
        console.error("Error playing video:", error);
      });
    }

    if (isPlaying) {
      if (media.fileType === "image") {
        // For images, use the configured duration
        timeoutRef.current = setTimeout(playNextItem, duration);
      } else if (media.fileType === "video") {
        // For videos, we'll rely on the onEnded event
        // But set a fallback timeout in case the video doesn't fire ended event
        timeoutRef.current = setTimeout(playNextItem, duration + 5000); // Extra 5s buffer
      }
    }
  };

  const playNextItem = () => {
    if (!currentPlaylist || !currentPlaylist.items.length) {
      console.log("⏹️ No playlist items available");
      return;
    }

    const nextIndex = (currentItemIndex + 1) % currentPlaylist.items.length;
    console.log(
      `➡️ Moving to next item: ${nextIndex + 1}/${currentPlaylist.items.length}`
    );
    setCurrentItemIndex(nextIndex);
  };

  const playPreviousItem = () => {
    if (!currentPlaylist || !currentPlaylist.items.length) {
      console.log("⏹️ No playlist items available");
      return;
    }

    const prevIndex =
      currentItemIndex === 0
        ? currentPlaylist.items.length - 1
        : currentItemIndex - 1;

    console.log(
      `⬅️ Moving to previous item: ${prevIndex + 1}/${
        currentPlaylist.items.length
      }`
    );
    setCurrentItemIndex(prevIndex);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleVideoEnded = () => {
    console.log("🎬 Video ended, moving to next item");
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (isPlaying) {
      playNextItem();
    }
  };

  const handleVideoError = (media) => {
    console.error("❌ Error playing video:", media.path);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (isPlaying) {
      playNextItem();
    }
  };

  const handleImageError = (media) => {
    console.error("❌ Error loading image:", media.path);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (isPlaying) {
      playNextItem();
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);

    // Clear existing timeout
    if (controlsTimeout) {
      clearTimeout(controlsTimeout);
    }

    // Hide controls after 3 seconds of inactivity
    const timeout = setTimeout(() => {
      setShowControls(false);
    }, 3000);

    setControlsTimeout(timeout);
  };

  const renderControls = () => {
    if (!showControls) return null;

    return (
      <Box
        sx={{
          position: "absolute",
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "rgba(0, 0, 0, 0.7)",
          borderRadius: "25px",
          padding: "8px 16px",
          display: "flex",
          alignItems: "center",
          gap: 2,
          zIndex: 1000,
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
        }}
      >
        <IconButton
          onClick={playPreviousItem}
          sx={{
            color: "white",
            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.1)" },
          }}
          size="large"
        >
          <SkipPrevious />
        </IconButton>

        <IconButton
          onClick={togglePlayPause}
          sx={{
            color: "white",
            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.1)" },
          }}
          size="large"
        >
          {isPlaying ? <Pause /> : <PlayArrow />}
        </IconButton>

        <IconButton
          onClick={playNextItem}
          sx={{
            color: "white",
            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.1)" },
          }}
          size="large"
        >
          <SkipNext />
        </IconButton>
      </Box>
    );
  };

  const renderCurrentItem = () => {
    if (!currentPlaylist || !currentPlaylist.items.length) {
      return (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100%"
          flexDirection="column"
        >
          <Typography variant="h4" color="white" gutterBottom>
            📺 Digital Signage Player
          </Typography>
          <Typography variant="h6" color="white">
            No content to display
          </Typography>
        </Box>
      );
    }

    const currentItem = currentPlaylist.items[currentItemIndex];
    if (!currentItem || !currentItem.media) {
      return (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100%"
        >
          <Typography variant="h4" color="white">
            ⚠️ Invalid media item
          </Typography>
        </Box>
      );
    }

    const media = currentItem.media;
    const mediaUrl = `http://localhost:5000/${media.path}`;

    if (media.fileType === "image") {
      return (
        <img
          ref={imageRef}
          src={mediaUrl}
          alt={media.originalName}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
          onLoad={() => {
            console.log("✅ Image loaded:", media.originalName);
          }}
          onError={() => handleImageError(media)}
        />
      );
    } else if (media.fileType === "video") {
      return (
        <video
          ref={videoRef}
          src={mediaUrl}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
          autoPlay={isPlaying}
          muted
          playsInline
          onEnded={handleVideoEnded}
          onError={() => handleVideoError(media)}
          onLoadStart={() => {
            console.log("📹 Video loading:", media.originalName);
          }}
          onCanPlay={() => {
            console.log("✅ Video can play:", media.originalName);
          }}
        />
      );
    }

    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100%"
      >
        <Typography variant="h4" color="white">
          ❓ Unsupported media type: {media.fileType}
        </Typography>
      </Box>
    );
  };

  const renderDebugInfo = () => {
    if (!currentPlaylist) return null;

    const currentItem = currentPlaylist.items[currentItemIndex];
    const media = currentItem?.media;

    return (
      <Box
        sx={{
          position: "absolute",
          top: 10,
          left: 10,
          backgroundColor: "rgba(0,0,0,0.8)",
          color: "white",
          padding: 2,
          borderRadius: 2,
          fontSize: "14px",
          zIndex: 1000,
          fontFamily: "monospace",
          maxWidth: "300px",
          border: "1px solid rgba(255,255,255,0.2)",
        }}
      >
        <Typography
          variant="subtitle2"
          gutterBottom
          sx={{ borderBottom: "1px solid rgba(255,255,255,0.3)", pb: 1 }}
        >
          🎮 Player Debug Info
        </Typography>

        <Box sx={{ mt: 1 }}>
          <div>
            <strong>Screen ID:</strong> {screenId}
          </div>
          <div>
            <strong>Playlist:</strong> {currentPlaylist.name}
          </div>
          <div>
            <strong>Socket:</strong>
            <span style={{ color: socketConnected ? "#4CAF50" : "#f44336" }}>
              {socketConnected ? " ✅ Connected" : " ❌ Disconnected"}
            </span>
          </div>
          <div>
            <strong>Status:</strong>
            <span style={{ color: isPlaying ? "#4CAF50" : "#ff9800" }}>
              {isPlaying ? " ▶️ Playing" : " ⏸️ Paused"}
            </span>
          </div>
          <div>
            <strong>Progress:</strong> {currentItemIndex + 1} /{" "}
            {currentPlaylist.items.length}
          </div>

          {media && (
            <>
              <div>
                <strong>Current Media:</strong> {media.originalName}
              </div>
              <div>
                <strong>Type:</strong> {media.fileType}
              </div>
              <div>
                <strong>Duration:</strong> {currentItem.duration || 10}s
              </div>
            </>
          )}
        </Box>
      </Box>
    );
  };

  const renderConnectionStatus = () => {
    if (socketConnected) return null;

    return (
      <Box
        sx={{
          position: "absolute",
          top: 10,
          right: 10,
          backgroundColor: "rgba(244, 67, 54, 0.9)",
          color: "white",
          padding: 1,
          borderRadius: 1,
          fontSize: "12px",
          zIndex: 1000,
        }}
      >
        🔌 Socket Disconnected
      </Box>
    );
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
        bgcolor="black"
        flexDirection="column"
      >
        <CircularProgress sx={{ color: "white", mb: 2 }} size={60} />
        <Typography variant="h5" color="white" gutterBottom>
          🎬 Digital Signage Player
        </Typography>
        <Typography variant="h6" color="white">
          Loading screen: {screenId}...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
        bgcolor="black"
        flexDirection="column"
        textAlign="center"
        p={3}
      >
        <Typography variant="h4" color="white" gutterBottom>
          ❌ Player Error
        </Typography>
        <Typography variant="h6" color="white" gutterBottom>
          {error}
        </Typography>
        <Typography
          variant="body1"
          color="rgba(255,255,255,0.7)"
          sx={{ mt: 2 }}
        >
          Screen ID: {screenId}
        </Typography>
        <Typography
          variant="body2"
          color="rgba(255,255,255,0.5)"
          sx={{ mt: 1 }}
        >
          Check console for detailed error information
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100vw",
        height: "100vh",
        backgroundColor: "black",
        overflow: "hidden",
        position: "relative",
        cursor: showControls ? "default" : "none",
      }}
      onMouseMove={handleMouseMove}
      onClick={() => setShowControls(true)}
    >
      {renderDebugInfo()}
      {renderConnectionStatus()}
      {renderControls()}
      {renderCurrentItem()}
    </Box>
  );
};

export default Player;
