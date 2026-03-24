const mongoose = require("mongoose");

const screenSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    uniqueId: { type: String, required: true, unique: true },
    location: String,
    description: String,
    status: { type: String, default: "active" },
    currentPlaylist: { type: mongoose.Schema.Types.ObjectId, ref: "Playlist" },
    // removed createdBy
  },
  { timestamps: true }
);

module.exports = mongoose.model("Screen", screenSchema);
