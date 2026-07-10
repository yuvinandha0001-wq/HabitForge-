import { useEffect, useRef } from "react";
import { dashboardService } from "../services/habitService.js";

const currentTimeKey = () => {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

// Fires a browser notification the moment a habit's reminder time arrives,
// as long as the tab is open and it isn't already completed today. This is
// a same-tab complement to the server's email reminders, which fire even
// when the app is closed.
export const useReminderNotifications = () => {
  // Tracks "habitId:HH:MM" pairs already notified, so a habit doesn't
  // re-notify every time the interval re-checks the same minute.
  const notified = useRef(new Set());

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    const check = async () => {
      if (Notification.permission !== "granted") return;
      try {
        const { habits } = await dashboardService.get();
        const time = currentTimeKey();

        habits
          .filter((h) => h.reminderEnabled && h.reminderTime === time && h.scheduledToday && !h.completedToday)
          .forEach((h) => {
            const key = `${h._id}:${time}`;
            if (notified.current.has(key)) return;
            notified.current.add(key);
            new Notification("HabitForge reminder", {
              body: `Time for "${h.title}" — keep the streak going! 🔥`,
              icon: "/vite.svg",
            });
          });
      } catch {
        // Silent - a missed browser notification isn't worth surfacing an
        // error for; the email reminder is the reliable fallback.
      }
    };

    check();
    const id = setInterval(check, 30 * 1000);
    return () => clearInterval(id);
  }, []);
};
