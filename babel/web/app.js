const configForm = document.querySelector("#config-form");
const authScreen = document.querySelector("#auth-screen");
const appFrame = document.querySelector("#app-frame");
const connectButton = document.querySelector("#connect-button");
const connectError = document.querySelector("#connect-error");
const rememberInput = document.querySelector("#remember-user");
const rememberStatus = document.querySelector("#remember-status");
const clearSavedLoginButton = document.querySelector("#clear-saved-login");
const contextNote = document.querySelector("#context-note");
const maxHistoryTurns = 9;
const cancelSettings = document.querySelector("#cancel-settings");
const providerInput = document.querySelector("#provider");
const customProviderField = document.querySelector("#custom-provider-field");
const customProviderInput = document.querySelector("#custom-provider");
const protocolInput = document.querySelector("#protocol");
const apiKeyInput = document.querySelector("#api-key");
const apiKeyLabel = document.querySelector("#api-key-label");
const apiKeyHelp = document.querySelector("#api-key-help");
const apiUrlInput = document.querySelector("#api-url");
const apiUrlHelp = document.querySelector("#api-url-help");
const connectionNote = document.querySelector("#connection-note");
const chatInput = document.querySelector("#chat-input");
const chatFileInput = document.querySelector("#chat-file-input");
const attachFileButton = document.querySelector("#attach-file-button");
const chatAttachment = document.querySelector("#chat-attachment");
const chatAttachmentName = document.querySelector("#chat-attachment-name");
const removeChatAttachment = document.querySelector("#remove-chat-attachment");
const chatForm = document.querySelector("#chat-form");
const sendButton = document.querySelector("#send-button");
const webSearchToggle = document.querySelector("#web-search-toggle");
const searchToggleLabel = document.querySelector("#search-toggle-label");
const learningModeInput = document.querySelector("#learning-mode");
const thinkingEffortInput = document.querySelector("#thinking-effort");
const thinkingEffortValue = document.querySelector("#thinking-effort-value");
const thinkingEffortSupport = document.querySelector("#thinking-effort-support");
const answerDetailInput = document.querySelector("#answer-detail");
const answerDetailValue = document.querySelector("#answer-detail-value");
const learningModeButtons = Array.from(document.querySelectorAll("[data-learning-mode]"));
const messageList = document.querySelector("#message-list");
const welcomePanel = document.querySelector("#welcome-panel");
const learningModeHint = document.querySelector("#learning-mode-hint");
const conversationList = document.querySelector("#conversation-list");
const conversationSearchInput = document.querySelector("#conversation-search-input");
const managerConversationList = document.querySelector("#manager-conversation-list");
const conversationManager = document.querySelector("#conversation-manager");
const importConversationsButton = document.querySelector("#import-conversations-button");
const importConversationsInput = document.querySelector("#import-conversations-input");
const renameConversationDialog = document.querySelector("#rename-conversation-dialog");
const renameConversationInput = document.querySelector("#rename-conversation-input");
const folderNameDialog = document.querySelector("#folder-name-dialog");
const folderNameForm = document.querySelector("#folder-name-form");
const folderNameInput = document.querySelector("#folder-name-input");
const folderNameTitle = document.querySelector("#folder-name-title");
const editingIndicator = document.querySelector("#editing-indicator");
const editingIndicatorLabel = document.querySelector("#editing-indicator-label");
const removeEditedAttachment = document.querySelector("#remove-edited-attachment");
const userMemoryDialog = document.querySelector("#user-memory-dialog");
const userMemoryForm = document.querySelector("#user-memory-form");
const userMemoryText = document.querySelector("#user-memory-text");
const useUserMemoryInput = document.querySelector("#use-user-memory");
const userMemoryCount = document.querySelector("#user-memory-count");
const userMemoryStatus = document.querySelector("#memory-save-status");
const memoryState = document.querySelector("#memory-state");
const actionMenu = document.querySelector("#conversation-action-menu");
const actionFeedback = document.querySelector("#action-feedback");
const sidebarToggle = document.querySelector("#toggle-sidebar");
const messageOutline = document.querySelector("#message-outline");
const outlineList = document.querySelector("#outline-list");
const workspace = document.querySelector(".workspace");
const skillTierInput = document.querySelector("#skill-tier");
const tierDescription = document.querySelector("#tier-description");
const sourceFileInput = document.querySelector("#source-file");
const sourceTypeHelp = document.querySelector("#source-type-help");
const completeHandoutInput = document.querySelector("#complete-handout");
const pptxFormatOption = document.querySelector("#pptx-format-option");
const includeImagesOption = document.querySelector(".include-images-option");
const rememberedConfigKey = "foreign-translator-remembered-login";
const userMemoryStorageKey = "foreign-translator-learning-memory-v1";
const sidebarCollapsedStorageKey = "foreign-translator-sidebar-collapsed-v1";
const translationPreferencesStorageKey = "foreign-translator-preferences-v1";
if (typeof actionMenu.showPopover !== "function") actionMenu.hidden = true;
let activeConfig = null;
let connectionNeedsValidation = false;
let suggestedApiUrl = "";
let credentialTargetChanged = false;
let pendingChatFile = null;
let busy = false;
let activeChatController = null;
const historyStore = new ChatHistoryStore();
let historyConflict = false;
let historyCaution = "";
let folders = loadFolders(historyStore.snapshot?.folders);
let conversations = loadConversations(historyStore.snapshot?.conversations, folders);
let activeConversationId = null;
let conversationTurns = [];
let pendingChatFolderId = null;
let editingTurnId = null;
let editingAttachmentContext = "";
let editingAttachmentName = "";
let renamingConversationId = null;
let renamingFolderId = null;
let draggedConversationId = null;
let actionFeedbackTimer = null;
let outlineUpdateFrame = 0;
let contextMenuTrigger = null;
let userMemory = loadUserMemory();
const thinkingEfforts = ["none", "low", "high", "max"];
const thinkingLabels = ["关闭", "低", "标准", "深入"];
const answerDetailLevels = ["brief", "standard", "detailed", "comprehensive"];
const answerDetailLabels = ["简要", "标准", "详细", "深入"];

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadFolders(raw) {
  try {
    const saved = JSON.parse(raw || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) => item && typeof item.id === "string").map((item) => ({
      id: item.id,
      name: typeof item.name === "string" ? item.name : "新分类",
      collapsed: Boolean(item.collapsed),
      createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

function loadConversations(raw, availableFolders) {
  try {
    const saved = JSON.parse(raw || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) => item && typeof item.id === "string" && Array.isArray(item.turns)).map((item) => ({
      id: item.id,
      title: typeof item.title === "string" ? item.title : "新对话",
      titleEdited: Boolean(item.titleEdited),
      folderId: typeof item.folderId === "string" && availableFolders.some((folder) => folder.id === item.folderId) ? item.folderId : null,
      createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
      updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date().toISOString(),
      turns: item.turns.filter((turn) => turn && typeof turn === "object" && typeof turn.userText === "string" && typeof turn.assistantText === "string").map((turn) => ({
        id: typeof turn.id === "string" ? turn.id : createId(),
        userText: turn.userText,
        modelUserContent: typeof turn.modelUserContent === "string" ? turn.modelUserContent : turn.userText,
        attachmentName: typeof turn.attachmentName === "string" ? turn.attachmentName : "",
        attachmentContext: typeof turn.attachmentContext === "string" ? turn.attachmentContext : "",
        assistantText: turn.assistantText,
        sources: Array.isArray(turn.sources) ? turn.sources : [],
        searched: Boolean(turn.searched),
        searchFailed: turn.searchFailed === true,
        createdAt: typeof turn.createdAt === "string" ? turn.createdAt : new Date().toISOString(),
      })),
    })).sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  } catch {
    return [];
  }
}

function loadUserMemory() {
  try {
    const saved = JSON.parse(localStorage.getItem(userMemoryStorageKey) || "null");
    if (!saved || typeof saved !== "object") return { text: "", enabled: false };
    return {
      text: typeof saved.text === "string" ? saved.text.slice(0, 3000) : "",
      enabled: Boolean(saved.enabled),
    };
  } catch {
    return { text: "", enabled: false };
  }
}

function updateMemoryState() {
  memoryState.textContent = userMemory.enabled ? "手动管理 · 已开启跨对话参考" : userMemory.text ? "手动管理 · 已保存，未启用" : "手动管理 · 未设置";
}

function updateContextNote(turns = conversationTurns) {
  const hasLongMessage = turns.some((turn) =>
    (turn.modelUserContent || turn.userText).length > 24000 || turn.assistantText.length > 24000);
  const limit = `每次发送当前提问和最近最多 ${maxHistoryTurns} 轮完整问答，单条最多 24,000 字符。`;
  contextNote.textContent = turns.length > maxHistoryTurns || hasLongMessage
    ? `对话较长，较早消息或超长内容可能不会发送给模型。${limit}`
    : limit;
}

function syncUserMemoryCount() {
  userMemoryCount.textContent = `${userMemoryText.value.length} / 3000`;
}

function warnBeforeLosingHistory(event) {
  event.preventDefault();
  event.returnValue = true;
}

function showHistoryWarning(message) {
  for (const warning of document.querySelectorAll("[data-history-warning]")) {
    warning.textContent = message || historyCaution;
    warning.parentElement.hidden = !warning.textContent;
  }
  document.querySelector("#history-storage-note").textContent = message || historyCaution || "对话保存在本机浏览器";
  if (message) window.addEventListener("beforeunload", warnBeforeLosingHistory);
  else window.removeEventListener("beforeunload", warnBeforeLosingHistory);
}

function pauseHistory() {
  historyConflict = true;
  closeContextMenu();
  document.querySelector("#new-conversation-button").disabled = true;
  document.querySelector("#new-folder-button").disabled = true;
  for (const dialog of [renameConversationDialog, folderNameDialog]) {
    dialog.querySelector('button[type="submit"]').disabled = true;
  }
  showHistoryWarning("其他标签页已更新记录，本页已暂停保存。请先导出备份、另存草稿，再刷新。");
  updateSendState();
}

function syncHistory() {
  const latest = historyStore.read();
  if (historyConflict || !latest || historyStore.matches(latest)) return;
  if (historyStore.pending || renameConversationDialog.open || folderNameDialog.open) {
    pauseHistory();
    return;
  }

  const nextFolders = loadFolders(latest.folders);
  const nextConversations = loadConversations(latest.conversations, nextFolders);
  const active = nextConversations.find((item) => item.id === activeConversationId);
  const changed = activeConversationId && (!active || JSON.stringify(active.turns) !== JSON.stringify(conversationTurns));
  if (changed && (busy || editingTurnId || pendingChatFile || chatInput.value)) {
    pauseHistory();
    return;
  }

  historyStore.accept(latest);
  folders = nextFolders;
  conversations = nextConversations;
  if (changed) {
    if (!active) activeConversationId = null;
    conversationTurns = active ? active.turns : [];
    renderConversation();
    updateContextNote();
  }
  renderConversationLists();
}

historyStore.database.then((db) => {
  if (!db) {
    historyCaution = "浏览器无法协调同时保存。请只在一个标签页修改对话。";
    if (!historyConflict && !historyStore.pending) showHistoryWarning("");
  }
});

window.addEventListener("storage", (event) => {
  if (event.storageArea === localStorage &&
      (event.key === null || event.key === historyStore.conversationsKey || event.key === historyStore.foldersKey)) {
    syncHistory();
  }
});
window.addEventListener("pageshow", syncHistory);

async function saveHistory(changes) {
  renderConversationLists();
  window.addEventListener("beforeunload", warnBeforeLosingHistory);
  try {
    if (historyConflict || !(await historyStore.save(changes))) {
      pauseHistory();
      return false;
    }
    if (!historyStore.pending && !historyConflict) showHistoryWarning("");
    return true;
  } catch {
    showHistoryWarning("本页更改暂未保存。请导出备份并检查浏览器存储空间。");
    return false;
  }
}

function saveConversations(includeFolders = false) {
  conversations.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  const changes = { conversations: JSON.stringify(conversations) };
  if (includeFolders) changes.folders = JSON.stringify(folders);
  return saveHistory(changes);
}

function exportConversations() {
  const folderIds = new Set(folders.map((folder) => folder.id));
  const backup = {
    format: "babel-backup-v2",
    exportedAt: new Date().toISOString(),
    conversations: conversations.map((conversation) => sanitizeBackupConversation(conversation, folderIds)),
    folders: folders.map(sanitizeBackupFolder),
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `babel-conversations-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showActionFeedback("对话和分类已导出，不含模型密钥。备份文件包含聊天内容，请妥善保管。", 4500);
}

function saveFolders() {
  return saveHistory({ folders: JSON.stringify(folders) });
}

function sanitizeBackupFolder(folder) {
  if (!folder || typeof folder !== "object" || typeof folder.id !== "string" || !folder.id ||
      typeof folder.name !== "string" || !folder.name.trim()) {
    throw new Error("备份里的分类信息不完整，未导入任何数据。");
  }
  return {
    id: folder.id,
    name: folder.name,
    collapsed: Boolean(folder.collapsed),
    createdAt: typeof folder.createdAt === "string" ? folder.createdAt : new Date().toISOString(),
  };
}

function sanitizeBackupConversation(conversation, folderIds) {
  if (!conversation || typeof conversation !== "object" || typeof conversation.id !== "string" ||
      !conversation.id || !Array.isArray(conversation.turns)) {
    throw new Error("备份里的对话信息不完整，未导入任何数据。");
  }
  return {
    id: conversation.id,
    title: typeof conversation.title === "string" ? conversation.title : "新对话",
    titleEdited: Boolean(conversation.titleEdited),
    folderId: typeof conversation.folderId === "string" && folderIds.has(conversation.folderId)
      ? conversation.folderId : null,
    createdAt: typeof conversation.createdAt === "string" ? conversation.createdAt : new Date().toISOString(),
    updatedAt: typeof conversation.updatedAt === "string" ? conversation.updatedAt : new Date().toISOString(),
    turns: conversation.turns.map((turn) => {
      if (!turn || typeof turn !== "object" || typeof turn.userText !== "string" ||
          typeof turn.assistantText !== "string") {
        throw new Error("备份里有无法读取的消息，未导入任何数据。");
      }
      return {
        id: typeof turn.id === "string" && turn.id ? turn.id : createId(),
        userText: turn.userText,
        modelUserContent: typeof turn.modelUserContent === "string" ? turn.modelUserContent : turn.userText,
        attachmentName: typeof turn.attachmentName === "string" ? turn.attachmentName : "",
        attachmentContext: typeof turn.attachmentContext === "string" ? turn.attachmentContext : "",
        assistantText: turn.assistantText,
        sources: Array.isArray(turn.sources)
          ? turn.sources.filter((source) => source && typeof source === "object" &&
            typeof source.title === "string" && typeof source.url === "string")
            .map((source) => ({ title: source.title, url: source.url }))
          : [],
        searched: Boolean(turn.searched),
        searchFailed: turn.searchFailed === true,
        createdAt: typeof turn.createdAt === "string" ? turn.createdAt : new Date().toISOString(),
      };
    }),
  };
}

function mergeConversationBackup(backup) {
  if (!backup || typeof backup !== "object" ||
      !["babel-conversations-v1", "babel-backup-v2"].includes(backup.format) ||
      !Array.isArray(backup.conversations)) {
    throw new Error("这不是可识别的 Babel 对话备份。");
  }
  const rawFolders = backup.format === "babel-backup-v2" ? backup.folders : [];
  if (!Array.isArray(rawFolders)) throw new Error("备份里的分类列表无法读取。");

  const existingFolderIds = new Set(folders.map((folder) => folder.id));
  const folderById = new Map(folders.map((folder) => [folder.id, folder]));
  const folderIdByName = new Map(folders.map((folder) => [folder.name.toLocaleLowerCase(), folder.id]));
  const importedFolderIds = new Set();
  const importedFolderIdMap = new Map();
  let folderConflicts = 0;
  for (const rawFolder of rawFolders) {
    const folder = sanitizeBackupFolder(rawFolder);
    if (importedFolderIds.has(folder.id)) throw new Error("备份里有重复的分类编号，请先检查备份文件。");
    importedFolderIds.add(folder.id);
    const matchingId = folderById.has(folder.id) ? folder.id : folderIdByName.get(folder.name.toLocaleLowerCase());
    const targetId = matchingId || folder.id;
    if (matchingId && existingFolderIds.has(matchingId)) folderConflicts += 1;
    folderIdByName.delete(folderById.get(targetId)?.name.toLocaleLowerCase());
    const mergedFolder = { ...folder, id: targetId };
    folderById.set(targetId, mergedFolder);
    folderIdByName.set(mergedFolder.name.toLocaleLowerCase(), targetId);
    importedFolderIdMap.set(folder.id, targetId);
  }

  const nextFolderIds = new Set(folderById.keys());
  const conversationById = new Map(conversations.map((conversation) => [conversation.id, conversation]));
  const existingConversationIds = new Set(conversationById.keys());
  const importedConversationIds = new Set();
  let conversationConflicts = 0;
  for (const rawConversation of backup.conversations) {
    if (!rawConversation || typeof rawConversation.id !== "string" || !rawConversation.id) {
      throw new Error("备份里有无法识别的对话，未导入任何数据。");
    }
    if (importedConversationIds.has(rawConversation.id)) {
      throw new Error("备份里有重复的对话编号，请先检查备份文件。");
    }
    importedConversationIds.add(rawConversation.id);
    const sourceFolderIds = new Set([...nextFolderIds, ...importedFolderIdMap.keys()]);
    const conversation = sanitizeBackupConversation(rawConversation, sourceFolderIds);
    if (conversation.folderId && importedFolderIdMap.has(conversation.folderId)) {
      conversation.folderId = importedFolderIdMap.get(conversation.folderId);
    }
    if (conversation.folderId && !nextFolderIds.has(conversation.folderId)) conversation.folderId = null;
    if (existingConversationIds.has(conversation.id)) conversationConflicts += 1;
    conversationById.set(conversation.id, conversation);
  }

  const mergedConversations = [...conversationById.values()]
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  return {
    folders: [...folderById.values()],
    conversations: mergedConversations,
    importedFolders: rawFolders.length,
    importedConversations: backup.conversations.length,
    folderConflicts,
    conversationConflicts,
  };
}

async function importConversationBackup(file) {
  let backup;
  try {
    backup = JSON.parse(await file.text());
  } catch {
    throw new Error("无法读取备份文件。请选择 Babel 导出的 JSON 文件。");
  }
  if (historyConflict) return;
  if (busy || historyStore.pending) throw new Error("本页还有未完成的操作，请稍后再导入。");
  const merged = mergeConversationBackup(backup);
  const conflictNote = merged.conversationConflicts || merged.folderConflicts
    ? `其中有 ${merged.conversationConflicts} 条对话、${merged.folderConflicts} 个分类与本机记录重叠，重叠内容将由备份覆盖。`
    : "";
  const confirmation = [
    `将合并 ${merged.importedConversations} 条对话和 ${merged.importedFolders} 个分类。`,
    conflictNote,
    "合并后无法一键撤销。建议先导出当前数据。是否继续？",
  ].filter(Boolean).join("\n");
  if (!window.confirm(confirmation)) return;

  if (historyConflict) return;
  let saved;
  try {
    saved = await historyStore.save({
      folders: JSON.stringify(merged.folders),
      conversations: JSON.stringify(merged.conversations),
    }, { importing: true });
  } catch {
    throw new Error("本机存储不可用或空间不足，备份没有导入。请先导出或清理空间后重试。");
  }
  if (!saved) {
    pauseHistory();
    return;
  }

  folders = merged.folders;
  conversations = merged.conversations;
  if (activeConversationId) {
    const activeConversation = conversations.find((conversation) => conversation.id === activeConversationId);
    if (activeConversation) {
      conversationTurns = activeConversation.turns;
      renderConversation();
    }
  }
  renderConversationLists();
  updateContextNote();
  showActionFeedback(`备份已合并，新增或更新 ${merged.importedConversations} 条对话、${merged.importedFolders} 个分类。`, 5000);
}

function titleFromMessage(message) {
  const title = String(message || "").replace(/\s+/g, " ").trim();
  return title.length > 34 ? `${title.slice(0, 34)}…` : title || "新对话";
}

const iconMarkup = {
  ellipsis: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 7.5h7l2 2h8v9.2a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8V7.5Z"/></svg>',
  folderOpen: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 7.5h7l2 2h8v9.2a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8V7.5Z"/><path d="m5.5 12 1.2 5h11.8"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8" y="8" width="11" height="12" rx="1.5"/><path d="M16 8V5.8A1.8 1.8 0 0 0 14.2 4H5.8A1.8 1.8 0 0 0 4 5.8v9.4A1.8 1.8 0 0 0 5.8 17H8"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 16.5-.8 4.3 4.3-.8L19 8.5 15.5 5 4 16.5Z"/><path d="m13.8 6.7 3.5 3.5"/></svg>',
  retract: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 7 4.5 11.5 9 16"/><path d="M5 11.5h8.5a6 6 0 0 1 6 6"/></svg>',
  regenerate: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 8.5A7.5 7.5 0 0 0 5.8 6L4 8"/><path d="M4 4.5V8h3.5"/><path d="M5 15.5A7.5 7.5 0 0 0 18.2 18l1.8-2"/><path d="M20 19.5V16h-3.5"/></svg>',
};

function createIconButton(className, actionAttribute, action, id, label, icon) {
  const button = document.createElement("button");
  button.className = className;
  button.type = "button";
  button.dataset[actionAttribute] = action;
  if (actionAttribute === "conversationAction") button.dataset.conversationId = id;
  else if (actionAttribute === "folderAction") button.dataset.folderId = id;
  else if (actionAttribute === "messageAction") button.dataset.turnId = id;
  button.setAttribute("aria-label", label);
  button.innerHTML = iconMarkup[icon];
  return button;
}

function createConversationEntry(conversation) {
  const item = document.createElement("div");
  item.className = `conversation-entry${conversation.id === activeConversationId ? " is-active" : ""}`;
  item.dataset.conversationId = conversation.id;
  item.draggable = true;
  const openButton = document.createElement("button");
  openButton.className = "conversation-open-button";
  openButton.type = "button";
  openButton.dataset.conversationAction = "open";
  openButton.dataset.conversationId = conversation.id;
  openButton.textContent = conversation.title || "新对话";
  openButton.title = conversation.title || "新对话";
  const actions = document.createElement("div");
  actions.className = "conversation-entry-actions";
  actions.append(createIconButton("conversation-action-button", "conversationAction", "menu", conversation.id, "更多操作", "ellipsis"));
  item.append(openButton, actions);
  return item;
}

function createFolderGroup(folder, sorted, searching = false) {
  const group = document.createElement("section");
  group.className = "folder-group";
  const heading = document.createElement("div");
  heading.className = "folder-heading";
  heading.dataset.folderId = folder.id;
  const toggle = document.createElement("button");
  toggle.className = "folder-toggle";
  toggle.type = "button";
  toggle.dataset.folderAction = "toggle";
  toggle.dataset.folderId = folder.id;
  toggle.setAttribute("aria-expanded", String(!folder.collapsed || searching));
  toggle.insertAdjacentHTML("beforeend", iconMarkup[folder.collapsed ? "folder" : "folderOpen"]);
  const name = document.createElement("span");
  name.className = "folder-name";
  name.textContent = folder.name;
  const count = document.createElement("span");
  count.className = "folder-count";
  const items = sorted.filter((item) => item.folderId === folder.id);
  count.textContent = String(items.length);
  toggle.append(name, count);
  const actions = document.createElement("div");
  actions.className = "folder-actions";
  actions.append(createIconButton("folder-action-button", "folderAction", "new-conversation", folder.id, "在此分类中新建对话", "plus"));
  actions.append(createIconButton("folder-action-button", "folderAction", "menu", folder.id, "分类设置", "ellipsis"));
  heading.append(toggle, actions);
  const children = document.createElement("div");
  children.className = "folder-children";
  children.hidden = Boolean(folder.collapsed) && !searching;
  for (const conversation of items) children.append(createConversationEntry(conversation));
  if (!items.length && !searching) {
    const empty = document.createElement("p");
    empty.className = "folder-empty";
    empty.textContent = "可将对话拖到这里";
    children.append(empty);
  }
  group.append(heading, children);
  return group;
}

function renderConversationCollection(container, sorted, searching = false) {
  container.replaceChildren();
  for (const folder of folders) {
    if (searching && !sorted.some((item) => item.folderId === folder.id)) continue;
    container.append(createFolderGroup(folder, sorted, searching));
  }
  const unfiled = sorted.filter((item) => !item.folderId);
  for (const item of unfiled) container.append(createConversationEntry(item));
  if (!sorted.length) {
    const empty = document.createElement("p");
    empty.className = "history-empty";
    empty.textContent = searching ? "没有找到相关对话" : "还没有保存的对话";
    container.append(empty);
  }
}

function renderConversationLists() {
  if (!conversationList || !managerConversationList) return;
  const sorted = [...conversations].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  const query = conversationSearchInput.value.trim().toLocaleLowerCase();
  const matching = query
    ? sorted.filter((item) => [item.title, ...item.turns.flatMap((turn) => [turn.userText, turn.assistantText])].join("\n").toLocaleLowerCase().includes(query))
    : sorted;
  document.querySelector("#conversation-count").textContent = String(sorted.length);
  renderConversationCollection(conversationList, matching, Boolean(query));
  renderConversationCollection(managerConversationList, matching, Boolean(query));
}

function showActionFeedback(message, duration = 1800) {
  if (!actionFeedback) return;
  actionFeedback.textContent = message;
  actionFeedback.classList.add("is-visible");
  clearTimeout(actionFeedbackTimer);
  actionFeedbackTimer = setTimeout(() => actionFeedback.classList.remove("is-visible"), duration);
}

function appendContextMenuItem(label, icon, action, values = {}, danger = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("role", "menuitem");
  button.dataset.contextAction = action;
  for (const [key, value] of Object.entries(values)) button.dataset[key] = value ?? "";
  if (danger) button.classList.add("is-danger");
  if (icon && iconMarkup[icon]) button.insertAdjacentHTML("beforeend", iconMarkup[icon]);
  const text = document.createElement("span");
  text.textContent = label;
  button.append(text);
  actionMenu.append(button);
  return button;
}

function appendContextSeparator() {
  const separator = document.createElement("div");
  separator.className = "context-menu-separator";
  separator.setAttribute("role", "separator");
  actionMenu.append(separator);
}

function appendContextHeading(label) {
  const heading = document.createElement("div");
  heading.className = "context-menu-heading";
  heading.textContent = label;
  actionMenu.append(heading);
}

function openContextMenu(trigger, type, id) {
  contextMenuTrigger = trigger;
  actionMenu.replaceChildren();
  if (type === "conversation") {
    const conversation = conversations.find((item) => item.id === id);
    if (!conversation) return;
    appendContextMenuItem("重命名", "edit", "rename-conversation", { conversationId: id });
    appendContextSeparator();
    appendContextHeading("移动到分类");
    appendContextMenuItem("未分类", "folder", "move-conversation", { conversationId: id, folderId: "" });
    for (const folder of folders) {
      appendContextMenuItem(folder.name, "folder", "move-conversation", { conversationId: id, folderId: folder.id });
    }
    appendContextSeparator();
    appendContextMenuItem("删除对话", "retract", "delete-conversation", { conversationId: id }, true);
  } else {
    const folder = folders.find((item) => item.id === id);
    if (!folder) return;
    appendContextMenuItem("重命名分类", "edit", "rename-folder", { folderId: id });
    appendContextSeparator();
    appendContextMenuItem("删除分类", "retract", "delete-folder", { folderId: id }, true);
  }
  actionMenu.style.left = "0px";
  actionMenu.style.top = "0px";
  if (typeof actionMenu.showPopover === "function") actionMenu.showPopover();
  else actionMenu.hidden = false;
  const bounds = trigger.getBoundingClientRect();
  const menuWidth = actionMenu.offsetWidth || 225;
  const menuHeight = actionMenu.offsetHeight || 120;
  const left = Math.max(8, Math.min(window.innerWidth - menuWidth - 8, bounds.right - menuWidth));
  const top = bounds.bottom + menuHeight <= window.innerHeight - 8
    ? bounds.bottom + 3
    : Math.max(8, bounds.top - menuHeight - 3);
  actionMenu.style.left = `${left}px`;
  actionMenu.style.top = `${top}px`;
  actionMenu.dataset.menuType = type;
  actionMenu.dataset.menuId = id;
  requestAnimationFrame(() => actionMenu.querySelector("button")?.focus());
}

function closeContextMenu() {
  if (typeof actionMenu.hidePopover === "function" && actionMenu.matches(":popover-open")) actionMenu.hidePopover();
  else actionMenu.hidden = true;
}

function isContextMenuOpen() {
  return typeof actionMenu.showPopover === "function" ? actionMenu.matches(":popover-open") : !actionMenu.hidden;
}

function beginFolderName(id = null) {
  if (busy) return;
  const folder = id ? folders.find((item) => item.id === id) : null;
  if (id && !folder) return;
  renamingFolderId = folder?.id || null;
  folderNameTitle.textContent = folder ? "重命名分类" : "新建分类";
  folderNameInput.value = folder?.name || "";
  document.querySelector("#folder-name-error").hidden = true;
  folderNameDialog.showModal();
  folderNameInput.focus();
}

async function assignConversationToFolder(conversationId, folderId) {
  const conversation = conversations.find((item) => item.id === conversationId);
  if (!conversation || (folderId && !folders.some((folder) => folder.id === folderId))) return;
  conversation.folderId = folderId || null;
  if (!(await saveConversations())) return;
  showActionFeedback(folderId ? "对话已移入分类。" : "对话已移出分类。");
}

async function deleteFolder(id) {
  const folder = folders.find((item) => item.id === id);
  if (!folder || busy || !window.confirm(`删除“${folder.name}”分类？其中的对话会保留在未分类列表。`)) return;
  conversations.forEach((conversation) => {
    if (conversation.folderId === id) conversation.folderId = null;
  });
  folders = folders.filter((item) => item.id !== id);
  if (!(await saveConversations(true))) return;
  showActionFeedback("分类已删除，对话仍保留在未分类列表。");
}

function handleFolderAction(event) {
  if (historyConflict) return;
  const button = event.target.closest("[data-folder-action]");
  if (!button) return;
  const { folderAction: action, folderId: id } = button.dataset;
  if (action === "toggle") {
    const folder = folders.find((item) => item.id === id);
    if (!folder) return;
    folder.collapsed = !folder.collapsed;
    saveFolders();
  } else if (action === "new-conversation") {
    closeContextMenu();
    startNewConversation(id);
  } else if (action === "menu") {
    openContextMenu(button, "folder", id);
  }
}

function handleConversationDrop(event) {
  if (!draggedConversationId || historyConflict) return;
  event.preventDefault();
  document.querySelectorAll(".folder-heading.is-drop-target").forEach((item) => item.classList.remove("is-drop-target"));
  const heading = event.target.closest(".folder-heading[data-folder-id]");
  const container = event.currentTarget;
  if (heading && container.contains(heading)) assignConversationToFolder(draggedConversationId, heading.dataset.folderId);
  else assignConversationToFolder(draggedConversationId, null);
  draggedConversationId = null;
}

function bindConversationCollection(container) {
  container.addEventListener("dragstart", (event) => {
    const item = event.target.closest(".conversation-entry[data-conversation-id]");
    if (!item) return;
    draggedConversationId = item.dataset.conversationId;
    item.classList.add("is-dragging");
    event.dataTransfer?.setData("text/plain", draggedConversationId);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
  });
  container.addEventListener("dragend", (event) => {
    event.target.closest(".conversation-entry")?.classList.remove("is-dragging");
    document.querySelectorAll(".folder-heading.is-drop-target").forEach((item) => item.classList.remove("is-drop-target"));
  });
  container.addEventListener("dragover", (event) => {
    if (!draggedConversationId) return;
    const heading = event.target.closest(".folder-heading[data-folder-id]");
    if (heading && container.contains(heading)) {
      event.preventDefault();
      heading.classList.add("is-drop-target");
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    } else if (container === conversationList && event.target === container) {
      event.preventDefault();
    }
  });
  container.addEventListener("dragleave", (event) => {
    const heading = event.target.closest(".folder-heading.is-drop-target");
    if (heading && !heading.contains(event.relatedTarget)) heading.classList.remove("is-drop-target");
  });
  container.addEventListener("drop", handleConversationDrop);
}

function renderConversation(turns = conversationTurns) {
  updateContextNote(turns);
  messageList.replaceChildren();
  welcomePanel.hidden = turns.length > 0;
  for (const turn of turns) {
    appendUserMessage(turn);
    appendAssistantMessage({
      turnId: turn.id, content: turn.assistantText, sources: turn.sources,
      searched: turn.searched, searchFailed: turn.searchFailed,
    }, false);
  }
  renderMessageOutline();
  if (turns.length) messageList.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "end" });
}

function setOutlineExpanded(expanded) {
  const isExpanded = Boolean(expanded) && !messageOutline.hidden;
  messageOutline.classList.toggle("is-expanded", isExpanded);
}

function renderMessageOutline() {
  outlineList.replaceChildren();
  const messages = Array.from(messageList.querySelectorAll(".message-row[data-message-role][id]"));
  messageOutline.hidden = !messages.length || document.querySelector("#chat-view").hidden;
  setOutlineExpanded(false);
  messages.forEach((message, index) => {
    const button = document.createElement("button");
    button.className = "outline-item";
    button.type = "button";
    button.dataset.outlineTarget = message.id;
    const number = document.createElement("span");
    number.className = "outline-index";
    number.textContent = `${index + 1}/${messages.length}`;
    const role = document.createElement("span");
    role.className = "outline-role";
    role.textContent = message.dataset.messageRole === "assistant" ? "AI" : "你";
    const text = document.createElement("span");
    text.className = "outline-text";
    const bubble = message.querySelector(".message-bubble");
    const attachment = message.querySelector(".message-attachment-label");
    const pending = message.querySelector(".typing-indicator")?.textContent;
    const fullText = (bubble?.textContent || (attachment ? `附件：${attachment.textContent}` : pending || "消息内容")).replace(/\s+/g, " ").trim();
    text.textContent = fullText || "消息内容";
    const marker = document.createElement("span");
    marker.className = "outline-marker";
    marker.setAttribute("aria-hidden", "true");
    button.setAttribute("aria-label", `跳转到第 ${index + 1} 条消息，${role.textContent}：${fullText || "消息内容"}`);
    button.title = `${role.textContent}：${fullText || "消息内容"}`;
    button.append(number, role, text, marker);
    outlineList.append(button);
  });
  updateActiveOutline();
}

function updateActiveOutline() {
  if (outlineUpdateFrame) return;
  outlineUpdateFrame = requestAnimationFrame(() => {
    outlineUpdateFrame = 0;
    const messages = Array.from(messageList.querySelectorAll(".message-row[data-message-role][id]"));
    if (!messages.length) return;
    const workspaceRect = workspace.getBoundingClientRect();
    const focusY = workspaceRect.top + Math.min(workspace.clientHeight * 0.42, 260);
    let activeMessage = messages[0];
    let closestDistance = Number.POSITIVE_INFINITY;
    for (const message of messages) {
      const rect = message.getBoundingClientRect();
      const distance = Math.abs((rect.top + rect.bottom) / 2 - focusY);
      if (distance < closestDistance) {
        activeMessage = message;
        closestDistance = distance;
      }
    }
    outlineList.querySelectorAll(".outline-item").forEach((item) => {
      const isActive = item.dataset.outlineTarget === activeMessage.id;
      item.classList.toggle("is-active", isActive);
      if (isActive) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });
  });
}

function activateConversation(id) {
  const selected = conversations.find((item) => item.id === id);
  if (!selected || busy) return;
  cancelChatEdit(false);
  setPendingChatFile(null);
  chatInput.value = "";
  chatInput.style.height = "auto";
  activeConversationId = selected.id;
  pendingChatFolderId = null;
  conversationTurns = selected.turns.map((turn) => ({ ...turn }));
  showView("chat");
  renderConversation();
  renderConversationLists();
}

async function startNewConversation(folderId = null) {
  if (busy || historyConflict) return;
  cancelChatEdit(false);
  setPendingChatFile(null);
  const now = new Date().toISOString();
  const conversation = {
    id: createId(),
    title: "新对话",
    titleEdited: false,
    folderId: folderId || null,
    createdAt: now,
    updatedAt: now,
    turns: [],
  };
  conversations.unshift(conversation);
  activeConversationId = conversation.id;
  pendingChatFolderId = null;
  conversationTurns = [];
  chatInput.value = "";
  chatInput.style.height = "auto";
  showView("chat");
  renderConversation();
  const saved = saveConversations();
  document.querySelector(".workspace").scrollTo({ top: document.querySelector(".workspace").scrollHeight, behavior: "smooth" });
  chatInput.focus();
  if (await saved) showActionFeedback("已新建对话，可以开始提问。");
}

function beginRenameConversation(id) {
  const conversation = conversations.find((item) => item.id === id);
  if (!conversation || busy) return;
  renamingConversationId = id;
  renameConversationInput.value = conversation.title;
  renameConversationDialog.showModal();
  renameConversationInput.focus();
  renameConversationInput.select();
}

function deleteConversation(id) {
  if (busy || !window.confirm("删除这段对话及其全部消息？此操作无法撤销。")) return;
  conversations = conversations.filter((item) => item.id !== id);
  if (activeConversationId === id) {
    activeConversationId = null;
    conversationTurns = [];
    cancelChatEdit(false);
    renderConversation();
  }
  saveConversations();
}

function handleConversationAction(event) {
  if (busy || historyConflict) return;
  const button = event.target.closest("[data-conversation-action]");
  if (!button) return;
  const { conversationAction: action, conversationId: id } = button.dataset;
  if (action === "open") {
    activateConversation(id);
    if (conversationManager.open) conversationManager.close();
  } else if (action === "menu") {
    openContextMenu(button, "conversation", id);
  } else if (action === "rename") {
    beginRenameConversation(id);
  } else if (action === "delete") {
    deleteConversation(id);
  }
}

function handleContextMenuAction(event) {
  if (historyConflict) return;
  const button = event.target.closest("[data-context-action]");
  if (!button) return;
  const { contextAction: action, conversationId, folderId } = button.dataset;
  closeContextMenu();
  if (action === "rename-conversation") beginRenameConversation(conversationId);
  else if (action === "delete-conversation") deleteConversation(conversationId);
  else if (action === "move-conversation") assignConversationToFolder(conversationId, folderId || null);
  else if (action === "rename-folder") beginFolderName(folderId);
  else if (action === "delete-folder") deleteFolder(folderId);
}

function copyMessageText(value) {
  const text = String(value || "");
  const fallbackCopy = () => {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (!copied) throw new Error("copy failed");
  };
  return (async () => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else fallbackCopy();
      showActionFeedback("已复制到剪贴板。");
    } catch {
      try {
        fallbackCopy();
        showActionFeedback("已复制到剪贴板。");
      } catch {
        showActionFeedback("复制失败，请检查浏览器的剪贴板权限。");
      }
    }
  })();
}

function handleMessageAction(event) {
  const button = event.target.closest("[data-message-action]");
  if (!button || busy) return;
  const turn = conversationTurns.find((item) => item.id === button.dataset.turnId);
  if (!turn) return;
  const action = button.dataset.messageAction;
  if (historyConflict && action !== "copy") return;
  if (action === "copy") {
    const role = button.closest(".message-row")?.dataset.messageRole;
    copyMessageText(role === "assistant" ? turn.assistantText : turn.userText);
  } else if (action === "edit") {
    beginEditingTurn(turn);
  } else if (action === "retract" && window.confirm("撤回后会一并删除这条提问和对应回复。是否继续？")) {
    conversationTurns = conversationTurns.filter((item) => item.id !== turn.id);
    if (!conversationTurns.length) {
      conversations = conversations.filter((item) => item.id !== activeConversationId);
      activeConversationId = null;
    } else {
      const conversation = conversations.find((item) => item.id === activeConversationId);
      if (conversation) {
        conversation.turns = conversationTurns;
        conversation.updatedAt = new Date().toISOString();
      }
    }
    cancelChatEdit(false);
    saveConversations();
    renderConversation();
  } else if (action === "regenerate") {
    const turnIndex = conversationTurns.findIndex((item) => item.id === turn.id);
    if (turnIndex < conversationTurns.length - 1 && !window.confirm("重新生成这条回复会一并删除它之后的对话记录。是否继续？")) return;
    beginEditingTurn(turn);
    sendChatMessage();
  }
}

function isDeepSeek(value) {
  return value.trim().toLowerCase().includes("deepseek");
}

function isLocalProvider(value) {
  return ["ollama", "lm studio", "local openai", "local model", "本地模型"].includes(value.trim().toLocaleLowerCase());
}

function canUseWebSearch(config) {
  return Boolean(config && isDeepSeek(config.provider) && ["openai", "anthropic"].includes(config.protocol));
}

function isWebSearchEnabled() {
  return webSearchToggle.getAttribute("aria-checked") === "true";
}

function setWebSearchEnabled(enabled) {
  const isEnabled = Boolean(enabled) && canUseWebSearch(activeConfig);
  webSearchToggle.setAttribute("aria-checked", String(isEnabled));
  searchToggleLabel.textContent = isEnabled ? "已开启" : "已关闭";
}

function setLearningMode(mode) {
  learningModeInput.value = mode;
  learningModeHint.textContent = mode === "concept_path" ? "适合新领域学习问题" : "适用于大部分问题";
  for (const button of learningModeButtons) {
    const selected = button.dataset.learningMode === mode;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
}

function selectedThinkingEffort() {
  return thinkingEfforts[Number(thinkingEffortInput.value)] || "high";
}

function selectedAnswerDetail() {
  return answerDetailLevels[Number(answerDetailInput.value)] || "detailed";
}

function syncThinkingEffortLabel() {
  const index = Number(thinkingEffortInput.value);
  const label = thinkingLabels[index] || "标准";
  thinkingEffortValue.textContent = label;
  thinkingEffortInput.setAttribute("aria-valuetext", label);
}

function syncThinkingEffortSupport() {
  const provider = activeConfig?.provider || selectedProviderName();
  const nativeEffort = /deepseek/i.test(provider);
  thinkingEffortSupport.textContent = nativeEffort ? "DeepSeek 原生设置" : "按提示调整；效果取决于模型";
  thinkingEffortSupport.title = nativeEffort
    ? "DeepSeek 接口会收到思考强度参数。"
    : "当前服务商不会收到通用的思考强度接口参数；此选项会调整回答提示，实际效果取决于模型。";
}

function syncAnswerDetailLabel() {
  const label = answerDetailLabels[Number(answerDetailInput.value)] || "详细";
  answerDetailValue.textContent = label;
  answerDetailInput.setAttribute("aria-valuetext", label);
}

function selectedProviderName() {
  return providerInput.value === "custom" ? customProviderInput.value.trim() : providerInput.value;
}

function selectProvider(provider) {
  const match = Array.from(providerInput.options).find(
    (option) => option.value !== "custom" && option.value.toLocaleLowerCase() === provider.trim().toLocaleLowerCase(),
  );
  if (match) {
    providerInput.value = match.value;
    customProviderInput.value = "";
  } else {
    providerInput.value = "custom";
    customProviderInput.value = provider;
  }
  customProviderField.hidden = providerInput.value !== "custom";
  customProviderInput.required = !customProviderField.hidden;
}

function suggestedEndpoint(provider, protocol) {
  if (isDeepSeek(provider)) {
    return protocol === "anthropic" ? "https://api.deepseek.com/anthropic" : "https://api.deepseek.com";
  }
  const localProvider = provider.trim().toLocaleLowerCase();
  if (localProvider === "ollama") return "http://localhost:11434/v1";
  if (localProvider === "lm studio") return "http://localhost:1234/v1";
  return "";
}

function sameCredentialTarget(left, right) {
  if (!left || !right || typeof left.provider !== "string" || typeof right.provider !== "string" ||
      typeof left.api_url !== "string" || typeof right.api_url !== "string") return false;
  if (left.provider.trim().toLowerCase() !== right.provider.trim().toLowerCase() ||
      left.protocol !== right.protocol) return false;
  try {
    // URL normalizes host case and default ports while preserving the endpoint path.
    return new URL(left.api_url.trim()).href === new URL(right.api_url.trim()).href;
  } catch {
    return false;
  }
}

function resetCredentialForNewTarget() {
  apiKeyInput.value = "";
  apiKeyInput.type = "password";
  const toggle = document.querySelector("#toggle-key");
  toggle.textContent = "显示";
  toggle.setAttribute("aria-label", "显示 API Key");
  toggle.setAttribute("aria-pressed", "false");
  credentialTargetChanged = true;
}

function syncProviderSettings() {
  const provider = selectedProviderName();
  const deepseek = isDeepSeek(provider);
  const local = isLocalProvider(provider);
  const capabilities = document.querySelector("#provider-capabilities");
  capabilities.textContent = !provider ? "选择服务商后查看连接和联网搜索说明。"
    : deepseek ? "连接检查只验证普通对话。联网搜索需要支持 Web Tools 的模型，官方示例使用 deepseek-flash。"
    : local ? "请先启动本地服务，在接口设置中确认本机地址。联网搜索仅支持 DeepSeek。"
    : "当前服务商不支持 Babel 的联网搜索开关。";
  if (local) document.querySelector(".advanced-settings").open = true;
  const activeConfigCanSearch = canUseWebSearch(activeConfig);
  customProviderField.hidden = providerInput.value !== "custom";
  customProviderInput.required = !customProviderField.hidden;
  apiKeyInput.required = !local;
  apiKeyLabel.textContent = local ? "API Key（可选）" : "API Key";
  const nextSuggested = suggestedEndpoint(provider, protocolInput.value);
  if (!apiUrlInput.value.trim() || apiUrlInput.value === suggestedApiUrl) {
    apiUrlInput.value = nextSuggested;
  }
  suggestedApiUrl = nextSuggested;
  const keepingTarget = sameCredentialTarget(activeConfig, currentConfigFromForm());
  apiKeyInput.placeholder = keepingTarget
    ? "留空以保留当前密钥"
    : local ? "通常无需填写；启用鉴权时再填写" : "粘贴你的 API Key";
  apiKeyHelp.hidden = !local && !credentialTargetChanged;
  apiKeyHelp.textContent = credentialTargetChanged
    ? "服务商或接口地址已更改，请填写对应的密钥。本地服务未启用鉴权时可留空。"
    : "本地服务通常无需密钥；如果启用了鉴权，可以填写服务密钥。";
  protocolInput.disabled = local;
  if (local) protocolInput.value = "openai";
  webSearchToggle.disabled = !activeConfigCanSearch;
  apiUrlInput.placeholder = local ? "例如：http://localhost:端口/v1" : "例如：https://api.deepseek.com";
  apiUrlHelp.textContent = deepseek
    ? "DeepSeek 会自动填入官方地址；联网搜索使用 DeepSeek 内置 Web Tools，需选择支持该能力的模型。"
    : localProviderHelp(provider, local);
  connectionNote.textContent = local
    ? "连接测试会向本机模型发送一句简短消息；请先启动本地服务。"
    : "连接时会发送一条简短验证请求，可能产生少量接口用量。";
  if (!activeConfigCanSearch) {
    setWebSearchEnabled(false);
  }
}

function localProviderHelp(provider, local) {
  if (provider.trim().toLocaleLowerCase() === "ollama") {
    return "已填入 Ollama 默认地址；请先启动 Ollama，并填写本机已安装的模型名称。";
  }
  if (provider.trim().toLocaleLowerCase() === "lm studio") {
    return "已填入 LM Studio 默认地址；请先启动本地服务器并加载模型。";
  }
  if (local) {
    return "填写本机 OpenAI 兼容服务地址；该服务需运行在打开本助手的同一台设备上。";
  }
  return "请按所选服务商的文档填写兼容接口的根地址。";
}

function renderMath(container) {
  if (typeof window.renderMathInElement !== "function") return;
  window.renderMathInElement(container, {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "\\[", right: "\\]", display: true },
      { left: "\\(", right: "\\)", display: false },
      { left: "$", right: "$", display: false },
    ],
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
    throwOnError: false,
    strict: "ignore",
  });
}

function escapeMathText(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

if (window.marked) {
  window.marked.use({
    gfm: true,
    extensions: [{
      name: "displayMath",
      level: "block",
      start(src) { return src.search(/(?:^|\n)\s*(?:\$\$|\\\[)/); },
      tokenizer(src) {
        const match = /^(?:[ \t]*\$\$([\s\S]+?)\$\$|[ \t]*\\\[([\s\S]+?)\\\])(?:[ \t]*\n|$)/.exec(src);
        if (match) return { type: "displayMath", raw: match[0], formula: match[1] ?? match[2] };
      },
      renderer(token) {
        return '<div class="math-block">$$' + escapeMathText(token.formula) + '$$</div>\n';
      },
    }, {
      name: "inlineMath",
      level: "inline",
      start(src) { return src.search(/\$|\\\(/); },
      tokenizer(src) {
        const match = /^(?:\$([^$\n]+?)\$(?!\$)|\\\(([\s\S]+?)\\\))/.exec(src);
        if (match) return { type: "inlineMath", raw: match[0], formula: match[1] ?? match[2] };
      },
      renderer(token) { return '<span>' + escapeMathText('$' + token.formula + '$') + '</span>'; },
    }],
  });
}

function renderMarkdown(container, markdown) {
  const source = String(markdown || "");
  if (!window.marked || !window.DOMPurify) {
    container.textContent = source;
    return;
  }
  const html = window.marked.parse(source, { async: false });
  const fragment = window.DOMPurify.sanitize(html, {
    RETURN_DOM_FRAGMENT: true,
    FORBID_TAGS: ["img", "iframe", "style", "form", "input", "button"],
    FORBID_ATTR: ["style"],
  });
  for (const link of fragment.querySelectorAll("a")) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  container.replaceChildren(fragment);
  renderMath(container);
}

function currentConfigFromForm() {
  return {
    provider: selectedProviderName(),
    model: document.querySelector("#model").value.trim(),
    api_key: document.querySelector("#api-key").value,
    protocol: protocolInput.value,
    api_url: apiUrlInput.value.trim(),
  };
}

function setConnectionLabel(config, statusText = config ? "已连接" : "等待连接") {
  document.querySelector("#account-provider").textContent = config ? config.provider : "尚未连接";
  document.querySelector("#account-model").textContent = config ? config.model : "连接你的模型";
  const state = document.querySelector("#connection-state");
  state.classList.toggle("is-connected", Boolean(config) && statusText === "已连接");
  state.classList.toggle("is-error", false);
  state.lastElementChild.textContent = statusText;
  syncThinkingEffortSupport();
  webSearchToggle.disabled = !canUseWebSearch(config);
  const searchRequirement = document.querySelector("#search-requirement");
  searchRequirement.textContent = !config ? "连接模型后查看联网搜索支持情况。"
    : canUseWebSearch(config) ? `联网搜索需要 ${config.model} 支持 DeepSeek Web Tools。连接检查不验证这项能力。`
    : "当前服务商不支持联网搜索，请连接支持 Web Tools 的 DeepSeek 模型。";
  webSearchToggle.title = searchRequirement.textContent;
  if (!canUseWebSearch(config)) setWebSearchEnabled(false);
}

function showConnectError(message) {
  connectError.textContent = message;
  connectError.hidden = false;
}

function hideConnectError() {
  connectError.textContent = "";
  connectError.hidden = true;
}

function refillActiveConfig() {
  if (!activeConfig) return;
  credentialTargetChanged = false;
  selectProvider(activeConfig.provider);
  document.querySelector("#model").value = activeConfig.model;
  protocolInput.value = activeConfig.protocol;
  apiUrlInput.value = activeConfig.api_url;
  const keyInput = document.querySelector("#api-key");
  keyInput.value = "";
  keyInput.placeholder = "若不更换，请留空";
  keyInput.type = "password";
  const toggleKey = document.querySelector("#toggle-key");
  toggleKey.textContent = "显示";
  toggleKey.setAttribute("aria-label", "显示 API Key");
  toggleKey.setAttribute("aria-pressed", "false");
  rememberInput.checked = hasRememberedConfig();
  document.querySelector("#connect-title").textContent = "更新模型连接";
  syncProviderSettings();
}

function showAuthScreen(editing = false) {
  clearSavedLoginButton.hidden = !hasRememberedConfig();
  if (editing) refillActiveConfig();
  else document.querySelector("#api-key").placeholder = "粘贴你的 API Key";
  document.querySelector("#connect-title").textContent = editing ? "更新模型连接" : "连接你的模型";
  document.querySelector(".dialog-heading > p:last-child").textContent = editing
    ? "更新服务商、模型或接口信息。"
    : "填写模型信息后即可使用讲义翻译和学习内容功能。";
  cancelSettings.hidden = !editing;
  hideConnectError();
  authScreen.hidden = false;
  appFrame.hidden = true;
  providerInput.focus();
}

function showWorkspace() {
  authScreen.hidden = true;
  appFrame.hidden = false;
  cancelSettings.hidden = true;
  document.querySelector("#connect-title").textContent = "连接你的模型";
  document.querySelector(".dialog-heading > p:last-child").textContent = "填写模型信息后即可使用讲义翻译和学习内容功能。";
}

function hasRememberedConfig() {
  try {
    return Boolean(localStorage.getItem(rememberedConfigKey));
  } catch {
    return false;
  }
}

function saveRememberedConfig(config, shouldRemember) {
  if (!shouldRemember) {
    try {
      localStorage.removeItem(rememberedConfigKey);
    } catch {
      // Login still works when browser storage is unavailable.
    }
    return true;
  }
  try {
    localStorage.setItem(rememberedConfigKey, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

clearSavedLoginButton.addEventListener("click", () => {
  try {
    localStorage.removeItem(rememberedConfigKey);
    rememberInput.checked = false;
    if (!activeConfig) apiKeyInput.value = "";
    clearSavedLoginButton.hidden = true;
    rememberStatus.textContent = "已清除此浏览器保存的登录信息。";
  } catch {
    rememberStatus.textContent = "无法清除登录信息，请检查浏览器存储权限。";
  }
  rememberStatus.hidden = false;
});

function clearRememberedConfig() {
  try {
    localStorage.removeItem(rememberedConfigKey);
  } catch {
    // Browser storage may be disabled; the current session can still continue.
  }
}

async function restoreRememberedConfig() {
  clearSavedLoginButton.hidden = !hasRememberedConfig();
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(rememberedConfigKey) || "null");
  } catch {
    clearRememberedConfig();
  }
  if (!saved || !saved.provider || !saved.model || (!saved.api_key && !isLocalProvider(saved.provider)) || !saved.api_url) return;

  selectProvider(saved.provider);
  document.querySelector("#model").value = saved.model;
  document.querySelector("#api-key").value = "";
  protocolInput.value = saved.protocol === "anthropic" ? "anthropic" : "openai";
  apiUrlInput.value = saved.api_url;
  rememberInput.checked = true;
  syncProviderSettings();
  activeConfig = saved;
  connectionNeedsValidation = true;
  setConnectionLabel(activeConfig, "本机已保存，待验证");
  rememberStatus.hidden = true;
  showWorkspace();
  updateSendState();
  showActionFeedback("已恢复本机保存的模型设置。发送消息时会验证连接。", 5000);
}

function addSearchRetry(row, prepareRetry) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "secondary-button search-retry";
  button.textContent = "关闭搜索并重试";
  button.title = "重新发送问题和附件，可能产生新的模型费用";
  button.addEventListener("click", () => {
    if (busy) return;
    if (!activeConfig || !prepareRetry()) {
      showActionFeedback("草稿或连接已变更，请确认输入内容后手动发送。", 5000);
      return;
    }
    setWebSearchEnabled(false);
    sendChatMessage();
  });
  row.append(button);
}

function showChatError(message, prepareRetry = null) {
  const row = document.createElement("article");
  row.className = "message-row assistant";
  const bubble = document.createElement("div");
  bubble.className = "message-bubble message-error";
  bubble.setAttribute("role", "alert");
  bubble.textContent = message;
  row.append(bubble);
  if (prepareRetry) {
    welcomePanel.hidden = true;
    addSearchRetry(row, prepareRetry);
  }
  messageList.append(row);
  row.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function appendUserMessage(turn, showActions = true) {
  const row = document.createElement("article");
  row.className = "message-row user";
  row.dataset.turnId = turn.id || "";
  row.dataset.messageRole = "user";
  if (turn.id) row.id = `message-user-${turn.id}`;
  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = turn.userText || "";
  row.append(bubble);
  if (turn.attachmentName) {
    const attachment = document.createElement("div");
    attachment.className = "message-attachment-label";
    attachment.textContent = turn.attachmentName;
    row.append(attachment);
  }
  if (showActions) {
    const actions = document.createElement("div");
    actions.className = "message-actions";
    actions.append(createIconButton("message-action-button", "messageAction", "copy", turn.id, "复制我的消息", "copy"));
    actions.append(createIconButton("message-action-button", "messageAction", "edit", turn.id, "修改消息", "edit"));
    actions.append(createIconButton("message-action-button", "messageAction", "retract", turn.id, "撤回消息", "retract"));
    row.append(actions);
  }
  messageList.append(row);
  return row;
}

function appendAssistantMessage(response, scroll = true) {
  const row = document.createElement("article");
  row.className = "message-row assistant";
  row.dataset.turnId = response.turnId || "";
  row.dataset.messageRole = "assistant";
  if (response.turnId) row.id = `message-assistant-${response.turnId}`;
  if (response.searchFailed) {
    const notice = document.createElement("div");
    notice.className = "message-bubble message-error";
    notice.setAttribute("role", "status");
    notice.textContent = "搜索或网页读取失败，本次回答没有获取到联网资料。";
    row.append(notice);
    const latest = conversationTurns.at(-1);
    if (latest && latest.id === response.turnId) {
      addSearchRetry(row, () => {
        if (latest !== conversationTurns.at(-1) || chatInput.value.trim() || pendingChatFile || editingTurnId) return false;
        beginEditingTurn(latest);
        return true;
      });
    }
  } else if (response.searched) {
    const meta = document.createElement("div");
    meta.className = "message-meta";
    const searched = document.createElement("span");
    searched.className = "search-used";
    searched.textContent = "已联网搜索";
    meta.append(searched);
    row.append(meta);
  }
  const bubble = document.createElement("div");
  bubble.className = "message-bubble markdown-content";
  renderMarkdown(bubble, response.content);
  row.append(bubble);

  const sources = Array.isArray(response.sources) ? response.sources : [];
  if (sources.length) {
    const sourceList = document.createElement("div");
    sourceList.className = "source-list";
    sourceList.setAttribute("aria-label", "联网搜索来源");
    for (const source of sources) {
      if (!source || typeof source.url !== "string") continue;
      let parsed;
      try { parsed = new URL(source.url); } catch { continue; }
      if (!new Set(["https:", "http:"]).has(parsed.protocol)) continue;
      const anchor = document.createElement("a");
      anchor.className = "source-link";
      anchor.href = parsed.href;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.textContent = source.title || parsed.hostname;
      anchor.title = parsed.href;
      sourceList.append(anchor);
  }
  if (sourceList.childElementCount) row.append(sourceList);
  }
  if (response.turnId) {
    const actions = document.createElement("div");
    actions.className = "message-actions";
    actions.append(createIconButton("message-action-button", "messageAction", "copy", response.turnId, "复制 AI 回复", "copy"));
    actions.append(createIconButton("message-action-button", "messageAction", "regenerate", response.turnId, "重新生成回复", "regenerate"));
    row.append(actions);
  }
  messageList.append(row);
  if (scroll) row.scrollIntoView({ behavior: "smooth", block: "end" });
}

function addTypingIndicator() {
  const row = document.createElement("article");
  row.className = "message-row assistant";
  row.id = "typing-indicator";
  row.dataset.messageRole = "assistant";
  const indicator = document.createElement("div");
  indicator.className = "typing-indicator";
  const spinner = document.createElement("span");
  spinner.className = "progress-indicator";
  spinner.setAttribute("aria-hidden", "true");
  const label = document.createElement("span");
  label.textContent = isWebSearchEnabled() ? "正在联网搜索…" : "正在生成…";
  indicator.append(spinner, label);
  row.append(indicator);
  messageList.append(row);
  row.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function updateSendState() {
  sendButton.type = busy ? "button" : "submit";
  sendButton.disabled = busy ? !activeChatController : historyConflict || (!chatInput.value.trim() && !pendingChatFile) || !activeConfig;
  sendButton.classList.toggle("is-stopping", busy);
  sendButton.setAttribute("aria-label", busy ? "停止生成" : "发送消息");
  sendButton.title = busy ? "停止生成；服务商可能仍会继续处理并计费" : "发送消息";
  sendButton.innerHTML = busy
    ? '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/></svg>';
  attachFileButton.disabled = busy;
  importConversationsButton.disabled = busy || historyConflict;
}

function setPendingChatFile(file) {
  pendingChatFile = file;
  chatFileInput.value = "";
  chatAttachment.hidden = !file;
  chatAttachmentName.textContent = file ? file.name : "";
  if (editingTurnId) {
    removeEditedAttachment.hidden = !editingAttachmentName || Boolean(file);
    editingIndicatorLabel.textContent = file
      ? "正在修改这条消息；新附件将替换原附件"
      : editingAttachmentName ? "正在修改这条消息" : "正在修改这条消息；原附件已移除";
  }
  updateSendState();
}

function cancelChatEdit(clearInput = true) {
  editingTurnId = null;
  editingAttachmentContext = "";
  editingAttachmentName = "";
  editingIndicator.hidden = true;
  removeEditedAttachment.hidden = true;
  if (clearInput) {
    chatInput.value = "";
    chatInput.style.height = "auto";
    setPendingChatFile(null);
  }
  updateSendState();
}

function beginEditingTurn(turn) {
  if (busy) return;
  setPendingChatFile(null);
  editingTurnId = turn.id;
  editingAttachmentContext = turn.attachmentContext || "";
  editingAttachmentName = turn.attachmentName || "";
  editingIndicatorLabel.textContent = "正在修改这条消息";
  removeEditedAttachment.hidden = !editingAttachmentName;
  editingIndicator.hidden = false;
  chatInput.value = turn.userText;
  chatInput.dispatchEvent(new Event("input", { bubbles: true }));
  chatInput.focus();
  chatInput.setSelectionRange(chatInput.value.length, chatInput.value.length);
}

function persistActiveConversation(firstMessage) {
  let conversation = conversations.find((item) => item.id === activeConversationId);
  const now = new Date().toISOString();
  if (!conversation) {
    conversation = {
      id: createId(),
      title: titleFromMessage(firstMessage),
      titleEdited: false,
      folderId: pendingChatFolderId,
      createdAt: now,
      updatedAt: now,
      turns: [],
    };
    conversations.push(conversation);
    activeConversationId = conversation.id;
    pendingChatFolderId = null;
  }
  conversation.turns = [...conversationTurns];
  conversation.updatedAt = now;
  if (!conversation.titleEdited && conversationTurns.length === 1) conversation.title = titleFromMessage(firstMessage);
  saveConversations();
}

async function sendChatMessage() {
  const message = chatInput.value.trim();
  const attachment = pendingChatFile;
  if ((!message && !attachment) || busy) return;
  syncHistory();
  if (historyConflict) return;
  if (!activeConfig) {
    showAuthScreen(false);
    return;
  }

  const visibleMessage = message || "请概括这份附件的主要内容。";
  const requestConfig = activeConfig;
  const useSearch = isWebSearchEnabled();
  let searchRejected = false;
  const previousTurns = conversationTurns;
  const editedIndex = editingTurnId ? previousTurns.findIndex((turn) => turn.id === editingTurnId) : -1;
  const editedTurn = editedIndex >= 0 ? previousTurns[editedIndex] : null;
  const baseTurns = editedTurn ? previousTurns.slice(0, editedIndex) : previousTurns;
  const retainedAttachmentContext = attachment ? "" : editedTurn ? editingAttachmentContext : "";
  const retainedAttachmentName = attachment ? attachment.name : editedTurn ? editingAttachmentName : "";
  const modelMessage = visibleMessage + retainedAttachmentContext;
  const turnId = editedTurn?.id || createId();
  if (!attachment && modelMessage.length > 24_000) {
    showChatError("问题和原附件内容合计过长，请缩短问题或移除原附件后重试。");
    return;
  }
  renderConversation(baseTurns);
  welcomePanel.hidden = true;
  appendUserMessage({ id: turnId, userText: visibleMessage, attachmentName: retainedAttachmentName }, false);
  chatInput.value = "";
  chatInput.style.height = "auto";
  activeChatController = new AbortController();
  busy = true;
  updateSendState();
  addTypingIndicator();
  renderMessageOutline();

  const requestHistory = baseTurns.slice(-maxHistoryTurns).flatMap((turn) => {
    const question = turn.modelUserContent || turn.userText;
    if (!question.trim() || !turn.assistantText.trim()) return [];
    return [
      { role: "user", content: question },
      { role: "assistant", content: turn.assistantText },
    ];
  });
  requestHistory.push({ role: "user", content: modelMessage });
  try {
    const payload = {
      ...activeConfig,
      messages: requestHistory,
      web_search: useSearch,
      thinking_effort: selectedThinkingEffort(),
      detail_level: selectedAnswerDetail(),
      learning_mode: learningModeInput.value,
      memory: userMemory.enabled ? userMemory.text : "",
    };
    if (attachment) {
      payload.attachment = {
        filename: attachment.name,
        data_base64: await fileToBase64(attachment),
      };
    }
    if (activeChatController.signal.aborted) throw new DOMException("请求已停止", "AbortError");
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: activeChatController.signal,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      searchRejected = useSearch && result.code === "web_search_failed";
      throw new Error(result.error || "请求失败，请稍后重试。");
    }
    if (connectionNeedsValidation) {
      connectionNeedsValidation = false;
      setConnectionLabel(activeConfig);
    }
    const turn = {
      id: turnId,
      userText: visibleMessage,
      modelUserContent: result.conversation_message || modelMessage,
      attachmentName: retainedAttachmentName,
      attachmentContext: result.attachment_context || retainedAttachmentContext,
      assistantText: result.content,
      sources: Array.isArray(result.sources) ? result.sources : [],
      searched: Boolean(result.searched),
      searchFailed: result.search_failed === true,
      createdAt: new Date().toISOString(),
    };
    conversationTurns = [...baseTurns, turn];
    if (attachment) setPendingChatFile(null);
    cancelChatEdit(false);
    renderConversation();
    persistActiveConversation(editedTurn && editedIndex === 0 ? visibleMessage : previousTurns[0]?.userText || visibleMessage);
  } catch (error) {
    renderConversation(previousTurns);
    if (error instanceof DOMException && error.name === "AbortError") {
      showActionFeedback("已停止等待回复。服务商可能仍继续处理并计费。", 5000);
    } else {
      const messageText = error instanceof Error ? error.message : "生成失败，请重试。";
      if (searchRejected) {
        showChatError(messageText, () =>
          activeConfig === requestConfig && conversationTurns === previousTurns &&
          chatInput.value.trim() === message && pendingChatFile === attachment &&
          editingTurnId === (editedTurn?.id || null) &&
          (attachment || editingAttachmentContext === retainedAttachmentContext)
        );
      } else {
        showChatError(connectionNeedsValidation
          ? `${messageText} 本机保存的连接尚未通过验证，请在设置中重新检查。`
          : messageText);
      }
    }
    if (!chatInput.value) chatInput.value = message;
    chatInput.dispatchEvent(new Event("input", { bubbles: true }));
  } finally {
    document.querySelector("#typing-indicator")?.remove();
    busy = false;
    activeChatController = null;
    updateSendState();
    chatInput.focus();
  }
}

function showView(view) {
  const chatActive = view === "chat";
  document.querySelector("#chat-view").hidden = !chatActive;
  document.querySelector("#translation-view").hidden = chatActive;
  messageOutline.hidden = !chatActive || conversationTurns.length === 0;
  if (!chatActive) setOutlineExpanded(false);
  document.querySelector("#nav-chat").classList.toggle("is-active", chatActive);
  document.querySelector("#nav-translate").classList.toggle("is-active", !chatActive);
  document.querySelector("#nav-chat").toggleAttribute("aria-current", chatActive);
  document.querySelector("#nav-translate").toggleAttribute("aria-current", !chatActive);
  document.querySelector("#workspace-title").textContent = chatActive ? "学习内容" : "讲义翻译";
}

function setSidebarCollapsed(collapsed, persist = true) {
  const isCollapsed = Boolean(collapsed);
  appFrame.classList.toggle("is-sidebar-collapsed", isCollapsed);
  sidebarToggle.setAttribute("aria-pressed", String(isCollapsed));
  sidebarToggle.setAttribute("aria-label", isCollapsed ? "展开侧栏" : "收起侧栏");
  sidebarToggle.title = isCollapsed ? "展开侧栏" : "收起侧栏";
  if (persist) {
    try { localStorage.setItem(sidebarCollapsedStorageKey, String(isCollapsed)); } catch { /* preference is optional */ }
  }
}

function restoreSidebarPreference() {
  try { setSidebarCollapsed(localStorage.getItem(sidebarCollapsedStorageKey) === "true", false); }
  catch { setSidebarCollapsed(false, false); }
}

document.querySelector("#nav-chat").addEventListener("click", () => showView("chat"));
document.querySelector("#nav-translate").addEventListener("click", () => showView("translate"));
document.querySelector("#new-conversation-button").addEventListener("click", () => startNewConversation());
document.querySelector("#new-folder-button").addEventListener("click", () => beginFolderName());
conversationSearchInput.addEventListener("input", renderConversationLists);
sidebarToggle.addEventListener("click", () => setSidebarCollapsed(!appFrame.classList.contains("is-sidebar-collapsed")));
document.querySelector("#all-conversations-button").addEventListener("click", () => {
  renderConversationLists();
  conversationManager.showModal();
});
document.querySelector("#export-conversations-button").addEventListener("click", exportConversations);
document.querySelector("#export-unsaved-history").addEventListener("click", exportConversations);
importConversationsButton.addEventListener("click", () => importConversationsInput.click());
importConversationsInput.addEventListener("change", async () => {
  const file = importConversationsInput.files?.[0];
  if (!file) return;
  try {
    await importConversationBackup(file);
  } catch (error) {
    showActionFeedback(error instanceof Error ? error.message : "备份导入失败。", 6000);
  } finally {
    importConversationsInput.value = "";
  }
});
document.querySelector("#close-conversation-manager").addEventListener("click", () => conversationManager.close());
conversationList.addEventListener("click", handleConversationAction);
managerConversationList.addEventListener("click", handleConversationAction);
conversationList.addEventListener("click", handleFolderAction);
managerConversationList.addEventListener("click", handleFolderAction);
bindConversationCollection(conversationList);
bindConversationCollection(managerConversationList);
actionMenu.addEventListener("click", handleContextMenuAction);
document.addEventListener("pointerdown", (event) => {
  if (!isContextMenuOpen()) return;
  if (actionMenu.contains(event.target) || event.target.closest("[data-conversation-action='menu'], [data-folder-action='menu']")) return;
  closeContextMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !isContextMenuOpen()) return;
  closeContextMenu();
  contextMenuTrigger?.focus();
});
document.querySelector("#rename-conversation-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const conversation = conversations.find((item) => item.id === renamingConversationId);
  const title = renameConversationInput.value.trim();
  if (!conversation || !title) return;
  conversation.title = title.slice(0, 80);
  conversation.titleEdited = true;
  conversation.updatedAt = new Date().toISOString();
  saveConversations();
  renameConversationDialog.close();
  renamingConversationId = null;
});
document.querySelector("#cancel-rename-conversation").addEventListener("click", () => {
  renameConversationDialog.close();
  renamingConversationId = null;
});
renameConversationDialog.addEventListener("close", () => { renamingConversationId = null; });
folderNameForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const isRenaming = Boolean(renamingFolderId);
  const name = folderNameInput.value.trim();
  const error = document.querySelector("#folder-name-error");
  const duplicate = folders.some((folder) => folder.id !== renamingFolderId && folder.name.toLocaleLowerCase() === name.toLocaleLowerCase());
  if (!name) return;
  if (duplicate) {
    error.textContent = "已有同名分类，请换一个名称。";
    error.hidden = false;
    return;
  }
  if (renamingFolderId) {
    const folder = folders.find((item) => item.id === renamingFolderId);
    if (!folder) return;
    folder.name = name.slice(0, 50);
  } else {
    folders.unshift({ id: createId(), name: name.slice(0, 50), collapsed: false, createdAt: new Date().toISOString() });
  }
  if (await saveFolders()) {
    folderNameDialog.close();
    showActionFeedback(isRenaming ? "分类名称已更新。" : "分类已创建。");
  }
});
document.querySelector("#cancel-folder-name").addEventListener("click", () => folderNameDialog.close());
folderNameDialog.addEventListener("close", () => { renamingFolderId = null; });
document.querySelector("#open-memory-button").addEventListener("click", () => {
  userMemoryText.value = userMemory.text;
  useUserMemoryInput.checked = userMemory.enabled;
  userMemoryStatus.textContent = "";
  syncUserMemoryCount();
  userMemoryDialog.showModal();
  userMemoryText.focus();
});
document.querySelector("#close-user-memory").addEventListener("click", () => userMemoryDialog.close());
document.querySelector("#cancel-user-memory").addEventListener("click", () => userMemoryDialog.close());
userMemoryText.addEventListener("input", syncUserMemoryCount);
document.querySelector("#clear-user-memory").addEventListener("click", () => {
  if (!window.confirm("清除保存在本机的全部学习记忆？")) return;
  try {
    localStorage.removeItem(userMemoryStorageKey);
    userMemory = { text: "", enabled: false };
    userMemoryText.value = "";
    useUserMemoryInput.checked = false;
    syncUserMemoryCount();
    updateMemoryState();
    userMemoryStatus.textContent = "记忆已清除。";
  } catch {
    userMemoryStatus.textContent = "浏览器暂时无法清除记忆，请检查存储权限。";
  }
});
userMemoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nextMemory = {
    text: userMemoryText.value.trim().slice(0, 3000),
    enabled: useUserMemoryInput.checked && Boolean(userMemoryText.value.trim()),
  };
  try {
    if (nextMemory.text) localStorage.setItem(userMemoryStorageKey, JSON.stringify(nextMemory));
    else localStorage.removeItem(userMemoryStorageKey);
    userMemory = nextMemory;
    updateMemoryState();
    userMemoryStatus.textContent = "已保存在本机。";
    userMemoryDialog.close();
  } catch {
    userMemoryStatus.textContent = "浏览器空间不足，记忆没有保存。";
  }
});
messageList.addEventListener("click", handleMessageAction);
messageOutline.addEventListener("pointerenter", (event) => {
  if (event.pointerType === "mouse") setOutlineExpanded(true);
});
messageOutline.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse" && !messageOutline.contains(document.activeElement)) setOutlineExpanded(false);
});
messageOutline.addEventListener("focusin", () => setOutlineExpanded(true));
messageOutline.addEventListener("focusout", (event) => {
  if (!messageOutline.contains(event.relatedTarget) && !messageOutline.matches(":hover")) setOutlineExpanded(false);
});
outlineList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-outline-target]");
  if (!button) return;
  if (matchMedia("(hover: none)").matches && !messageOutline.classList.contains("is-expanded")) {
    setOutlineExpanded(true);
    return;
  }
  const target = document.getElementById(button.dataset.outlineTarget);
  if (!target) return;
  outlineList.querySelectorAll(".outline-item.is-active").forEach((item) => {
    item.classList.remove("is-active");
    item.removeAttribute("aria-current");
  });
  button.classList.add("is-active");
  button.setAttribute("aria-current", "location");
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  if (matchMedia("(hover: none)").matches) setOutlineExpanded(false);
});
workspace.addEventListener("scroll", updateActiveOutline, { passive: true });
document.querySelector("#cancel-edit-button").addEventListener("click", () => cancelChatEdit());
removeEditedAttachment.addEventListener("click", () => {
  editingAttachmentContext = "";
  editingAttachmentName = "";
  editingIndicatorLabel.textContent = "正在修改这条消息；原附件已移除";
  removeEditedAttachment.hidden = true;
});
document.querySelector("#open-settings").addEventListener("click", () => {
  showAuthScreen(true);
});
cancelSettings.addEventListener("click", () => {
  if (!activeConfig) return;
  refillActiveConfig();
  showWorkspace();
});

providerInput.addEventListener("change", () => {
  resetCredentialForNewTarget();
  apiUrlInput.value = "";
  syncProviderSettings();
  syncThinkingEffortSupport();
  if (providerInput.value === "custom") customProviderInput.focus();
});
customProviderInput.addEventListener("input", () => {
  resetCredentialForNewTarget();
  syncProviderSettings();
  syncThinkingEffortSupport();
});
protocolInput.addEventListener("change", () => {
  resetCredentialForNewTarget();
  syncProviderSettings();
});
apiUrlInput.addEventListener("input", () => {
  resetCredentialForNewTarget();
  apiKeyInput.placeholder = isLocalProvider(selectedProviderName())
    ? "通常无需填写；启用鉴权时再填写" : "粘贴你的 API Key";
  apiKeyHelp.hidden = false;
  apiKeyHelp.textContent = "接口地址已更改，请填写对应的密钥。本地服务未启用鉴权时可留空。";
});
apiUrlInput.addEventListener("change", () => syncProviderSettings());
webSearchToggle.addEventListener("click", () => setWebSearchEnabled(!isWebSearchEnabled()));
thinkingEffortInput.addEventListener("input", syncThinkingEffortLabel);
answerDetailInput.addEventListener("input", syncAnswerDetailLabel);
for (const button of learningModeButtons) {
  button.addEventListener("click", () => setLearningMode(button.dataset.learningMode));
}
attachFileButton.addEventListener("click", () => chatFileInput.click());
chatFileInput.addEventListener("change", () => {
  const file = chatFileInput.files?.[0];
  if (!file) return;
  if (!/\.(pdf|docx|txt)$/i.test(file.name)) {
    setPendingChatFile(null);
    showChatError("聊天附件仅支持 PDF、DOCX 或 TXT 文件。");
    return;
  }
  if (file.size > 25 * 1024 * 1024) {
    setPendingChatFile(null);
    showChatError("聊天附件不能超过 25 MB。");
    return;
  }
  setPendingChatFile(file);
});
removeChatAttachment.addEventListener("click", () => setPendingChatFile(null));
document.querySelector("#toggle-key").addEventListener("click", (event) => {
  const keyInput = document.querySelector("#api-key");
  const button = event.currentTarget;
  const visible = keyInput.type === "password";
  keyInput.type = visible ? "text" : "password";
  button.textContent = visible ? "隐藏" : "显示";
  button.setAttribute("aria-label", visible ? "隐藏 API Key" : "显示 API Key");
  button.setAttribute("aria-pressed", String(visible));
});

configForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideConnectError();
  const config = currentConfigFromForm();
  if (!config.api_key && sameCredentialTarget(activeConfig, config)) {
    config.api_key = activeConfig.api_key;
  }
  const keyRequired = !isLocalProvider(config.provider);
  if (!config.provider || !config.model || (keyRequired && !config.api_key) || !config.api_url) {
    return showConnectError(keyRequired
      ? "请填写服务商、模型和 API Key，并在“接口设置”中填写接口地址。"
      : "请填写本地服务商、模型和接口地址；本地 API Key 可留空。");
  }
  connectButton.disabled = true;
  connectButton.querySelector(".button-label").textContent = "正在验证连接…";
  try {
    const response = await fetch("/api/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
      cache: "no-store",
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "无法连接模型，请检查填写内容。");
    if (!saveRememberedConfig(config, rememberInput.checked)) {
      return showConnectError("浏览器无法保存登录信息。请取消勾选“在本机记住登录”后继续。");
    }
    activeConfig = config;
    connectionNeedsValidation = false;
    credentialTargetChanged = false;
    apiKeyInput.value = "";
    apiKeyInput.type = "password";
    document.querySelector("#toggle-key").textContent = "显示";
    document.querySelector("#toggle-key").setAttribute("aria-label", "显示 API Key");
    document.querySelector("#toggle-key").setAttribute("aria-pressed", "false");
    setConnectionLabel(activeConfig);
    syncProviderSettings();
    showWorkspace();
  } catch (error) {
    showConnectError(error instanceof Error ? error.message : "连接失败，请重试。");
  } finally {
    connectButton.disabled = false;
    connectButton.querySelector(".button-label").textContent = "连接并进入工作区";
  }
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendChatMessage();
});
sendButton.addEventListener("click", (event) => {
  if (!busy) return;
  event.preventDefault();
  activeChatController?.abort();
});
chatInput.addEventListener("input", () => {
  chatInput.style.height = "auto";
  chatInput.style.height = `${Math.min(chatInput.scrollHeight, 220)}px`;
  updateSendState();
});
chatInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    sendChatMessage();
  }
});
for (const suggestion of document.querySelectorAll(".suggestion")) {
  suggestion.addEventListener("click", () => {
    chatInput.value = suggestion.dataset.prompt || "";
    chatInput.dispatchEvent(new Event("input", { bubbles: true }));
    chatInput.focus();
    chatInput.setSelectionRange(chatInput.value.length, chatInput.value.length);
  });
}

const generatorForm = document.querySelector("#generator-form");
const fileInput = document.querySelector("#source-file");
const dropZone = document.querySelector("#drop-zone");
const fileSummary = document.querySelector("#file-summary");
const sourceText = document.querySelector("#source-text");
const progressPanel = document.querySelector("#progress-panel");
const progressTitle = document.querySelector("#progress-title");
const progressDetail = document.querySelector("#progress-detail");
const resultPanel = document.querySelector("#result-panel");
const errorPanel = document.querySelector("#error-panel");
const generateButton = document.querySelector("#generate-button");
let inputMode = "file";

function restoreTranslationPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(translationPreferencesStorageKey) || "null");
    if (!saved || typeof saved !== "object") return;

    const setSelect = (selector, key, allowedValues) => {
      const control = document.querySelector(selector);
      if (typeof saved[key] === "string" && allowedValues.includes(saved[key])) {
        control.value = saved[key];
      }
    };
    setSelect("#skill-tier", "skill_tier", ["lite", "plus", "pro", "max"]);
    setSelect("#discipline", "discipline", ["Engineering", "Economics", "Science", "Agriculture", "Social_Sciences", "Literature_Arts", "Medicine"]);
    setSelect("#layout", "layout", ["translation_only", "translation_first", "source_first", "concept_highlight"]);
    setSelect("#comments", "comments", ["无注释", "轻度注释", "高中生视角", "重度注释"]);
    setSelect("#term-strategy", "term_strategy", ["wikidata", "ai_auto"]);
    setSelect("#quiz-language", "quiz_language", ["zh", "source", "bilingual"]);

    if (Array.isArray(saved.formats)) {
      for (const input of document.querySelectorAll('input[name="format"]')) {
        input.checked = saved.formats.includes(input.value);
      }
    }
    if (Array.isArray(saved.quiz_levels)) {
      for (const input of document.querySelectorAll('input[name="quiz-level"]')) {
        input.checked = saved.quiz_levels.includes(input.value);
      }
    }
    for (const [key, selector] of Object.entries({ show_table: "#show-table", include_images: "#include-images", complete_handout: "#complete-handout" })) {
      if (typeof saved[key] === "boolean") document.querySelector(selector).checked = saved[key];
    }
  } catch {
    // Preferences are optional; keep the defaults if browser storage is unavailable.
  }
}

function saveTranslationPreferences() {
  const preferences = {
    skill_tier: skillTierInput.value,
    discipline: document.querySelector("#discipline").value,
    layout: document.querySelector("#layout").value,
    comments: document.querySelector("#comments").value,
    term_strategy: document.querySelector("#term-strategy").value,
    formats: [...document.querySelectorAll('input[name="format"]:checked')].map((input) => input.value),
    quiz_levels: [...document.querySelectorAll('input[name="quiz-level"]:checked')].map((input) => input.value),
    quiz_language: document.querySelector("#quiz-language").value,
    show_table: document.querySelector("#show-table").checked,
    include_images: document.querySelector("#include-images").checked,
    complete_handout: completeHandoutInput.checked,
  };
  try {
    localStorage.setItem(translationPreferencesStorageKey, JSON.stringify(preferences));
  } catch {
    // Preferences are optional; generation still works without browser storage.
  }
}

function currentTier() {
  return skillTierInput.value || "lite";
}

function syncTierSettings() {
  const tier = currentTier();
  const pptxAllowed = tier === "pro" || tier === "max";
  const completionAllowed = tier !== "lite";
  const tierCopy = {
    lite: "适合 PDF、DOCX、TXT；轻量文件检查，不提供独立语义审计。",
    plus: "支持 PDF、DOCX、TXT；可选补全明确挖空，本机版不执行独立语义审计。",
    pro: "支持 PDF、PPTX、DOCX、TXT 与 PPTX 输出；本机版按文本顺序生成，不执行完整模块化编排。",
    max: "支持 PDF、PPTX、DOCX、TXT 与 PPTX 输出；本机版不执行 Skill 的完整编排与审计。",
  };
  tierDescription.textContent = tierCopy[tier];
  sourceTypeHelp.textContent = pptxAllowed
    ? "PDF、PPTX、DOCX、TXT，或直接粘贴文字"
    : "PDF、DOCX、TXT，或直接粘贴文字";
  sourceFileInput.accept = pptxAllowed
    ? ".pdf,.pptx,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
    : ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";
  pptxFormatOption.hidden = !pptxAllowed;
  const pptxFormatInput = pptxFormatOption.querySelector("input");
  pptxFormatInput.disabled = !pptxAllowed;
  if (!pptxAllowed) pptxFormatInput.checked = false;
  document.querySelector("#handout-completion-option").hidden = !completionAllowed;
  if (!completionAllowed) completeHandoutInput.checked = false;
  includeImagesOption.hidden = pptxAllowed;
  if (pptxAllowed) document.querySelector("#include-images").checked = false;

  const currentFile = fileInput.files[0];
  if (currentFile && /\.pptx$/i.test(currentFile.name) && !pptxAllowed) {
    fileInput.value = "";
    showFile(null);
    showError("PPTX 输入仅 Pro 和 Max 档支持；已清除当前文件。 ");
  }
}

function formatBytes(value) {
  if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function showError(message) {
  errorPanel.textContent = message;
  errorPanel.hidden = false;
  resultPanel.hidden = true;
}

function hideError() {
  errorPanel.hidden = true;
  errorPanel.textContent = "";
}

function setMode(mode) {
  inputMode = mode;
  const isFile = mode === "file";
  document.querySelector("#file-mode").hidden = !isFile;
  document.querySelector("#text-mode").hidden = isFile;
  document.querySelector("#mode-file").classList.toggle("is-active", isFile);
  document.querySelector("#mode-text").classList.toggle("is-active", !isFile);
  document.querySelector("#mode-file").setAttribute("aria-pressed", String(isFile));
  document.querySelector("#mode-text").setAttribute("aria-pressed", String(!isFile));
  hideError();
}

function showFile(file) {
  if (!file) {
    fileSummary.hidden = true;
    fileSummary.replaceChildren();
    return;
  }
  const acceptedFile = /\.(pdf|docx|txt)$/i.test(file.name) || ((currentTier() === "pro" || currentTier() === "max") && /\.pptx$/i.test(file.name));
  if (!acceptedFile) {
    showError(currentTier() === "pro" || currentTier() === "max" ? "请选择 PDF、PPTX、DOCX 或 TXT 文件。" : "请选择 PDF、DOCX 或 TXT 文件。");
    fileInput.value = "";
    return;
  }
  if (file.size > 25 * 1024 * 1024) {
    showError("文件不能超过 25 MB。");
    fileInput.value = "";
    return;
  }
  hideError();
  fileSummary.hidden = false;
  fileSummary.replaceChildren();
  const name = document.createElement("span");
  name.className = "file-summary-name";
  name.textContent = file.name;
  const size = document.createElement("span");
  size.className = "file-summary-size";
  size.textContent = formatBytes(file.size);
  fileSummary.append(name, size);
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("读取文件失败，请重新选择。"));
    reader.onload = () => {
      const bytes = new Uint8Array(reader.result);
      let binary = "";
      const step = 0x8000;
      for (let offset = 0; offset < bytes.length; offset += step) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + step));
      }
      resolve(btoa(binary));
    };
    reader.readAsArrayBuffer(file);
  });
}

function setGenerateBusy(isBusy) {
  generateButton.disabled = isBusy;
  generateButton.querySelector(".button-label").textContent = isBusy ? "正在生成…" : "生成学习材料";
  progressPanel.hidden = !isBusy;
  if (!isBusy) {
    progressTitle.textContent = "正在准备…";
    progressDetail.textContent = "请保持此页面打开。";
  }
}

function renderArtifacts(event) {
  const links = document.querySelector("#result-links");
  links.replaceChildren();
  const labels = { html: "打开 HTML", docx: "下载 Word", md: "下载 Markdown", pptx: "下载 PPTX" };
  for (const artifact of event.artifacts || []) {
    const anchor = document.createElement("a");
    anchor.className = "result-link";
    anchor.href = artifact.url;
    anchor.textContent = `${labels[artifact.format] || artifact.format} · ${formatBytes(artifact.bytes)}`;
    if (artifact.format === "html") {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
    links.append(anchor);
  }
  document.querySelector("#result-note").textContent = event.note || "";
  resultPanel.hidden = false;
  resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function readEvents(response) {
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || "请求失败，请稍后重试。");
  }
  if (!response.body) throw new Error("浏览器无法读取生成进度，请更新浏览器后重试。");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  let completed = false;
  const handleLine = (line) => {
    if (!line.trim()) return;
    const event = JSON.parse(line);
    if (event.type === "progress") {
      progressTitle.textContent = event.message;
      progressDetail.textContent = "密钥仅保留在当前页面内存中。";
    } else if (event.type === "error") {
      throw new Error(event.message);
    } else if (event.type === "complete") {
      completed = true;
      renderArtifacts(event);
    }
  };
  while (true) {
    const { value, done } = await reader.read();
    pending += decoder.decode(value || new Uint8Array(), { stream: !done });
    const lines = pending.split("\n");
    pending = lines.pop() || "";
    for (const line of lines) handleLine(line);
    if (done) break;
  }
  if (pending.trim()) handleLine(pending);
  if (!completed) throw new Error("生成意外中断，请重试。若文件很长，可先拆分讲义。");
}

document.querySelector("#mode-file").addEventListener("click", () => setMode("file"));
document.querySelector("#mode-text").addEventListener("click", () => setMode("text"));
fileInput.addEventListener("change", () => showFile(fileInput.files[0]));
skillTierInput.addEventListener("change", syncTierSettings);
restoreTranslationPreferences();
syncTierSettings();
generatorForm.addEventListener("change", (event) => {
  if (event.target.matches("select, input[type='checkbox']")) saveTranslationPreferences();
});
sourceText.addEventListener("input", () => {
  document.querySelector("#character-count").textContent = `${sourceText.value.length.toLocaleString()} 字`;
});
for (const eventName of ["dragenter", "dragover"]) {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("is-dragging");
  });
}
for (const eventName of ["dragleave", "drop"]) {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-dragging");
  });
}
dropZone.addEventListener("drop", (event) => {
  const file = event.dataTransfer.files[0];
  if (!file) return;
  const transfer = new DataTransfer();
  transfer.items.add(file);
  fileInput.files = transfer.files;
  showFile(file);
});

generatorForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();
  resultPanel.hidden = true;
  if (!activeConfig) {
    showAuthScreen(false);
    return;
  }
  const formats = [...document.querySelectorAll('input[name="format"]:checked')].map((input) => input.value);
  if (!formats.length) return showError("请至少选择一种输出格式。");
  const payload = {
    ...activeConfig,
    skill_tier: currentTier(),
    discipline: document.querySelector("#discipline").value,
    layout: document.querySelector("#layout").value,
    comments: document.querySelector("#comments").value,
    term_strategy: document.querySelector("#term-strategy").value,
    formats,
    quiz_levels: [...document.querySelectorAll('input[name="quiz-level"]:checked')].map((input) => input.value),
    quiz_language: document.querySelector("#quiz-language").value,
    complete_handout: completeHandoutInput.checked,
    show_table: document.querySelector("#show-table").checked,
    include_images: document.querySelector("#include-images").checked,
    source_text: inputMode === "text" ? sourceText.value : "",
    file_name: "",
    file_base64: "",
  };
  try {
    if (inputMode === "file") {
      const file = fileInput.files[0];
      if (!file) throw new Error("请先选择一份讲义文件。");
      if (file.size > 25 * 1024 * 1024) throw new Error("文件不能超过 25 MB。");
      payload.file_name = file.name;
      payload.file_base64 = await fileToBase64(file);
    } else if (!payload.source_text.trim()) {
      throw new Error("请粘贴讲义原文后再生成。");
    }
    if (payload.include_images && (inputMode !== "file" || !/\.pdf$/i.test(payload.file_name))) {
      throw new Error("图片提取只支持 PDF 文件，请上传 PDF 或关闭此选项。");
    }
    if (/\.pptx$/i.test(payload.file_name) && !["pro", "max"].includes(payload.skill_tier)) {
      throw new Error("PPTX 输入仅 Pro 和 Max 档支持。");
    }
    if (!payload.discipline) throw new Error("请选择学科。");
    setGenerateBusy(true);
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    await readEvents(response);
  } catch (error) {
    showError(error instanceof Error ? error.message : "生成失败，请重试。");
  } finally {
    setGenerateBusy(false);
  }
});

syncProviderSettings();
setConnectionLabel(null);
syncThinkingEffortLabel();
syncThinkingEffortSupport();
syncAnswerDetailLabel();
syncUserMemoryCount();
updateMemoryState();
updateContextNote();
renderConversationLists();
updateSendState();
restoreSidebarPreference();
restoreRememberedConfig();
