"use client";
import { useEffect } from "react";
import { messaging, getToken, onMessage } from "@/firebase-config";
import { Button } from "@/components/ui/button";

const requestNotificationPermission = async () => {
  const vapidPublickey = process.env.NEXT_PUBLIC_VAPID_KEY;

  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const token = await getToken(messaging, {
        vapidKey: vapidPublickey,
      });
      
    } else {
      
    }
  } catch (error) {

  }
};

export default function NotificationButton() {
  useEffect(() => {
    // Listen for foreground messages
    //@ts-ignore
    const unsubscribe = onMessage(messaging, (payload: { notification?: { title: string } }) => {
      if (payload.notification?.title) {
        alert(`Notification: ${payload.notification.title}`);
      }
    });

    return () => {
      unsubscribe(); // Clean up listener
    };
  }, []);

  return (<Button onClick={requestNotificationPermission}>Enable Notifications</Button>)
}
