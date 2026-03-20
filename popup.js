// CopyMate — Popup Script (Redesigned)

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
  document.getElementById('itemCount').textContent = allItems.length;
  renderList();
}

function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll('.pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderList();
}

function renderList() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  const container = document.getElementById('clipList');
  container.innerHTML = '';

  let filtered = allItems;

  if (currentFilter === 'pinned') {
    filtered = filtered.filter((item) => item.pinned);
  }

  if (query) {
    filtered = filtered.filter(
      (item) =>
        item.text.toLowerCase().includes(query) ||
        item.source.toLowerCase().includes(query)
    );
  }

  if (filtered.length === 0) {
    const isPinned = currentFilter === 'pinned';
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon-wrap">${isPinned ? '📌' : '📋'}</div>
        <div class="empty-title">${isPinned ? 'No pinned clips' : 'No clips yet'}</div>
        <div class="empty-text">${isPinned ? 'Pin items to keep them safe from clearing' : 'Copy text on any page and it\'ll appear here'}</div>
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
  const preview = item.text.length > 200 ? item.text.slice(0, 200) + '…' : item.text;
  const charCount = item.text.length >= 1000 ? `${(item.text.length / 1000).toFixed(1)}k` : item.text.length;

  el.innerHTML = `
    <div class="pin-indicator"></div>
    <div class="clip-content">
      <div class="clip-text">${escapeHtml(preview)}</div>
    </div>
    <div class="clip-footer">
      <div class="clip-meta">
        <span class="clip-source">🌐 ${escapeHtml(item.source)}</span>
        <span class="clip-source-dot"></span>
        <span class="clip-time">${timeAgo}</span>
      </div>
      <span class="clip-chars">${charCount} chars</span>
    </div>
    <div class="clip-actions">
      <button class="clip-action-btn copy-btn" title="Copy">📄</button>
      <button class="clip-action-btn pin-btn" title="${item.pinned ? 'Unpin' : 'Pin'}">${item.pinned ? '📌' : '📍'}</button>
      <button class="clip-action-btn delete" title="Delete">✕</button>
    </div>
  `;

  // Click anywhere to copy
  el.addEventListener('click', (e) => {
    if (e.target.closest('.clip-action-btn')) return;
    copyToClipboard(item.text, el);
  });

  // Explicit copy button
  el.querySelector('.copy-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    copyToClipboard(item.text, el);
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

  // Delete with animation
  el.querySelector('.delete').addEventListener('click', async (e) => {
    e.stopPropagation();
    el.classList.add('deleting');
    setTimeout(async () => {
      await chrome.runtime.sendMessage({ action: 'deleteItem', id: item.id });
      await refreshList();
    }, 280);
  });

  return el;
}

async function clearHistory() {
  if (allItems.length === 0) return;
  await chrome.runtime.sendMessage({ action: 'clearHistory' });
  await refreshList();
  showToast('Cleared! Pinned clips kept.');
}

function copyToClipboard(text, cardEl) {
  navigator.clipboard.writeText(text).then(() => {
    if (cardEl) {
      cardEl.classList.add('copied');
      setTimeout(() => cardEl.classList.remove('copied'), 500);
    }
    showToast('Copied to clipboard!');
  }).catch(() => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast('Copied to clipboard!');
  });
}

function showToast(message) {
  const toast = document.getElementById('toast');
  document.getElementById('toastText').textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2000);
}

function getTimeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
