import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Card,
  CardContent,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from "@mui/material";
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
} from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import Layout from "../components/Layout";
import { playlistsAPI, mediaAPI } from "../services/api";

const PlaylistEdit = () => {
  const [playlist, setPlaylist] = useState({
    name: "",
    description: "",
    items: [],
  });
  const [media, setMedia] = useState([]);
  const [addMediaOpen, setAddMediaOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState("");
  const [duration, setDuration] = useState(10);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  useEffect(() => {
    fetchMedia();

    if (isEdit) {
      fetchPlaylist();
    }
  }, [isEdit, id]);

  const fetchMedia = async () => {
    try {
      const response = await mediaAPI.getAll();
      setMedia(response.data);
    } catch (error) {
      console.error("Error fetching media:", error);
    }
  };

  const fetchPlaylist = async () => {
    try {
      const response = await playlistsAPI.getById(id);
      setPlaylist(response.data);
    } catch (error) {
      console.error("Error fetching playlist:", error);
    }
  };

  const handleChange = (e) => {
    setPlaylist({ ...playlist, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isEdit) {
        await playlistsAPI.update(id, playlist);
      } else {
        await playlistsAPI.create(playlist);
      }
      navigate("/playlists");
    } catch (error) {
      setError(error.response?.data?.message || "Error saving playlist");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedia = async () => {
    if (!selectedMedia) return;

    try {
      await playlistsAPI.addItem(id, selectedMedia, duration);
      await fetchPlaylist();
      setAddMediaOpen(false);
      setSelectedMedia("");
      setDuration(10);
    } catch (error) {
      setError(
        error.response?.data?.message || "Error adding media to playlist"
      );
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await playlistsAPI.removeItem(id, itemId);
      await fetchPlaylist();
    } catch (error) {
      setError(
        error.response?.data?.message || "Error removing item from playlist"
      );
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const items = Array.from(playlist.items);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update order property
    const updatedItems = items.map((item, index) => ({
      ...item,
      order: index,
    }));

    setPlaylist({ ...playlist, items: updatedItems });

    try {
      await playlistsAPI.reorderItems(id, updatedItems);
    } catch (error) {
      setError("Error reordering items");
      // Revert on error
      fetchPlaylist();
    }
  };

  return (
    <Layout>
      <Box maxWidth={1000} margin="auto">
        <Typography variant="h4" gutterBottom>
          {isEdit ? "Edit Playlist" : "Create Playlist"}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Playlist Details
                </Typography>

                <Box component="form" onSubmit={handleSubmit}>
                  <TextField
                    fullWidth
                    label="Playlist Name"
                    name="name"
                    value={playlist.name}
                    onChange={handleChange}
                    margin="normal"
                    required
                  />

                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={playlist.description}
                    onChange={handleChange}
                    margin="normal"
                    multiline
                    rows={3}
                  />

                  <Box display="flex" gap={2} mt={3}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={loading}
                    >
                      {isEdit ? "Update Playlist" : "Create Playlist"}
                    </Button>

                    <Button
                      variant="text"
                      onClick={() => navigate("/playlists")}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={2}
                >
                  <Typography variant="h6">
                    Playlist Items ({playlist.items.length})
                  </Typography>

                  {isEdit && (
                    <Button
                      startIcon={<AddIcon />}
                      onClick={() => setAddMediaOpen(true)}
                    >
                      Add Media
                    </Button>
                  )}
                </Box>

                {isEdit ? (
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="playlist-items">
                      {(provided) => (
                        <List
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                        >
                          {playlist.items.map((item, index) => (
                            <Draggable
                              key={item._id}
                              draggableId={item._id}
                              index={index}
                            >
                              {(provided) => (
                                <ListItem
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                >
                                  <Box {...provided.dragHandleProps} mr={2}>
                                    <DragIcon />
                                  </Box>

                                  {item.media?.fileType === "image" ? (
                                    <img
                                      src={`http://localhost:5000/${item.media.path}`}
                                      alt={item.media.originalName}
                                      style={{
                                        width: "60px",
                                        height: "40px",
                                        objectFit: "cover",
                                        borderRadius: "4px",
                                        marginRight: "16px",
                                      }}
                                    />
                                  ) : (
                                    <video
                                      src={`http://localhost:5000/${item.media.path}`}
                                      style={{
                                        width: "60px",
                                        height: "40px",
                                        objectFit: "cover",
                                        borderRadius: "4px",
                                        marginRight: "16px",
                                      }}
                                    />
                                  )}

                                  <ListItemText
                                    primary={item.media?.originalName}
                                    secondary={`Duration: ${
                                      item.duration
                                    }s • Order: ${index + 1}`}
                                  />

                                  <ListItemSecondaryAction>
                                    <IconButton
                                      edge="end"
                                      onClick={() => handleRemoveItem(item._id)}
                                      color="error"
                                    >
                                      <DeleteIcon />
                                    </IconButton>
                                  </ListItemSecondaryAction>
                                </ListItem>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </List>
                      )}
                    </Droppable>
                  </DragDropContext>
                ) : (
                  <Typography color="textSecondary" align="center">
                    Save the playlist first to add media items
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Dialog
          open={addMediaOpen}
          onClose={() => setAddMediaOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Add Media to Playlist</DialogTitle>
          <DialogContent>
            <FormControl fullWidth margin="normal">
              <InputLabel>Select Media</InputLabel>
              <Select
                value={selectedMedia}
                onChange={(e) => setSelectedMedia(e.target.value)}
                label="Select Media"
              >
                {media.map((item) => (
                  <MenuItem key={item._id} value={item._id}>
                    {item.originalName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Duration (seconds)"
              type="number"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value))}
              margin="normal"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddMediaOpen(false)}>Cancel</Button>
            <Button onClick={handleAddMedia} variant="contained">
              Add to Playlist
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default PlaylistEdit;
