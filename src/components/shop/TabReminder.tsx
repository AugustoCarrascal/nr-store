"use client";

import { useEffect } from "react";

const MESSAGES = [
  "🎄 ¡Volvé para terminar tu compra!",
  "🔥 20% OFF llevando 2 camisetas · NEXO 24",
];

export default function TabReminder() {
  useEffect(() => {
    const originalTitle = document.title;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let idx = 0;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        document.title = MESSAGES[0];
        idx = 1;
        intervalId = setInterval(() => {
          document.title = MESSAGES[idx % MESSAGES.length];
          idx += 1;
        }, 2200);
      } else {
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
        document.title = originalTitle;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      if (intervalId) clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.title = originalTitle;
    };
  }, []);

  return null;
}
