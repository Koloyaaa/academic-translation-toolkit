// A tab's localStorage cache can lag behind a write even after a Web Lock
// changes hands. Keep just a revision number (no user data) in IndexedDB.
function openHistoryRevisions() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("babel-history", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("revisions");
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("History coordination blocked"));
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
  }).catch(() => null);
}

class ChatHistoryStore {
  constructor() {
    this.conversationsKey = "foreign-translator-conversations-v1";
    this.foldersKey = "foreign-translator-conversation-folders-v1";
    this.database = openHistoryRevisions();
    this.accept(this.read());
    this.pending = null;
    this.queue = Promise.resolve();
  }

  accept(snapshot) {
    this.snapshot = snapshot;
    this.revision = this.transaction().catch(() => null);
  }

  async transaction(write = null) {
    const db = await this.database;
    if (!db) return write ? write(null) : null;
    return new Promise((resolve, reject) => {
      const tx = db.transaction("revisions", write ? "readwrite" : "readonly");
      const store = tx.objectStore("revisions");
      const request = store.get("history");
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error);
      request.onsuccess = () => {
        try {
          const revision = request.result ?? 0;
          result = write ? write(revision) : revision;
          if (write && result) store.put(revision + 1, "history");
        } catch (error) {
          tx.abort();
          reject(error);
        }
      };
    });
  }

  read() {
    try {
      return {
        conversations: localStorage.getItem(this.conversationsKey),
        folders: localStorage.getItem(this.foldersKey),
      };
    } catch {
      return null;
    }
  }

  matches(current) {
    return current && this.snapshot &&
      current.conversations === this.snapshot.conversations && current.folders === this.snapshot.folders;
  }

  async save(changes, { importing = false } = {}) {
    // A failed import must never join the next ordinary save.
    const expected = this.snapshot;
    const update = importing ? changes : { ...this.pending, ...changes };
    if (!importing) this.pending = update;

    const commit = (revision) => {
      const current = this.read();
      if (!current || !this.snapshot) throw new Error("Cannot read browser history storage");
      if (!this.matches(current)) return false;
      // A backup was merged and confirmed against one particular view of both lists.
      if (importing && (this.pending || expected !== this.snapshot)) return false;

      const next = { ...current, ...update };
      const foldersChanged = next.folders !== current.folders;
      // No change means no storage event for peers. Keep their revision valid.
      if (!foldersChanged && next.conversations === current.conversations) return null;
      if (foldersChanged) localStorage.setItem(this.foldersKey, next.folders);
      try {
        if (next.conversations !== current.conversations) {
          localStorage.setItem(this.conversationsKey, next.conversations);
        }
      } catch (error) {
        if (foldersChanged && localStorage.getItem(this.foldersKey) === next.folders) {
          if (current.folders === null) localStorage.removeItem(this.foldersKey);
          else localStorage.setItem(this.foldersKey, current.folders);
        }
        throw error;
      }
      this.snapshot = next;
      this.revision = Promise.resolve(revision === null ? null : revision + 1);
      return true;
    };

    const saveIfCurrent = async () => {
      const seen = await this.revision;
      const result = await this.transaction((revision) => seen === revision && commit(revision));
      if (result === false) return false;
      if (this.pending === update) this.pending = null;
      return true;
    };
    if (navigator.locks) return navigator.locks.request("babel-chat-history", saveIfCurrent);
    // Preserve the order of consecutive edits in this tab without Web Locks.
    const saved = this.queue.then(saveIfCurrent);
    this.queue = saved.catch(() => {});
    return saved;
  }
}
