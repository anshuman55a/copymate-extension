# 📋 CopyMate — Clipboard History Manager

A Chrome/Edge browser extension that saves your clipboard history so you never lose a copied text again. Search, pin favorites, and re-copy with one click.

![Chrome Web Store](https://img.shields.io/badge/Manifest-V3-blue?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## ✨ Features

- 📝 **Clipboard History** — Automatically stores your last 50 copied texts
- 🔍 **Search** — Instantly find any past copy by content or source
- 📌 **Pin Favorites** — Pin frequently used snippets (emails, addresses, code blocks)
- 🖱️ **One-Click Copy** — Click any item to copy it back to your clipboard
- 🌐 **Source Tracking** — See which website each text was copied from
- 🗑️ **Clear History** — Remove all items while keeping your pinned favorites
- ⌨️ **Keyboard Shortcut** — `Alt+C` to open clipboard history instantly

---

## 📸 Screenshots

> _Load the extension and take screenshots to add here._

---

## 📦 Installation

### From Chrome Web Store
> _Coming soon — link will be added after publishing._

### Developer Mode (Local)
1. Clone this repo:
   ```bash
   git clone https://github.com/anshuman55a/copymate-extension.git
   ```
2. Open `chrome://extensions/` in Chrome/Edge
3. Enable **Developer mode** (toggle in top-right)
4. Click **"Load unpacked"** → Select the cloned folder
5. The 📋 icon appears in your toolbar — start copying text on any page!

---

## 🛠 Tech Stack

- **Manifest V3** — Chrome's latest extension platform
- **Vanilla JavaScript & CSS** — Zero dependencies
- **Chrome Storage API** — Persistent clipboard history
- **Content Scripts** — Detects copy events on all web pages

---

## 📁 Project Structure

```
copymate-extension/
├── manifest.json       # Extension config (Manifest V3)
├── background.js       # Service worker — storage management
├── content.js          # Content script — copy event detection
├── popup.html          # Popup UI structure
├── popup.css           # Teal/cyan dark theme styles
├── popup.js            # History rendering, search, pin/unpin
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 🔒 Privacy

CopyMate stores all clipboard data **locally on your device** using Chrome's Storage API. No data is ever transmitted to any server. Your clipboard history stays private.

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
