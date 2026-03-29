import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: "http://localhost:8888/api", // URL Backend của bạn
});

// Tự động đính kèm Token vào Header mỗi khi gửi request
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
