const mongoose = require("mongoose");

const playlistItemSchema = new mongoose.Schema({
  media: { type: mongoose.Schema.Types.ObjectId, ref: "Media", required: true },
  duration: { type: Number, default: 10 },
  order: { type: Number, required: true },
});

const playlistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    items: [playlistItemSchema],
    createdBy: {
      type: String,
      default: "public-user", // Optional field now
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Playlist", playlistSchema);
