# Contributing to Simple Sidebar Notes

Thank you for your interest in Simple Sidebar Notes! This project is maintained as a reference implementation of a lightweight Firefox extension and welcomes contributions, ideas, and feedback.

## Project Status

This is an **open-source reference project** showcasing best practices for Firefox WebExtension development. While the primary version is maintained on the official Firefox Add-ons store, the GitHub repository serves as:
- Source code reference for developers
- Community feedback and issue tracking
- Learning resource for extension development

## How to Contribute

### Reporting Issues

Found a bug or have a feature suggestion? Please open an issue on [GitHub Issues](https://github.com/aadhaar/simple-sidebar-notes/issues).

When reporting an issue, include:
- **Clear description** of the problem or suggestion
- **Steps to reproduce** (for bugs)
- **Expected vs. actual behavior**
- **Firefox version and OS**
- **Screenshots** if applicable

### Suggesting Features

Feature suggestions are welcome! Please describe:
- What you'd like to see added
- Why it would be useful
- How it might work
- Any potential impact on performance or privacy

### Code Contributions

We welcome pull requests! Here's how to contribute code:

1. **Fork the repository** on GitHub
2. **Create a feature branch** (`git checkout -b feature/your-feature-name`)
3. **Make your changes** with clear, commented code
4. **Test thoroughly** in Firefox before submitting
5. **Commit with clear messages** (`git commit -am 'Add feature: description'`)
6. **Push to your fork** (`git push origin feature/your-feature-name`)
7. **Open a Pull Request** with a description of your changes

### Code Style Guidelines

- Use **vanilla JavaScript** (no frameworks)
- Include **inline comments** explaining complex logic
- Follow **existing code patterns** in the project
- Keep changes **focused and minimal**
- Ensure **no breaking changes** to existing functionality

### Testing

Before submitting a PR:
1. Load the extension temporarily in Firefox (`about:debugging`)
2. Test all affected functionality
3. Verify keyboard shortcuts work as expected
4. Check for console errors (F12 → Console)
5. Test in a fresh Firefox profile if possible

### Privacy & Security

Any contributions must:
- **Not collect or transmit data** from users
- **Respect the local-only storage model**
- **Maintain strict Content Security Policy compliance**
- **Not introduce external dependencies** without discussion

## Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/aadhaar/simple-sidebar-notes.git
   ```

2. Load in Firefox for development:
   - Open `about:debugging`
   - Click "Load Temporary Add-on"
   - Select `manifest.json` from the directory

3. Make changes and reload in Firefox (Ctrl+Shift+M or manually reload)

## Project Structure

```
├── manifest.json       # Extension metadata
├── sidebar.html        # UI markup
├── sidebar.js          # Main logic
├── sidebar.css         # Styling
├── background.js       # Background script
└── browser-polyfill.js # API compatibility layer
```

## Release Process

Version releases are made through:
1. Version bump in `manifest.json`
2. Update to `CHANGELOG.md`
3. GitHub release with tag (e.g., `v1.0`)
4. Submission to Firefox Add-ons store

Community contributors are credited in release notes.

## Questions?

Feel free to open an issue or contact aadhaar80@gmail.com with questions about contributing.

## License

All contributions are licensed under the MIT License.

---

Thank you for helping make Simple Sidebar Notes better! 🙌
