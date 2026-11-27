// src/firebase/messaging.ts
import { getMessaging } from "firebase/messaging";
import app from "./firebase";

let messaging: ReturnType<typeof getMessaging> | null = null;

export const getFirebaseMessaging = () => {
  if (typeof window === "undefined") return null; // server guard
  if (!messaging) messaging = getMessaging(app);
  return messaging;
};


export const onbackgroundMessageListener = (callback: (payload: any) => void) => {
  if (typeof window === "undefined") return;
    const messaging = getFirebaseMessaging();
    if (!messaging) return;
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.firebaseMessaging) {
        callback(event.data.firebaseMessaging);
      }
    });
}