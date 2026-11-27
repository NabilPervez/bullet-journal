import { useRegisterSW } from "virtual:pwa-register/react";

// A new version is waiting. Ask before swapping it in, so a half-written entry
// is never lost to a surprise reload.
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div role="status" aria-live="polite" className="toast toast-top">
      <span className="grow" style={{ fontSize: "var(--fs-meta)", lineHeight: 1.35 }}>
        A new version of the journal is ready.
      </span>
      <button className="btn btn-ghost" onClick={() => setNeedRefresh(false)}>Later</button>
      <button className="btn btn-primary" onClick={() => updateServiceWorker(true)}>Reload</button>
    </div>
  );
}
