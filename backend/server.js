const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const http = require("http");
const socketIo = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
const mediaRoutes = require("./routes/media");
const playlistRoutes = require("./routes/playlists");
const screenRoutes = require("./routes/screens");

app.use("/api/media", mediaRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/screens", screenRoutes);

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join a specific screen room
  socket.on("join-screen", (screenId) => {
    socket.join(screenId);
    console.log(`Socket ${socket.id} joined screen: ${screenId}`);
  });

  // Leave screen room
  socket.on("leave-screen", (screenId) => {
    socket.leave(screenId);
    console.log(`Socket ${socket.id} left screen: ${screenId}`);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Make io available to routes
app.set("io", io);

// Create uploads directory
const fs = require("fs");
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/digital-signage", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  // Use server.listen instead of app.listen
  console.log(`Server running on port ${PORT}`);
  console.log(`Socket.io is running`);
});
