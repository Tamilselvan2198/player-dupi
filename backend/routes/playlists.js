const express = require("express");
const Screen = require("../models/Screen");
const Playlist = require("../models/Playlist");
const router = express.Router();

// Get all playlists
router.get("/", async (req, res) => {
  try {
    console.log("📋 Fetching all playlists...");
    const playlists = await Playlist.find().populate("items.media");
    console.log(`✅ Found ${playlists.length} playlists`);
    res.json(playlists);
  } catch (error) {
    console.error("❌ Error in GET /playlists:", error);
    res.status(500).json({ message: error.message });
  }
});

// Create playlist
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;

    console.log("🆕 Creating new playlist:", name);

    const playlist = new Playlist({
      name,
      description,
      items: [],
      createdBy: "public-user",
    });

    await playlist.save();

    console.log("✅ Playlist created:", playlist._id);
    res.status(201).json(playlist);
  } catch (error) {
    console.error("❌ Error creating playlist:", error);
    res.status(500).json({ message: error.message });
  }
});

// Get playlist by ID
router.get("/:id", async (req, res) => {
  try {
    console.log("🔍 Fetching playlist by ID:", req.params.id);

    const playlist = await Playlist.findById(req.params.id).populate(
      "items.media"
    );

    if (!playlist) {
      console.log("❌ Playlist not found:", req.params.id);
      return res.status(404).json({ message: "Playlist not found" });
    }

    console.log("✅ Playlist found:", playlist.name);
    res.json(playlist);
  } catch (error) {
    console.error("❌ Error fetching playlist:", error);
    res.status(500).json({ message: error.message });
  }
});

// Update playlist
router.put("/:id", async (req, res) => {
  try {
    console.log("🔄 Updating playlist:", req.params.id);

    const playlist = await Playlist.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).populate("items.media");

    if (!playlist) {
      console.log("❌ Playlist not found for update:", req.params.id);
      return res.status(404).json({ message: "Playlist not found" });
    }

    // Find all screens that use this playlist
    const screens = await Screen.find({ currentPlaylist: req.params.id });
    console.log(`📺 Found ${screens.length} screens using this playlist`);

    // Emit socket events to all screens using this playlist
    const io = req.app.get("io");
    if (io && screens.length > 0) {
      screens.forEach((screen) => {
        io.to(screen.uniqueId).emit("playlist-updated", playlist);
        console.log(
          `📡 Emitted playlist-updated to screen: ${screen.uniqueId}`
        );
      });
    }

    console.log("✅ Playlist updated successfully");
    res.json(playlist);
  } catch (error) {
    console.error("❌ Error updating playlist:", error);
    res.status(500).json({ message: error.message });
  }
});

// Add item to playlist
router.post("/:id/items", async (req, res) => {
  try {
    const { mediaId, duration } = req.body;

    console.log("➕ Adding item to playlist:", {
      playlistId: req.params.id,
      mediaId,
      duration,
    });

    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      console.log("❌ Playlist not found for adding item:", req.params.id);
      return res.status(404).json({ message: "Playlist not found" });
    }

    const order = playlist.items.length;
    playlist.items.push({
      media: mediaId,
      duration: duration || 10,
      order,
    });

    await playlist.save();
    await playlist.populate("items.media");

    // Find all screens that use this playlist
    const screens = await Screen.find({ currentPlaylist: req.params.id });
    console.log(`📺 Found ${screens.length} screens using this playlist`);

    // Emit socket events to all screens using this playlist
    const io = req.app.get("io");
    if (io && screens.length > 0) {
      screens.forEach((screen) => {
        io.to(screen.uniqueId).emit("playlist-updated", playlist);
        console.log(
          `📡 Emitted playlist-updated to screen: ${screen.uniqueId}`
        );
      });
    }

    console.log("✅ Item added to playlist successfully");
    res.json(playlist);
  } catch (error) {
    console.error("❌ Error adding item to playlist:", error);
    res.status(500).json({ message: error.message });
  }
});

