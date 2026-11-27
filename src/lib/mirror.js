// A second copy of the journal in IndexedDB. localStorage stays the working
// copy (synchronous, and other tabs hear about changes); this one exists for
// the day it goes missing or can't be read.
const DB = "marginalia";
const STORE = "mirror";
const KEY = "journal";

function open() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error("No IndexedDB"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function run(mode, fn) {
  return open().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => { db.close(); resolve(req?.result); };
        tx.onerror = () => { db.close(); reject(tx.error); };
      })
  );
}

export function writeMirror(journal) {
  return run("readwrite", (s) => s.put({ ...journal, mirroredAt: Date.now() }, KEY)).catch(() => {});
}

export function readMirror() {
  return run("readonly", (s) => s.get(KEY)).catch(() => null);
}

// Only restore when the working copy has nothing — empty or unreadable — and
// the mirror has something. Never trade a journal for an older one.
export function shouldRestore(stored, mirror) {
  if (!mirror || !Array.isArray(mirror.entries) || mirror.entries.length === 0) return false;
  return stored.entries.length === 0;
}

// Never mirror an empty journal: that would erase the one copy a wiped
// localStorage could be rebuilt from.
export function shouldMirror(entries, readonly) {
  return !readonly && entries.length > 0;
}
