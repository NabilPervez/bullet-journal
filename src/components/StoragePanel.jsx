import { useEffect, useState } from "react";
import { formatBytes, requestPersist, storageStatus } from "../lib/persist";

// Whether the browser has promised to keep the journal. On Android an
// unpersisted origin can be cleared to free space without asking.
export function StoragePanel() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let live = true;
    storageStatus().then((s) => live && setStatus(s));
    return () => { live = false; };
  }, []);

  async function protect() {
    await requestPersist();
    setStatus(await storageStatus());
  }

  if (!status) return null;

  return (
    <div className="panel stack gap-3">
      <h3 style={{ fontSize: "var(--fs-title)" }}>Storage</h3>
      {!status.supported ? (
        <p className="meta">This browser doesn't report storage protection. Export a copy now and then.</p>
      ) : (
        <>
          <div className="setting-row">
            <div className="stack gap-1">
              <span style={{ fontWeight: 600 }}>{status.persisted ? "Protected" : "Not protected"}</span>
              <span className="meta">
                {status.persisted
                  ? "The browser won't clear your journal to free up space."
                  : "The browser may clear your journal if the phone runs low on space."}
              </span>
            </div>
            <span className={`status-dot ${status.persisted ? "is-ok" : "is-warn"}`} aria-hidden="true" />
          </div>
          {status.usage != null && (
            <p className="meta">Using {formatBytes(status.usage)} on this device.</p>
          )}
          {!status.persisted && (
            <button className="btn btn-secondary btn-block" onClick={protect}>Protect my journal</button>
          )}
        </>
      )}
    </div>
  );
}
