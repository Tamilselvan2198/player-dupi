const express = require("express");
const Screen = require("../models/Screen");
const Playlist = require("../models/Playlist");
const router = express.Router();

// Assign playlist to screen AND emit socket event
router.post("/:id/assign-playlist", async (req, res) => {
  try {
    const { playlistId } = req.body;
    const screen = await Screen.findOneAndUpdate(
      { _id: req.params.id },
      { currentPlaylist: playlistId },
      { new: true }
    ).populate("currentPlaylist");

    if (!screen) {
      return res.status(404).json({ message: "Screen not found" });
    }

    // Get the full playlist with media items
    const playlist = await Playlist.findById(playlistId).populate(
      "items.media"
    );

    // Emit socket event to all connected players for this screen
    const io = req.app.get("io");
    if (io) {
      io.to(screen.uniqueId).emit("playlist-updated", playlist);
      console.log(`Emitted playlist-updated to screen: ${screen.uniqueId}`);
    }

    res.json(screen);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update screen and emit event if playlist changes
router.put("/:id", async (req, res) => {
  try {
    const screen = await Screen.findOneAndUpdate(
      { _id: req.params.id },
      req.body,
      { new: true }
    ).populate("currentPlaylist");

    if (!screen) {
      return res.status(404).json({ message: "Screen not found" });
    }

    // If playlist was updated, emit socket event
    if (req.body.currentPlaylist) {
      const playlist = await Playlist.findById(
        req.body.currentPlaylist
      ).populate("items.media");
      const io = req.app.get("io");
      if (io) {
        io.to(screen.uniqueId).emit("playlist-updated", playlist);
        console.log(`Emitted playlist-updated to screen: ${screen.uniqueId}`);
      }
    }

    res.json(screen);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all screens
router.get("/", async (req, res) => {
  try {
    const screens = await Screen.find().populate("currentPlaylist");
    res.json(screens);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get screen by unique ID for player
router.get("/player/:uniqueId", async (req, res) => {
  try {
    const screen = await Screen.findOne({
      uniqueId: req.params.uniqueId,
    }).populate("currentPlaylist");

    if (!screen) {
      return res.status(404).json({ message: "Screen not found" });
    }

    res.json(screen);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new screen
router.post("/", async (req, res) => {
  try {
    const { name, location, description } = req.body;
    const uniqueId = Math.random().toString(36).substr(2, 9);

    const screen = new Screen({
      name,
      uniqueId,
      location,
      description,
      createdBy: "public-user",
    });

    await screen.save();
    res.status(201).json(screen);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
