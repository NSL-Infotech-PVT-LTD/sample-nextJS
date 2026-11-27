
// src/firebase/requestNotificationPermission.ts

import { getToken } from "firebase/messaging";
import { getFirebaseMessaging } from "./messaging";
import axiosInstance from "@/utils/axiosInstance";
import { useEffect } from "react";

export const requestNotificationPermission = async () => {
  try {
    if (typeof window === "undefined") return null;

    const messaging = getFirebaseMessaging();
    if (!messaging) return null;

    // Ask for permission
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      console.log("Notifications not granted ❌");
      return null;
    }

    // Get device token
    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    });

    if (!token) {
      console.log("No Device token received ❌");
      return null;
    }

    // Save to localStorage
    localStorage.setItem("deviceToken", token);

    // Get admin_id (adjust this depending on where you store it)


    // Save to backend (only if authenticated)
    const authToken = localStorage.getItem("token");
    if (authToken) {
      await axiosInstance.post("/admin/save-device-token", {
        device_token: token,
      }).catch((err) => {
        console.error("Device token save error:", err);
      });
    }

    return token;
  } catch (error) {
    console.error("Notification permission error:", error);
    return null;
  }
};