// Reorder playlist items
router.put("/:id/items/reorder", async (req, res) => {
  try {
    const { items } = req.body;

    console.log("🔄 Reordering items in playlist:", req.params.id);

    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      console.log("❌ Playlist not found for reordering:", req.params.id);
      return res.status(404).json({ message: "Playlist not found" });
    }

    // Update order of items
    items.forEach((item, index) => {
      const playlistItem = playlist.items.id(item._id);
      if (playlistItem) {
        playlistItem.order = index;
      }
    });

    // Sort items by order
    playlist.items.sort((a, b) => a.order - b.order);

    await playlist.save();
    await playlist.populate("items.media");

    // Find all screens that use this playlist
    const screens = await Screen.find({ currentPlaylist: req.params.id });
    console.log(`📺 Found ${screens.length} screens using this playlist`);

    // Emit socket events to all screens using this playlist
    const io = req.app.get("io");
    if (io && screens.length > 0) {
      screens.forEach((screen) => {
        io.to(screen.uniqueId).emit("playlist-updated", playlist);
        console.log(
          `📡 Emitted playlist-updated to screen: ${screen.uniqueId}`
        );
      });
    }

    console.log("✅ Playlist items reordered successfully");
    res.json(playlist);
  } catch (error) {
    console.error("❌ Error reordering playlist items:", error);
    res.status(500).json({ message: error.message });
  }
});

// Remove item from playlist
router.delete("/:id/items/:itemId", async (req, res) => {
  try {
    const { id, itemId } = req.params;

    console.log("🗑️ Removing item from playlist:", { playlistId: id, itemId });

    const playlist = await Playlist.findById(id);

    if (!playlist) {
      console.log("❌ Playlist not found for item removal:", id);
      return res.status(404).json({ message: "Playlist not found" });
    }

    // Check if item exists
    const itemExists = playlist.items.some(
      (item) => item._id.toString() === itemId
    );
    if (!itemExists) {
      console.log("❌ Item not found in playlist:", itemId);
      return res.status(404).json({ message: "Item not found in playlist" });
    }

    playlist.items.pull({ _id: itemId });
    await playlist.save();
    await playlist.populate("items.media");

    // Find all screens that use this playlist
    const screens = await Screen.find({ currentPlaylist: id });
    console.log(`📺 Found ${screens.length} screens using this playlist`);

    // Emit socket events to all screens using this playlist
    const io = req.app.get("io");
    if (io && screens.length > 0) {
      screens.forEach((screen) => {
        io.to(screen.uniqueId).emit("playlist-updated", playlist);
        console.log(
          `📡 Emitted playlist-updated to screen: ${screen.uniqueId}`
        );
      });
    }

    console.log("✅ Item removed from playlist successfully");
    res.json(playlist);
  } catch (error) {
    console.error("❌ Error removing item from playlist:", error);
    res.status(500).json({ message: error.message });
  }
});

// Delete entire playlist
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    console.log("🗑️ Deleting playlist:", id);

    const playlist = await Playlist.findById(id);

    if (!playlist) {
      console.log("❌ Playlist not found for deletion:", id);
      return res.status(404).json({ message: "Playlist not found" });
    }

    // Find all screens that use this playlist and remove the reference
    const screens = await Screen.find({ currentPlaylist: id });
    console.log(`📺 Found ${screens.length} screens using this playlist`);

    // Remove playlist reference from screens
    if (screens.length > 0) {
      await Screen.updateMany(
        { currentPlaylist: id },
        { $unset: { currentPlaylist: "" } }
      );
      console.log("✅ Removed playlist reference from screens");
    }

    await Playlist.findByIdAndDelete(id);

    // Emit socket events to all screens that were using this playlist
    const io = req.app.get("io");
    if (io && screens.length > 0) {
      screens.forEach((screen) => {
        io.to(screen.uniqueId).emit("playlist-cleared");
        console.log(
          `📡 Emitted playlist-cleared to screen: ${screen.uniqueId}`
        );
      });
    }

    console.log("✅ Playlist deleted successfully");
    res.json({ message: "Playlist deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting playlist:", error);
    res.status(500).json({ message: error.message });
  }
});

// Get screens using a specific playlist
router.get("/:id/screens", async (req, res) => {
  try {
    const { id } = req.params;

    console.log("📺 Finding screens using playlist:", id);

    const screens = await Screen.find({ currentPlaylist: id });

    console.log(`✅ Found ${screens.length} screens using playlist ${id}`);
    res.json(screens);
  } catch (error) {
    console.error("❌ Error finding screens for playlist:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
