// A small controlled widget for the "Reminder Notifications" feature.
// Mirrors the SchedulePicker pattern: the parent owns the value and passes
// onChange, so it stays reusable in both the create and edit forms.
export const ReminderPicker = ({ value, onChange }) => {
  const { reminderEnabled, reminderTime = "09:00" } = value;

  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <div className="field">
      <label>Reminder</label>
      <div className="reminder-row">
        <button
          type="button"
          role="switch"
          aria-checked={reminderEnabled}
          className={`switch${reminderEnabled ? " on" : ""}`}
          onClick={() => set({ reminderEnabled: !reminderEnabled, reminderTime })}
        >
          <span className="switch-knob" />
        </button>
        <span style={{ fontSize: 14, color: "var(--text-muted)" }}>
          {reminderEnabled ? "Notify me at" : "Off"}
        </span>
        {reminderEnabled && (
          <input
            type="time"
            className="input"
            style={{ width: 130 }}
            value={reminderTime}
            onChange={(e) => set({ reminderTime: e.target.value })}
          />
        )}
      </div>
    </div>
  );
};
