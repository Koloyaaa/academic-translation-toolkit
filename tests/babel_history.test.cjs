// node --test tests/babel_history.test.cjs
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const script = readFileSync(join(__dirname, "../babel/web/history.js"), "utf8");

function browser() {
  const data = new Map();
  const localStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
  const navigator = {};
  const Store = vm.runInNewContext(script + "\nChatHistoryStore", { localStorage, navigator });
  return { data, localStorage, navigator, Store };
}

test("a delayed storage event cannot make a stale tab overwrite either list", async () => {
  const { Store, data } = browser();
  const first = new Store();
  const stale = new Store();
  assert.ok(await first.save({ conversations: '["one"]' }));
  assert.equal(await stale.save({ folders: '["old"]' }), false);
  assert.equal(await stale.save({ conversations: '["two"]' }), false);
  assert.equal(data.get(first.conversationsKey), '["one"]');
  assert.equal(data.has(first.foldersKey), false);
  assert.equal(stale.pending.conversations, '["two"]');
});

test("compare again inside the lock, even after the backup confirmation", async () => {
  const { Store, navigator, data } = browser();
  const tab = new Store();
  let commit;
  navigator.locks = { request(name, callback) { return new Promise((resolve) => {
    commit = () => resolve(callback());
  }); } };
  const result = tab.save({ conversations: "[]", folders: "[]" }, { importing: true });
  data.set(tab.foldersKey, '["external"]');
  tab.snapshot = tab.read(); // the tab even received a refresh while waiting
  commit();
  assert.equal(await result, false);
  assert.equal(data.get(tab.foldersKey), '["external"]');
  assert.equal(data.has(tab.conversationsKey), false);
  assert.equal(tab.pending, null);
});

test("rapid edits in one tab keep both changes while saves wait for the lock", async () => {
  const { Store, navigator, data } = browser();
  const tab = new Store();
  const jobs = [];
  navigator.locks = { request(name, callback) { return new Promise((resolve) => {
    jobs.push(() => resolve(callback()));
  }); } };
  const first = tab.save({ conversations: '["A"]' });
  const second = tab.save({ folders: '["B"]' });
  jobs.shift()();
  assert.ok(await first);
  assert.ok(tab.pending);
  jobs.shift()();
  assert.ok(await second);
  assert.equal(tab.pending, null);
  assert.equal(data.get(tab.conversationsKey), '["A"]');
  assert.equal(data.get(tab.foldersKey), '["B"]');
});

test("a failed import restores the original folder value and is never retried by an edit", async () => {
  for (const folders of [null, "[]", '["old"]']) {
    const { Store, localStorage, data } = browser();
    if (folders !== null) data.set("foreign-translator-conversation-folders-v1", folders);
    const tab = new Store();
    const set = localStorage.setItem;
    localStorage.setItem = (key, value) => {
      if (key === tab.conversationsKey) throw new Error("quota");
      set(key, value);
    };
    await assert.rejects(tab.save({ folders: '["import"]', conversations: '["import"]' },
      { importing: true }), /quota/);
    assert.equal(localStorage.getItem(tab.foldersKey), folders);
    assert.equal(tab.pending, null);
    localStorage.setItem = set;
    assert.ok(await tab.save({ conversations: '["edit"]' }));
    assert.equal(localStorage.getItem(tab.foldersKey), folders);
    assert.equal(data.get(tab.conversationsKey), '["edit"]');
  }
});

test("a clear in another tab does not resurrect deleted history", async () => {
  const { Store, data } = browser();
  const tab = new Store();
  assert.ok(await tab.save({ conversations: '["before"]', folders: "[]" }));
  data.clear();
  assert.equal(await tab.save({ conversations: '["after"]' }), false);
  assert.equal(data.size, 0);
});

test("failure to read storage must not be treated as an empty history", async () => {
  const { Store, localStorage, data } = browser();
  const get = localStorage.getItem;
  localStorage.getItem = () => { throw new Error("unavailable"); };
  const tab = new Store();
  localStorage.getItem = get;
  data.set(tab.conversationsKey, '["existing"]');
  await assert.rejects(tab.save({ conversations: "[]" }));
  assert.equal(data.get(tab.conversationsKey), '["existing"]');
});

test("a stale browser cache cannot overwrite a newer revision", async () => {
  const { Store, data } = browser();
  const tab = new Store();
  // The other tab has committed, but neither the value nor the storage event has arrived.
  tab.revision = Promise.resolve(4);
  tab.transaction = async (write) => write(5);
  assert.ok(tab.matches(tab.read()));
  assert.equal(await tab.save({ conversations: '["mine"]' }), false);
  assert.equal(data.size, 0);
  assert.ok(tab.pending);
});

test("identical writes keep the revision, including consecutive local edits without Web Locks", async () => {
  const { Store, data } = browser();
  const tab = new Store();
  let revision = 0;
  tab.revision = Promise.resolve(revision);
  tab.transaction = async (write) => {
    const result = write(revision);
    if (result) revision++;
    return result;
  };
  const first = tab.save({ folders: "[]" });
  const second = tab.save({ conversations: '["one"]' });
  assert.ok(await first);
  assert.ok(await second);
  assert.equal(revision, 2);
  assert.ok(await tab.save({ conversations: '["one"]' }));
  assert.equal(revision, 2);
  assert.equal(data.get(tab.conversationsKey), '["one"]');
  assert.equal(tab.pending, null);
});
