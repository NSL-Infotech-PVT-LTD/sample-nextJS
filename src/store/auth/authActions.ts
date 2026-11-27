import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/utils/axiosInstance';
import { getToken } from 'firebase/messaging';
import { getFirebaseMessaging } from '@/firebase/messaging';

interface LoginCredentials {
  email: string;
  password: string;
}

export const login = createAsyncThunk(
  'admin/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      let device_token: string | null = null;
      try {
        const messaging = getFirebaseMessaging();
        if (messaging) {
          device_token = await getToken(messaging, {
            vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
          });
          if (device_token) {
            localStorage.setItem("deviceToken", device_token);
          }
        }
      } catch (err) {
        console.warn("Unable to get Firebase token", err);
      }

      const response = await axiosInstance.post('admin/login', {
        ...credentials,
        device_token: device_token,
      });

      const { token } = response.data.data;
      localStorage.setItem('token', token);

      return { token };
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Login failed';
      return rejectWithValue({ message });
    }
  }
);
