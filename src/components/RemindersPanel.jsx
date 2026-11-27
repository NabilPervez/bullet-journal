import { LEAD_OPTIONS } from "../lib/reminders";

const HOURS = Array.from({ length: 17 }, (_, i) => i + 5); // 5am–9pm

function hourLabel(h) {
  return new Date(2000, 0, 1, h).toLocaleTimeString([], { hour: "numeric" });
}

export function RemindersPanel({ reminders }) {
  const { prefs, setPrefs, permission, enable, test } = reminders;
  const on = prefs.enabled;

  const permissionNote =
    permission === "denied"
      ? "Notifications are blocked for this app. Allow them in your phone's app settings — reminders still ring inside the app."
      : permission === "unsupported"
        ? "This browser can't show notifications. Reminders ring inside the app while it's open."
        : permission === "default" && on
          ? "Tap Turn on again to allow notifications."
          : null;

  return (
    <div className="panel stack gap-3">
      <h3 style={{ fontSize: "var(--fs-title)" }}>Reminders</h3>

      <div className="setting-row">
        <div className="stack gap-1">
          <span style={{ fontWeight: 600 }}>{on ? "On" : "Off"}</span>
          <span className="meta">A notification and a chime when an event or due date comes round.</span>
        </div>
        <button
          className={`switch ${on ? "is-on" : ""}`}
          role="switch"
          aria-checked={on}
          aria-label="Reminders"
          onClick={() => (on ? setPrefs({ enabled: false }) : enable())}
        >
          <span className="switch-knob" />
        </button>
      </div>
      {permissionNote && <p className="meta">{permissionNote}</p>}
      {on && permission === "default" && (
        <button className="btn btn-secondary btn-block" onClick={enable}>Allow notifications</button>
      )}

      {on && (
        <>
          <div className="setting-row">
            <div className="stack gap-1">
              <span style={{ fontWeight: 600 }}>Sound</span>
              <span className="meta">Chime until you answer it.</span>
            </div>
            <button
              className={`switch ${prefs.sound ? "is-on" : ""}`}
              role="switch"
              aria-checked={prefs.sound}
              aria-label="Sound"
              onClick={() => setPrefs({ sound: !prefs.sound })}
            >
              <span className="switch-knob" />
            </button>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="remind-default-lead">New timed events remind me</label>
            <select id="remind-default-lead" className="input" value={prefs.defaultLead}
              onChange={(e) => setPrefs({ defaultLead: Number(e.target.value) })}>
              {LEAD_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="remind-default-hour">Due dates without a time ring at</label>
            <select id="remind-default-hour" className="input" value={prefs.defaultHour}
              onChange={(e) => setPrefs({ defaultHour: Number(e.target.value) })}>
              {HOURS.map((h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
            </select>
          </div>

          <button className="btn btn-ghost btn-block" onClick={test}>Send a test reminder</button>

          <p className="meta">
            Reminders work while the journal is open or still in your recent apps. If your phone closes it to
            save battery, anything you missed shows the next time you open it.
          </p>
        </>
      )}
    </div>
  );
}
