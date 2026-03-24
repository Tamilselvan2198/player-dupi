import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  IconButton,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { Tabs, Tab } from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import Layout from "../components/Layout";
import { mediaAPI } from "../services/api";

const MediaLibrary = () => {
  const [media, setMedia] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    try {
      const response = await mediaAPI.getAll();
      setMedia(response.data);
    } catch (error) {
      console.error("Error fetching media:", error);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("media", file);

    setUploading(true);
    setUploadProgress(0);

    try {
      await mediaAPI.upload(formData);
      await fetchMedia();
      event.target.value = ""; // Reset file input
    } catch (error) {
      console.error("Error uploading media:", error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteClick = (item) => {
    setSelectedMedia(item);
    setOpenDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedMedia) return;

    try {
      await mediaAPI.delete(selectedMedia._id);
      await fetchMedia();
    } catch (error) {
      console.error("Error deleting media:", error);
    } finally {
      setOpenDialog(false);
      setSelectedMedia(null);
    }
  };

  const handleCancelDelete = () => {
    setOpenDialog(false);
    setSelectedMedia(null);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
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
        {/* Upload Progress */}
        {uploading && (
          <Card sx={{ mb: 1, width: "50%" }}>
            <CardContent>
              <Typography gutterBottom align="center">
                Uploading...
              </Typography>
              <LinearProgress variant="determinate" value={uploadProgress} />
            </CardContent>
          </Card>
        )}

        {/* Media Grid */}
        <Grid
          container
          spacing={2}
          justifyContent="flex-start"
          alignItems="flex-start"
          sx={{ maxWidth: "1000px", width: "100%" }}
        >
          {/* Upload Card */}
          <Grid item xs={12} sm={4} md={3}>
            <Card
              sx={{
                width: 180,
                height: 235,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                cursor: "pointer",
                border: "1px dashed #ccc",
                boxShadow: 3,
              }}
              component="label"
            >
              <input
                type="file"
                hidden
                onChange={handleFileUpload}
                accept="image/*,video/*"
              />
              <Box textAlign="center">
                <AddIcon fontSize="large" color="action" />
                <Typography variant="subtitle2">Upload Media</Typography>
              </Box>
            </Card>
          </Grid>

          {/* Media Cards */}
          {media.map((item) => (
            <Grid item xs={12} sm={4} md={3} key={item._id}>
              <Card sx={{ width: 180, boxShadow: 3 }}>
                <CardContent sx={{ p: 1.5, textAlign: "center" }}>
                  {item.fileType === "image" ? (
                    <img
                      src={`http://localhost:5000/${item.path}`}
                      alt={item.originalName}
                      style={{
                        width: "160px",
                        height: "110px",
                        objectFit: "cover",
                        borderRadius: "4px",
                      }}
                    />
                  ) : (
                    <video
                      src={`http://localhost:5000/${item.path}`}
                      style={{
                        width: "160px",
                        height: "110px",
                        objectFit: "cover",
                        borderRadius: "4px",
                      }}
                      controls
                    />
                  )}

                  <Typography
                    variant="subtitle2"
                    noWrap
                    title={item.originalName}
                    sx={{ mt: 0.5 }}
                  >
                    {item.originalName}
                  </Typography>

                  <Typography variant="caption" color="textSecondary">
                    {formatFileSize(item.size)} • {item.fileType}
                  </Typography>

                  <Box display="flex" justifyContent="center" mt={0.5}>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteClick(item)}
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
        {media.length === 0 && !uploading && (
          <Card sx={{ mt: 2, width: "50%" }}>
            <CardContent>
              <Typography align="center" color="textSecondary">
                No media files found. Upload your first media file to get
                started.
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
              <strong>{selectedMedia?.originalName}</strong>?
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

export default MediaLibrary;
