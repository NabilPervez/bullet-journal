import { useCallback, useMemo, useState } from "react";
import { isInbox } from "../lib/inbox";
import { SLOT_MINUTES } from "../lib/constants";
import { useDragSession } from "../hooks/useDragSession";
import { useIsCompact } from "../hooks/useViewport";
import { Journal } from "./Journal";
import { DayAgenda } from "./DayAgenda";
import { DragGhost } from "./DragGhost";
import { SchedulePicker } from "./SchedulePicker";

export function DailyLogPage({
  entries,
  blocks,
  addEntry,
  toggleEntryDone,
  deleteEntry,
  updateEntry,
  dropEntry,
  scheduleEntry,
  unscheduleBlock,
  resizeBlock,
  moveBlock,
  inboxCount = 0,
  onOpenInbox,
  initialPane = "log",
}) {
  const [dayOffset, setDayOffset] = useState(0);
  const [pickerEntry, setPickerEntry] = useState(null);
  const [pane, setPane] = useState(initialPane);
  const compact = useIsCompact();
  // Unsorted dumps wait in the Inbox, not in today's log.
  const logged = useMemo(() => entries.filter((e) => !isInbox(e)), [entries]);

  const handleDrop = useCallback(
    ({ payload, date, slotIndex }) => {
      const startMinute = slotIndex * SLOT_MINUTES;
      if (payload.kind === "block") {
        moveBlock(payload.block, date, startMinute);
      } else {
        scheduleEntry(payload.entry, date, startMinute, SLOT_MINUTES);
      }
    },
    [moveBlock, scheduleEntry]
  );

  const { drag, startDrag } = useDragSession(handleDrop);

  const startEntryDrag = useCallback(
    (event, entry) => startDrag(event, { kind: "entry", entry }, entry.text),
    [startDrag]
  );

  const journal = (
    <Journal
      entries={logged}
      addEntry={addEntry}
      toggleEntryDone={toggleEntryDone}
      deleteEntry={deleteEntry}
      updateEntry={updateEntry}
      dropEntry={dropEntry}
      draggingEntryId={drag?.payload?.kind === "entry" ? drag.payload.entry.id : null}
      onStartDrag={compact ? undefined : startEntryDrag}
      onSchedule={setPickerEntry}
      showComposer={!compact}
    />
  );

  const agenda = (
    <DayAgenda
      entries={entries}
      blocks={blocks}
      unscheduleBlock={unscheduleBlock}
      resizeBlock={resizeBlock}
      moveBlock={moveBlock}
      addEntry={addEntry}
      drag={drag}
      startDrag={startDrag}
      dayOffset={dayOffset}
      setDayOffset={setDayOffset}
      compact={compact}
      scheduleEntry={scheduleEntry}
    />
  );

  const inboxCard = inboxCount > 0 && onOpenInbox && (
    <button className="inbox-card" onClick={onOpenInbox}>
      <span className="inbox-card-count">{inboxCount}</span>
      <span className="grow stack">
        <strong>in your Inbox</strong>
        <span style={{ fontSize: "var(--fs-meta)" }}>Give each a day and a home</span>
      </span>
      <span style={{ fontWeight: 700 }}>Sort →</span>
    </button>
  );

  return (
    <>
      {inboxCard && <div style={{ marginBottom: "var(--s4)" }}>{inboxCard}</div>}
      {/* Side by side there is room for both. On a phone, stacking them put
          the schedule below every entry in the journal. */}
      {compact ? (
        <div className="stack gap-5">
          <div className="seg" role="tablist" aria-label="Daily log">
            {[
              ["log", "Log"],
              ["schedule", "Schedule"],
            ].map(([id, label]) => (
              <button
                key={id}
                role="tab"
                className="seg-item"
                aria-selected={pane === id}
                onClick={() => setPane(id)}
              >
                {label}
              </button>
            ))}
          </div>
          {pane === "log" ? journal : agenda}
        </div>
      ) : (
        <div className="grid-daily">
          {journal}
          {agenda}
        </div>
      )}

      <DragGhost drag={drag} />
      {pickerEntry && (
        <SchedulePicker
          entry={pickerEntry}
          blocks={blocks}
          onPick={(date, startMinute) => {
            scheduleEntry(pickerEntry, date, startMinute, SLOT_MINUTES);
            setPickerEntry(null);
          }}
          onClose={() => setPickerEntry(null)}
        />
      )}
    </>
  );
}
