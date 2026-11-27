import { LEAD_OPTIONS } from "../lib/reminders";

// "None" plus the lead times. A native select: big, accessible, and the
// phone's own picker on Android.
export function ReminderPicker({ value, onChange, idPrefix, timed, enabled, onEnable }) {
  const options = timed ? LEAD_OPTIONS : LEAD_OPTIONS.filter((o) => o.value === 0 || o.value === 1440);
  const current = value ? (options.some((o) => o.value === value.lead) ? value.lead : options[0].value) : "none";
  return (
    <div className="field">
      <label className="field-label" htmlFor={`${idPrefix}-remind`}>Remind me</label>
      <select
        id={`${idPrefix}-remind`}
        className="input"
        value={current}
        onChange={(e) => onChange(e.target.value === "none" ? null : { lead: Number(e.target.value) })}
      >
        <option value="none">No reminder</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {timed ? o.label : o.value === 0 ? "On the day" : "The day before"}
          </option>
        ))}
      </select>
      {value && !enabled && (
        <p className="meta">
          Reminders are off.{" "}
          <button type="button" className="link-btn" onClick={onEnable}>Turn them on</button>
        </p>
      )}
    </div>
  );
}
