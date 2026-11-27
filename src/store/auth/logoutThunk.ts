import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "@/utils/axiosInstance";

export const logoutThunk = createAsyncThunk(
  "auth/logoutThunk",
  async (_, { rejectWithValue }) => {
    try {
      // Remove device token from backend if present
      const device_token = localStorage.getItem("deviceToken");
      if (device_token) {
        await axiosInstance.post("/admin/logout", { device_token: device_token });
      } else {
        await axiosInstance.post("/admin/logout");
      }
      return true;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Logout failed");
    }
  }
);
