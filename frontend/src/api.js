import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api" });

// Returns a readable message from any failed request
export const errorText = (e) =>
  e.response?.data?.message || (e.request ? "Cannot reach the server. Is the backend running?" : "Something went wrong.");

export default api;
