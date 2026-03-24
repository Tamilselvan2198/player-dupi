import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

export const authAPI = {
  login: (email, password) =>
    axios.post(`${API_BASE_URL}/auth/login`, { email, password }),
  register: (username, email, password) =>
    axios.post(`${API_BASE_URL}/auth/register`, { username, email, password }),
};

export const screensAPI = {
  getAll: () => axios.get(`${API_BASE_URL}/screens`),
  create: (data) => axios.post(`${API_BASE_URL}/screens`, data),
  update: (id, data) => axios.put(`${API_BASE_URL}/screens/${id}`, data),
  assignPlaylist: (id, playlistId) =>
    axios.post(`${API_BASE_URL}/screens/${id}/assign-playlist`, { playlistId }),
  getByUniqueId: (uniqueId) =>
    axios.get(`${API_BASE_URL}/screens/player/${uniqueId}`), // Add this
};

export const mediaAPI = {
  getAll: () => axios.get(`${API_BASE_URL}/media`),
  upload: (formData) =>
    axios.post(`${API_BASE_URL}/media/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export const playlistsAPI = {
  getAll: () => axios.get(`${API_BASE_URL}/playlists`),
  getById: (id) => axios.get(`${API_BASE_URL}/playlists/${id}`),
  create: (data) => axios.post(`${API_BASE_URL}/playlists`, data),
  update: (id, data) => axios.put(`${API_BASE_URL}/playlists/${id}`, data),
  addItem: (id, mediaId, duration) =>
    axios.post(`${API_BASE_URL}/playlists/${id}/items`, { mediaId, duration }),
  reorderItems: (id, items) =>
    axios.put(`${API_BASE_URL}/playlists/${id}/items/reorder`, { items }),
  removeItem: (id, itemId) =>
    axios.delete(`${API_BASE_URL}/playlists/${id}/items/${itemId}`),
};
