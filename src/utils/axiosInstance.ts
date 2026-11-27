// import axios from 'axios';
// import { toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// const axiosInstance = axios.create({
//   baseURL: process.env.NEXT_PUBLIC_BASE_URL,
// });

// console.log(process.env.NEXT_PUBLIC_BASE_URL,"process.env.NEXT_PUBLIC_BASE_URL")

// axiosInstance.interceptors.request.use((config) => {
//   const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// axiosInstance.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response && error.response.status === 403) {
//       toast.error(error.response.data?.message || 'Access Denied: Permission Denied');
//     }

//     if (error.response?.status === 401) {
//       toast.error('Unauthorized: Please log in again.');
//       localStorage.removeItem('token');
//       //localStorage.removeItem('user');
//       setTimeout(() => {
//         window.location.href = '/';
//       }, 1000);
//     }

//     return Promise.reject(error);
//   }
// );

// export default axiosInstance;


// utils/axiosInstance.ts
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL,
});

axiosInstance.interceptors.request.use((config) => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403) {
      toast.error(
        error.response.data?.message || "Access Denied: Permission Denied"
      );
    }

    if (error.response?.status === 401) {
      toast.error("Unauthorized: Please log in again.");
      localStorage.removeItem("token");
      // localStorage.removeItem("user");
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
