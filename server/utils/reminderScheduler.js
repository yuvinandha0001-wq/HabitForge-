// Reminder Notifications.
//
// No extra dependency (like node-cron) is introduced - we just check every
// minute, on the minute, which habits have a reminder due right now. This
// keeps the feature dependency-free and easy to follow.
//
// A reminder fires for a habit when ALL of the following are true:
//   1. reminderEnabled is true and reminderTime matches the current "HH:MM"
//   2. the habit is actually scheduled for today (respects daily/weekly/
//      custom recurrence via isScheduledOn, so you never get pinged on an
//      off day)
//   3. it hasn't already been marked complete for today
//
// Emails are sent with the existing sendEmail util, which itself falls back
// to console logging in development when no SMTP is configured - so this
// works out of the box with zero setup.
import Habit from "../models/Habit.js";
import HabitLog from "../models/HabitLog.js";
import User from "../models/User.js";
import { sendEmail } from "./sendEmail.js";
import { todayKey } from "./dateUtils.js";
import { isScheduledOn } from "./schedule.js";

const currentTimeKey = () => {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

const buildReminderEmail = (user, habit) => ({
  to: user.email,
  subject: `⏰ Reminder: ${habit.title}`,
  text: `Hi ${user.name}, just a nudge from HabitForge - "${habit.title}" is on your list for today. Keep the streak alive!`,
  html: `<p>Hi ${user.name},</p><p>Just a nudge from <strong>HabitForge</strong> - <strong>${habit.title}</strong> is on your list for today. Keep the streak alive! 🔥</p>`,
});

// Runs one pass: find every due, incomplete, scheduled-for-today habit and
// send a reminder email for it. Exported separately so it can be unit
// tested or triggered manually without waiting for the interval.
export const runReminderPass = async () => {
  const time = currentTimeKey();
  const today = todayKey();

  const dueHabits = await Habit.find({ reminderEnabled: true, reminderTime: time });
  if (dueHabits.length === 0) return;

  for (const habit of dueHabits) {
    try {
      if (!isScheduledOn(habit, today)) continue;

      const alreadyDone = await HabitLog.exists({
        habitId: habit._id,
        date: today,
        completed: true,
      });
      if (alreadyDone) continue;

      const user = await User.findById(habit.userId);
      if (!user?.email) continue;

      await sendEmail(buildReminderEmail(user, habit));
    } catch (err) {
      // A single failed reminder should never take down the scheduler or
      // block the rest of the batch.
      console.error(`Reminder failed for habit ${habit._id}:`, err.message);
    }
  }
};

// Starts the background loop. Checks once immediately (in case the server
// restarted right on a reminder minute) then every 60 seconds after that.
export const startReminderScheduler = () => {
  runReminderPass();
  const intervalMs = 60 * 1000;
  const timer = setInterval(runReminderPass, intervalMs);
  // Don't let this interval keep the process alive on its own during tests.
  timer.unref?.();
  return timer;
};
