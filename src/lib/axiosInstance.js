import axios from "axios";
import NProgress from "nprogress";
import "nprogress/nprogress.css"; // Optional: Use NProgress to show loading states

// Create an Axios instance
const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL, // Add your API base URL here
  //   timeout: 10000, // Set a timeout (optional)
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Start NProgress (optional)
    NProgress.start();

    // Add Authorization token if needed
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    // Handle request error
    NProgress.done();
    return Promise.reject(error);
  },
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Stop NProgress
    NProgress.done();
    return response;
  },
  (error) => {
    // Handle response errors
    NProgress.done();

    // Optionally, handle specific status codes
    if (error.response?.status === 401) {
      console.error("Unauthorized! Redirecting to login...");
      // Perform logout or redirect logic here
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
