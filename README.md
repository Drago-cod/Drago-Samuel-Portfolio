# Drago Samuel Jared — Software Engineer Portfolio

Pure static, zero-dependency software engineering portfolio for **Drago Samuel Jared (Sammiepro)**, B.Sc. Software Engineering candidate at Bugema University, Uganda.

No build step, no server setup, and no external UI frameworks—just clean HTML5, CSS3, and Vanilla JavaScript ready to open locally or deploy directly to GitHub Pages, Netlify, or Vercel.

---

## Features

- **Bespoke Responsive Design System**: Obsidian Dark & Architectural Light themes plus **4 Accent Palettes** (*Electric Sky*, *GX Crimson*, *Cyber Emerald*, *Warm Gold*) persisted without flash via `theme-init.js`.
- **Opera GX–Inspired Web Audio Engine (`sfx.js`)**: Real-time synthesized mechanical keyboard sounds, tactile hover/click switches, panel sweeps, volume slider, and 3 audio profiles (*GX Cyber*, *Mechanical*, *Minimal*) with zero audio file downloads.
- **Interactive Developer Experience**:
  - **Command Palette (`Ctrl+K` / `⌘K`)** for instant navigation, case studies, notes, theme/accent switching, and quick actions.
  - **Interactive Terminal (`drago@sammiepro:~$`)** supporting commands (`help`, `whoami`, `skills`, `projects`, `notes`, `overdrive`, etc.), `Tab` autocomplete, and command history.
  - **GX Overdrive Easter Egg** triggered via the Konami Code (`↑↑↓↓←→←→BA`) or `overdrive` in the terminal.
- **Selected Work, Engineering Notes & Live GitHub Feed**:
  - Filterable featured projects with interactive **Case Study Modals**.
  - **Engineering Notes** Reader Modal covering UI architecture, Web Audio synthesis, and asset optimization.
  - Live GitHub repository feed with 30-minute client caching and curated offline fallback.
- **Live Kampala Clock & Contact Form**: Real-time `Africa/Kampala (EAT · UTC+3)` status indicator, service inquiry pre-fill, and serverless contact form delivery via FormSubmit.
- **PWA Offline Caching (`sw.js`)**: Service Worker caching for fast repeat visits and offline support.

---

## Project Structure

```text
.
├── index.html            # Main portfolio page
├── styles.css            # Custom dark/light + accent design system
├── theme-init.js         # Pre-paint theme & accent initializer
├── sfx.js                # Web Audio Opera GX sound engine
├── app.js                # Command Palette, CLI, GitHub feed, clock, forms
├── sw.js                 # PWA Service Worker for offline caching
├── manifest.webmanifest  # Web App Manifest
├── robots.txt            # Search engine rules
└── img/                  # Optimized WebP/JPEG portraits & 64×64 PNG favicon
```

---

## Preview Locally

Open `index.html` directly in your browser, use VS Code **Live Server**, or run:

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

## Deploy

Push to GitHub and enable **GitHub Pages** (branch `main`, root `/`), or drag-and-drop into **Netlify** / **Vercel**.

---

## Contact

- **Email**: [dragosamuel9@gmail.com](mailto:dragosamuel9@gmail.com)
- **GitHub**: [github.com/dragosamuel](https://github.com/dragosamuel)
- **LinkedIn**: [linkedin.com/in/drago-samuel-4150a8237](https://www.linkedin.com/in/drago-samuel-4150a8237/)
