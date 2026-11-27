import { useEffect, useRef } from "react";
import { formatTimeShort } from "../lib/dates";

// Ringing and missed reminders. Sits above everything, in the thumb zone,
// with one big primary action per reminder.
export function AlarmSheet({ alarms, entries, onDone, onSnooze, onDismiss, onDismissAll }) {
  const firstButton = useRef(null);
  const ringing = alarms.some((a) => !a.missed);

  useEffect(() => {
    firstButton.current?.focus();
  }, [alarms.length]);

  if (!alarms.length) return null;

  const byId = new Map(entries.map((e) => [e.id, e]));

  return (
    <div className="scrim alarm-scrim" role="alertdialog" aria-modal="true" aria-labelledby="alarm-title">
      <div className="sheet alarm-sheet">
        <div className="sheet-grip" aria-hidden="true" />
        <div className="row spread gap-2">
          <p className="eyebrow" id="alarm-title">
            {ringing ? <span className="alarm-bell" aria-hidden="true">⏰</span> : null}
            {ringing ? "Reminder" : "While you were away"}
          </p>
          {alarms.length > 1 && (
            <button className="btn btn-ghost" onClick={onDismissAll}>Dismiss all</button>
          )}
        </div>
        <ul className="stack gap-3 alarm-list">
          {alarms.map((alarm, i) => {
            const entry = alarm.test ? { text: "Test reminder", type: "event" } : byId.get(alarm.entryId);
            if (!entry) return null;
            const when = entry.type === "event" && entry.eventTime
              ? formatTimeShort(entry.eventTime)
              : alarm.test ? "Now" : "Due today";
            const canComplete = !alarm.test && entry.type !== "event" && entry.type !== "note";
            return (
              <li key={alarm.key} className="alarm-card" data-type={entry.type} data-missed={alarm.missed || undefined}>
                <p className="meta">{alarm.missed ? `Missed · ${when}` : when}{entry.eventLocation ? ` · ${entry.eventLocation}` : ""}</p>
                <p className="alarm-text">{entry.text}</p>
                <div className="alarm-actions">
                  {!alarm.test && (
                    <button className="btn btn-secondary" onClick={() => onSnooze(alarm)} aria-label="Snooze 10 minutes">Snooze 10m</button>
                  )}
                  {canComplete ? (
                    <button ref={i === 0 ? firstButton : null} className="btn btn-primary" onClick={() => { onDone(entry); onDismiss(alarm.key); }}>
                      Mark done
                    </button>
                  ) : (
                    <button ref={i === 0 ? firstButton : null} className="btn btn-primary" onClick={() => onDismiss(alarm.key)}>
                      {alarm.missed ? "Got it" : "Dismiss"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
