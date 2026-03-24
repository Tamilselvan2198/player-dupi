const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    path: { type: String, required: true },
    fileType: { type: String, required: true },
    size: Number,
    duration: Number,
    createdBy: {
      type: String,
      default: "public-user",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Media", mediaSchema);
