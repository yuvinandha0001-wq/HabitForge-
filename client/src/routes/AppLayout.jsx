import { Outlet } from "react-router-dom";
import { TopNav } from "../components/Navigation.jsx";
import { useReminderNotifications } from "../hooks/useReminderNotifications.js";

// Shared shell for logged-in pages: top navigation, then the page below it.
// The sidebar has been removed — navigation is fully top-based now.
export const AppLayout = () => {
  useReminderNotifications(); // browser-notification companion to email reminders
  return (
    <div className="app-main">
      <TopNav />
      <Outlet />
    </div>
  );
};
