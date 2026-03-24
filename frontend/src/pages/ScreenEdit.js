import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import { screensAPI, playlistsAPI } from "../services/api";

const ScreenEdit = () => {
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    description: "",
    currentPlaylist: "",
  });
  const [playlists, setPlaylists] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  useEffect(() => {
    fetchPlaylists();

    if (isEdit) {
      fetchScreen();
    }
  }, [isEdit, id]);

  const fetchPlaylists = async () => {
    try {
      const response = await playlistsAPI.getAll();
      setPlaylists(response.data);
    } catch (error) {
      console.error("Error fetching playlists:", error);
    }
  };

  const fetchScreen = async () => {
    try {
      const response = await screensAPI.getAll();
      const screen = response.data.find((s) => s._id === id);
      if (screen) {
        setFormData({
          name: screen.name,
          location: screen.location || "",
          description: screen.description || "",
          currentPlaylist: screen.currentPlaylist || "",
        });
      }
    } catch (error) {
      console.error("Error fetching screen:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isEdit) {
        await screensAPI.update(id, formData);
      } else {
        await screensAPI.create(formData);
      }
      navigate("/screens");
    } catch (error) {
      setError(error.response?.data?.message || "Error saving screen");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignPlaylist = async () => {
    if (!formData.currentPlaylist) return;

    try {
      await screensAPI.assignPlaylist(id, formData.currentPlaylist);
      navigate("/screens");
    } catch (error) {
      setError(error.response?.data?.message || "Error assigning playlist");
    }
  };

  return (
    <Layout>
      <Box maxWidth={800} margin="auto">
        <Typography variant="h4" gutterBottom>
          {isEdit ? "Edit Screen" : "Add New Screen"}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Card>
          <CardContent>
            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Screen Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                margin="normal"
                required
              />

              <TextField
                fullWidth
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                margin="normal"
              />

              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                margin="normal"
                multiline
                rows={3}
              />

              {isEdit && (
                <FormControl fullWidth margin="normal">
                  <InputLabel>Assign Playlist</InputLabel>
                  <Select
                    name="currentPlaylist"
                    value={formData.currentPlaylist}
                    onChange={handleChange}
                    label="Assign Playlist"
                  >
                    <MenuItem value="">None</MenuItem>
                    {playlists.map((playlist) => (
                      <MenuItem key={playlist._id} value={playlist._id}>
                        {playlist.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              <Box display="flex" gap={2} mt={3}>
                <Button type="submit" variant="contained" disabled={loading}>
                  {isEdit ? "Update Screen" : "Create Screen"}
                </Button>

                {isEdit && formData.currentPlaylist && (
                  <Button
                    variant="outlined"
                    onClick={handleAssignPlaylist}
                    disabled={loading}
                  >
                    Assign Playlist
                  </Button>
                )}

                <Button variant="text" onClick={() => navigate("/screens")}>
                  Cancel
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Layout>
  );
};

export default ScreenEdit;
