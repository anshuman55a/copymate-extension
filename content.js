// CopyMate — Content Script
// Detects copy events on web pages and sends the copied text to the background

document.addEventListener('copy', () => {
  // Small delay to let the clipboard update
  setTimeout(async () => {
    try {
      // Read from selection since clipboard API may not be available in content scripts
      const selection = window.getSelection();
      const text = selection ? selection.toString().trim() : '';

      if (text && text.length > 0 && text.length < 10000) {
        chrome.runtime.sendMessage({
          action: 'addClipboardItem',
          text: text,
          source: window.location.hostname,
          url: window.location.href,
        });
      }
    } catch (e) {
      // Silently fail if permissions aren't available
    }
  }, 50);
});
