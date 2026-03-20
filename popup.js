// CopyMate — Popup Script

document.addEventListener('DOMContentLoaded', init);

let allItems = [];
let currentFilter = 'all';

async function init() {
  await refreshList();

  document.getElementById('searchInput').addEventListener('input', renderList);
  document.getElementById('filterAll').addEventListener('click', () => setFilter('all'));
  document.getElementById('filterPinned').addEventListener('click', () => setFilter('pinned'));
  document.getElementById('clearBtn').addEventListener('click', clearHistory);
}

async function refreshList() {
  allItems = await chrome.runtime.sendMessage({ action: 'getHistory' });
  document.getElementById('itemCount').textContent = `${allItems.length} item${allItems.length !== 1 ? 's' : ''}`;
  renderList();
}

function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll('.view-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderList();
}

function renderList() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  const container = document.getElementById('clipList');
  container.innerHTML = '';

  let filtered = allItems;

  // Filter
  if (currentFilter === 'pinned') {
    filtered = filtered.filter((item) => item.pinned);
  }

  // Search
  if (query) {
    filtered = filtered.filter(
      (item) =>
        item.text.toLowerCase().includes(query) ||
        item.source.toLowerCase().includes(query)
    );
  }

  if (filtered.length === 0) {
    const emptyMsg = currentFilter === 'pinned' ? 'No pinned items yet.\nPin items by hovering and clicking 📌' : 'No clipboard items yet.\nCopy some text on any page!';
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${currentFilter === 'pinned' ? '📌' : '📋'}</div>
        <div class="empty-state-text">${emptyMsg}</div>
      </div>
    `;
    return;
  }

  // Sort: pinned first, then by time
  filtered.sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return b.copiedAt - a.copiedAt;
  });

  filtered.forEach((item) => container.appendChild(createClipItem(item)));
}

function createClipItem(item) {
  const el = document.createElement('div');
  el.className = `clip-item${item.pinned ? ' pinned' : ''}`;

  const timeAgo = getTimeAgo(item.copiedAt);
  const preview = item.text.length > 200 ? item.text.slice(0, 200) + '...' : item.text;

  el.innerHTML = `
    <div class="clip-text">${escapeHtml(preview)}</div>
    <div class="clip-meta">
      <span class="clip-source">🌐 ${escapeHtml(item.source)}</span>
      <span class="clip-time">${timeAgo}</span>
    </div>
    <div class="clip-actions">
      <button class="clip-action-btn pin-btn" title="${item.pinned ? 'Unpin' : 'Pin'}">${item.pinned ? '📌' : '📍'}</button>
      <button class="clip-action-btn delete" title="Delete">✕</button>
    </div>
  `;

  // Click to copy
  el.addEventListener('click', (e) => {
    if (e.target.closest('.clip-action-btn')) return;
    copyToClipboard(item.text);
  });

  // Pin/Unpin
  el.querySelector('.pin-btn').addEventListener('click', async (e) => {
    e.stopPropagation();
    if (item.pinned) {
      await chrome.runtime.sendMessage({ action: 'unpinItem', id: item.id });
    } else {
      await chrome.runtime.sendMessage({ action: 'pinItem', id: item.id });
    }
    await refreshList();
  });

  // Delete
  el.querySelector('.delete').addEventListener('click', async (e) => {
    e.stopPropagation();
    el.style.transform = 'translateX(100%)';
    el.style.opacity = '0';
    setTimeout(async () => {
      await chrome.runtime.sendMessage({ action: 'deleteItem', id: item.id });
      await refreshList();
    }, 200);
  });

  return el;
}

async function clearHistory() {
  if (allItems.length === 0) return;
  await chrome.runtime.sendMessage({ action: 'clearHistory' });
  await refreshList();
  showToast('History cleared (pinned items kept)');
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast('Copied!');
  }).catch(() => {
    // Fallback
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast('Copied!');
  });
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 1500);
}

function getTimeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
