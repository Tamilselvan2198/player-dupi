const express = require("express");
const multer = require("multer");
const path = require("path");
const Media = require("../models/Media");
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype.startsWith("image/") ||
      file.mimetype.startsWith("video/")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only image and video files are allowed!"), false);
    }
  },
});

// Get all media
router.get("/", async (req, res) => {
  try {
    console.log("Fetching media files...");
    const media = await Media.find();
    console.log(`Found ${media.length} media files`);
    res.json(media);
  } catch (error) {
    console.error("Error fetching media:", error);
    res.status(500).json({ message: error.message });
  }
});

// Upload media
router.post("/upload", upload.single("media"), async (req, res) => {
  try {
    console.log("Upload request received");

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    console.log("File details:", {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });

    const fileType = req.file.mimetype.startsWith("image/") ? "image" : "video";

    const media = new Media({
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      fileType: fileType,
      size: req.file.size,
      createdBy: "public-user",
    });

    await media.save();
    console.log("Media saved to database:", media._id);

    res.status(201).json(media);
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Delete media
router.delete("/:id", async (req, res) => {
  try {
    const media = await Media.findByIdAndDelete(req.params.id);
    if (!media) {
      return res.status(404).json({ message: "Media not found" });
    }
    res.json({ message: "Media deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
