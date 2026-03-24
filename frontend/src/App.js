import React from "react";
import "@fontsource/montserrat"; // Default 400 weight
import "@fontsource/montserrat/600.css"; // Optional bold
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "./components/theme";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ScreenEdit from "./pages/ScreenEdit";
import MediaLibrary from "./pages/MediaLibrary";
import Playlists from "../src/pages/Playlist";
import PlaylistEdit from "./pages/PlaylistEdit";
import Player from "./pages/Player";
import Screens from "./pages/Screen";

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/player/:screenId" element={<Player />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/screens"
              element={
                <ProtectedRoute>
                  <Screens />
                </ProtectedRoute>
              }
            />
            <Route
              path="/screens/new"
              element={
                <ProtectedRoute>
                  <ScreenEdit />
                </ProtectedRoute>
              }
            />
            <Route
              path="/screens/edit/:id"
              element={
                <ProtectedRoute>
                  <ScreenEdit />
                </ProtectedRoute>
              }
            />
            <Route
              path="/media"
              element={
                <ProtectedRoute>
                  <MediaLibrary />
                </ProtectedRoute>
              }
            />
            <Route
              path="/playlists"
              element={
                <ProtectedRoute>
                  <Playlists />
                </ProtectedRoute>
              }
            />
            <Route
              path="/playlists/new"
              element={
                <ProtectedRoute>
                  <PlaylistEdit />
                </ProtectedRoute>
              }
            />
            <Route
              path="/playlists/edit/:id"
              element={
                <ProtectedRoute>
                  <PlaylistEdit />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
