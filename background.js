// CopyMate — Background Service Worker
// Manages clipboard history storage and cleanup

const CLIPBOARD_KEY = 'copymate_history';
const PINNED_KEY = 'copymate_pinned';
const MAX_ITEMS = 50;

// Initialize storage
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    [CLIPBOARD_KEY]: [],
    [PINNED_KEY]: [],
  });
});

// Message handler
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message).then(sendResponse);
  return true;
});

async function handleMessage(message) {
  switch (message.action) {
    case 'addClipboardItem':
      return await addItem(message.text, message.source, message.url);

    case 'getHistory':
      return await getHistory();

    case 'deleteItem':
      return await deleteItem(message.id);

    case 'clearHistory':
      return await clearHistory();

    case 'pinItem':
      return await pinItem(message.id);

    case 'unpinItem':
      return await unpinItem(message.id);

    case 'getPinned':
      return await getPinned();

    default:
      return { error: 'Unknown action' };
  }
}

async function addItem(text, source, url) {
  const data = await chrome.storage.local.get(CLIPBOARD_KEY);
  let history = data[CLIPBOARD_KEY] || [];

  // Check for duplicates — move to top if exists
  const existingIndex = history.findIndex((item) => item.text === text);
  if (existingIndex !== -1) {
    history.splice(existingIndex, 1);
  }

  const item = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    text,
    source: source || 'Unknown',
    url: url || '',
    copiedAt: Date.now(),
  };

  history.unshift(item);

  // Keep max items (exclude pinned from count)
  if (history.length > MAX_ITEMS) {
    history = history.slice(0, MAX_ITEMS);
  }

  await chrome.storage.local.set({ [CLIPBOARD_KEY]: history });
  return { success: true };
}

async function getHistory() {
  const data = await chrome.storage.local.get([CLIPBOARD_KEY, PINNED_KEY]);
  const history = data[CLIPBOARD_KEY] || [];
  const pinnedIds = new Set(data[PINNED_KEY] || []);

  return history.map((item) => ({
    ...item,
    pinned: pinnedIds.has(item.id),
  }));
}

async function deleteItem(id) {
  const data = await chrome.storage.local.get([CLIPBOARD_KEY, PINNED_KEY]);
  let history = data[CLIPBOARD_KEY] || [];
  let pinned = data[PINNED_KEY] || [];

  history = history.filter((item) => item.id !== id);
  pinned = pinned.filter((pinnedId) => pinnedId !== id);

  await chrome.storage.local.set({
    [CLIPBOARD_KEY]: history,
    [PINNED_KEY]: pinned,
  });
  return { success: true };
}

async function clearHistory() {
  const data = await chrome.storage.local.get([CLIPBOARD_KEY, PINNED_KEY]);
  const pinnedIds = new Set(data[PINNED_KEY] || []);
  let history = data[CLIPBOARD_KEY] || [];

  // Keep pinned items
  history = history.filter((item) => pinnedIds.has(item.id));

  await chrome.storage.local.set({ [CLIPBOARD_KEY]: history });
  return { success: true };
}

async function pinItem(id) {
  const data = await chrome.storage.local.get(PINNED_KEY);
  const pinned = data[PINNED_KEY] || [];
  if (!pinned.includes(id)) {
    pinned.push(id);
  }
  await chrome.storage.local.set({ [PINNED_KEY]: pinned });
  return { success: true };
}

async function unpinItem(id) {
  const data = await chrome.storage.local.get(PINNED_KEY);
  let pinned = data[PINNED_KEY] || [];
  pinned = pinned.filter((pinnedId) => pinnedId !== id);
  await chrome.storage.local.set({ [PINNED_KEY]: pinned });
  return { success: true };
}
