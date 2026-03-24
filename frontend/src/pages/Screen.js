import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  IconButton,
  Chip,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  PlayArrow as PlayIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { screensAPI } from "../services/api";

const Screens = () => {
  const [screens, setScreens] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchScreens();
  }, []);

  const fetchScreens = async () => {
    try {
      const response = await screensAPI.getAll();
      setScreens(response.data);
    } catch (error) {
      console.error("Error fetching screens:", error);
    }
  };

  const handlePlay = (screenId) => {
    window.open(`/player/${screenId}`, "_blank");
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
        {/* Screens Grid */}
        <Grid
          container
          spacing={2}
          justifyContent="flex-start"
          alignItems="flex-start"
          sx={{ maxWidth: "1000px", width: "100%" }}
        >
          {/* Add Screen Card */}
          <Grid item xs={12} sm={4} md={3}>
            <Card
              onClick={() => navigate("/screens/new")}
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
                <Typography variant="subtitle2">Add Screen</Typography>
              </Box>
            </Card>
          </Grid>

          {/* Screen Cards */}
          {screens.map((screen) => (
            <Grid item xs={12} sm={4} md={3} key={screen._id}>
              <Card
                sx={{
                  width: 180,
                  height: 235,
                  boxShadow: 3,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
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
                  {/* Header: Name + Status */}
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={1}
                  >
                    <Typography
                      variant="subtitle2"
                      fontWeight={600}
                      noWrap
                      title={screen.name}
                    >
                      {screen.name}
                    </Typography>
                    <Chip
                      label={screen.status || "inactive"}
                      color={
                        screen.status === "active"
                          ? "success"
                          : screen.status === "offline"
                          ? "warning"
                          : "default"
                      }
                      size="small"
                    />
                  </Box>

                  {/* Info Section */}
                  <Box flexGrow={1}>
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      display="block"
                    >
                      ID: {screen.uniqueId}
                    </Typography>

                    {screen.location && (
                      <Typography
                        variant="caption"
                        color="textSecondary"
                        display="block"
                        mt={0.3}
                      >
                        📍 {screen.location}
                      </Typography>
                    )}

                    {screen.description && (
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
                        {screen.description}
                      </Typography>
                    )}
                  </Box>

                  {/* Actions */}
                  <Box display="flex" justifyContent="center" gap={0.5} mt={1}>
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handlePlay(screen.uniqueId)}
                    >
                      <PlayIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="default"
                      onClick={() => navigate(`/screens/edit/${screen._id}`)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Empty State */}
        {screens.length === 0 && (
          <Card sx={{ mt: 2, width: "50%" }}>
            <CardContent>
              <Typography align="center" color="textSecondary">
                No screens found. Click “Add Screen” to create your first one.
              </Typography>
            </CardContent>
          </Card>
        )}
      </Box>
    </Layout>
  );
};

export default Screens;
