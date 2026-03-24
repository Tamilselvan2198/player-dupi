import React, { useState, useEffect } from "react";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
} from "@mui/material";
import {
  Tv as ScreenIcon,
  VideoLibrary as MediaIcon,
  PlaylistPlay as PlaylistIcon,
  Add as AddIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { screensAPI, mediaAPI, playlistsAPI } from "../services/api";

const Dashboard = () => {
  const [stats, setStats] = useState({
    screens: 0,
    media: 0,
    playlists: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [screensRes, mediaRes, playlistsRes] = await Promise.all([
          screensAPI.getAll(),
          mediaAPI.getAll(),
          playlistsAPI.getAll(),
        ]);

        setStats({
          screens: screensRes.data.length,
          media: mediaRes.data.length,
          playlists: playlistsRes.data.length,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };

    fetchStats();
  }, []);

  const StatCard = ({ title, value, icon, buttonText, onButtonClick }) => (
    <Card sx={{ height: "100%", boxShadow: 3, borderRadius: 2 }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4">{value}</Typography>
          </Box>
          <Box sx={{ fontSize: 40, color: "primary.main" }}>{icon}</Box>
        </Box>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={onButtonClick}
          sx={{ mt: 2, width: "100%" }}
        >
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <Layout>
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Screens"
            value={stats.screens}
            icon={<ScreenIcon color="primary" />}
            buttonText="Add Screen"
            onButtonClick={() => navigate("/screens/new")}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Media Files"
            value={stats.media}
            icon={<MediaIcon color="secondary" />}
            buttonText="Upload Media"
            onButtonClick={() => navigate("/media")}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard
            title="Playlists"
            value={stats.playlists}
            icon={<PlaylistIcon color="success" />}
            buttonText="Create Playlist"
            onButtonClick={() => navigate("/playlists/new")}
          />
        </Grid>
      </Grid>

      {/* Quick Actions & Player URLs */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Button
                  variant="contained"
                  onClick={() => navigate("/screens")}
                >
                  Manage Screens
                </Button>
                <Button variant="contained" onClick={() => navigate("/media")}>
                  Media Library
                </Button>
                <Button
                  variant="contained"
                  onClick={() => navigate("/playlists")}
                >
                  Manage Playlists
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Player URLs
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Share these URLs with your screens to display content:
              </Typography>
              <Typography
                variant="body2"
                sx={{ mt: 1, fontFamily: "monospace" }}
              >
                http://localhost:3000/player/SCREEN_ID
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Layout>
  );
};

export default Dashboard;
