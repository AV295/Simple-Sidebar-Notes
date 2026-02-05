# Simple Sidebar Notes

A lightweight, privacy-first note-taking extension that lives directly in the Firefox sidebar. Capture ideas, tasks, and quick references without leaving your current tab.

[![Firefox Add-ons](https://img.shields.io/badge/Available%20on-Firefox%20Add--ons-orange)](https://addons.mozilla.org/en-US/firefox/addon/simple-sidebar-notes/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/Version-1.0-blue)](https://github.com/aadhaar/simple-sidebar-notes/releases/tag/v1.0)

## Features

- **Lightweight & Private**: All notes stored locally on your device. No accounts, cloud services, or analytics.
- **Auto-Save**: Notes are automatically saved as you type—no manual save needed.
- **Quick Navigation**: Keyboard shortcuts and arrow navigation for efficient note browsing.
- **Drag & Drop**: Reorder notes instantly by dragging in the list.
- **Search**: Real-time search across note titles and content.
- **Resizable Layout**: Adjust the splitter between note list and editor for comfort.
- **Import/Export**: Backup and restore your notes as JSON files.
- **Keyboard Shortcuts**: Full keyboard support for power users.

## Installation

### From Firefox Add-ons (Recommended)
Install directly from the official Firefox Add-ons store:
[**Simple Sidebar Notes on Firefox Add-ons**](https://addons.mozilla.org/en-US/firefox/addon/simple-sidebar-notes/)

### From GitHub (For Development)
1. Clone this repository:
   ```bash
   git clone https://github.com/aadhaar/simple-sidebar-notes.git
   cd simple-sidebar-notes
   ```
2. Open Firefox and navigate to `about:debugging`
3. Click **"This Firefox"** → **"Load Temporary Add-on"**
4. Select the `manifest.json` file from the cloned directory

## Usage

### Opening the Sidebar
- Click the extension icon in Firefox toolbar
- Use the keyboard shortcut (if configured in Firefox)

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+F` / `Cmd+F` | Focus search input |
| `F2` | Edit selected note title |
| `Arrow Up/Down` | Navigate through notes |
| `Enter` | Move focus from list to editor |
| `Escape` | Return to list or cancel editing |
| `Delete` | Delete selected note |

### Managing Notes
- **Create**: Type in the editor area; first line becomes the note title
- **Rename**: Double-click a note title or press `F2`
- **Reorder**: Drag and drop notes in the list
- **Search**: Use the search bar to filter by title or content
- **Export**: Click the export button to download all notes as JSON
- **Import**: Click the import button to restore notes from a JSON file

## Project Structure

```
simple-sidebar-notes/
├── manifest.json           # Extension metadata and permissions
├── sidebar.html            # UI structure (sidebar interface)
├── sidebar.js              # Main application logic
├── sidebar.css             # Styling and layout
├── background.js           # Background script for sidebar management
├── browser-polyfill.js     # WebExtensions API polyfill
└── README.md               # This file
```

## Privacy & Security

✅ **No data collection**: This extension doesn't collect or transmit any data.  
✅ **Local storage only**: Notes are stored exclusively in Firefox's local storage on your device.  
✅ **No external requests**: The extension operates completely offline.  
✅ **Open source**: Full transparency—audit the code yourself.

## Technical Details

- **Type**: Firefox WebExtension
- **Manifest Version**: 2
- **Storage**: Browser's local storage API
- **Dependencies**: None (vanilla JavaScript)
- **Size**: ~23 KB
- **License**: MIT

## Browser Compatibility

- Firefox (Desktop) - Full support
- Firefox (Mobile) - Full support

## Screenshots

*Screenshots coming soon!*

## Development

### Building from Source
No build process required! This is a pure JavaScript extension.

### Running Locally
1. Clone the repository
2. Open `about:debugging` in Firefox
3. Click "Load Temporary Add-on" and select `manifest.json`
4. Changes are reflected immediately in the sidebar

### Code Quality
The codebase includes extensive inline comments explaining:
- DOM elements and state management
- Auto-save and title editing logic
- Event handlers and keyboard shortcuts
- Drag & drop and splitter functionality

## Support

- **Report Issues**: [GitHub Issues](https://github.com/aadhaar/simple-sidebar-notes/issues)
- **Firefox Add-ons Support**: [Extension Page](https://addons.mozilla.org/en-US/firefox/addon/simple-sidebar-notes/)
- **Contact**: aadhaar80@gmail.com

## License

This project is licensed under the **MIT License**—see the [LICENSE](LICENSE) file for details.

## Categories

- Appearance
- Alerts & Updates

---

**Version**: 1.0  
**Last Updated**: December 19, 2025
