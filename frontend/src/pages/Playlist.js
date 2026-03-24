import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  PlayArrow as PlayIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { playlistsAPI } from "../services/api";

const Playlists = () => {
  const [playlists, setPlaylists] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      const response = await playlistsAPI.getAll();
      setPlaylists(response.data);
    } catch (error) {
      console.error("Error fetching playlists:", error);
    }
  };

  const handleDeleteClick = (playlist) => {
    setSelectedPlaylist(playlist);
    setOpenDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedPlaylist) return;
    try {
      await playlistsAPI.delete(selectedPlaylist._id);
      await fetchPlaylists();
    } catch (error) {
      console.error("Error deleting playlist:", error);
    } finally {
      setOpenDialog(false);
      setSelectedPlaylist(null);
    }
  };

  const handleCancelDelete = () => {
    setOpenDialog(false);
    setSelectedPlaylist(null);
  };

  return (
    <Layout>
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        width="100%"
      >
        {/* Playlists Grid */}
        <Grid
          container
          spacing={2}
          justifyContent="flex-start"
          alignItems="flex-start"
          sx={{ maxWidth: "1000px", width: "100%" }}
        >
          {/* Add Playlist Card */}
          <Grid item xs={12} sm={4} md={3}>
            <Card
              onClick={() => navigate("/playlists/new")}
              sx={{
                width: 180,
                height: 235,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                cursor: "pointer",
                border: "1px dashed #ccc",
                boxShadow: 3,
                transition: "0.3s",
                "&:hover": {
                  borderColor: "primary.main",
                  backgroundColor: "action.hover",
                },
              }}
            >
              <Box textAlign="center">
                <AddIcon fontSize="large" color="action" />
                <Typography variant="subtitle2">Add Playlist</Typography>
              </Box>
            </Card>
          </Grid>

          {/* Playlist Cards */}
          {playlists.map((playlist) => (
            <Grid item xs={12} sm={4} md={3} key={playlist._id}>
              <Card sx={{ width: 180, height: 235, boxShadow: 3 }}>
                <CardContent
                  sx={{
                    p: 1.5,
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    height: "100%",
                  }}
                >
                  {/* Title */}
                  <Box mb={1}>
                    <Typography
                      variant="subtitle2"
                      fontWeight={600}
                      noWrap
                      title={playlist.name}
                    >
                      {playlist.name}
                    </Typography>
                    <Chip
                      label={playlist.status || "active"}
                      color={
                        playlist.status === "active" ? "success" : "default"
                      }
                      size="small"
                      sx={{ mt: 0.5 }}
                    />
                  </Box>

                  {/* Playlist Info */}
                  <Box flexGrow={1}>
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      display="block"
                    >
                      ID: {playlist.uniqueId || playlist._id.slice(-6)}
                    </Typography>

                    {playlist.location && (
                      <Typography
                        variant="caption"
                        color="textSecondary"
                        display="block"
                        mt={0.3}
                      >
                        📍 {playlist.location}
                      </Typography>
                    )}

                    {playlist.description && (
                      <Typography
                        variant="caption"
                        color="textSecondary"
                        sx={{
                          mt: 0.5,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          lineHeight: 1.2,
                        }}
                      >
                        {playlist.description}
                      </Typography>
                    )}
                  </Box>

                  {/* Actions */}
                  <Box display="flex" justifyContent="center" gap={0.5} mt={1}>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() =>
                        navigate(`/playlists/edit/${playlist._id}`)
                      }
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="success"
                      onClick={() =>
                        navigate(`/playlists/view/${playlist._id}`)
                      }
                    >
                      <PlayIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteClick(playlist)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Empty State */}
        {playlists.length === 0 && (
          <Card sx={{ mt: 2, width: "50%" }}>
            <CardContent>
              <Typography align="center" color="textSecondary">
                No playlists found. Create your first playlist to get started.
              </Typography>
            </CardContent>
          </Card>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={openDialog} onClose={handleCancelDelete}>
          <DialogTitle>Confirm Deletion</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete{" "}
              <strong>{selectedPlaylist?.name}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCancelDelete}>Cancel</Button>
            <Button color="error" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Layout>
  );
};

export default Playlists;
