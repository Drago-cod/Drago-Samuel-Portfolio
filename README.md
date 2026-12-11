# Drago Samuel Jared — Full-Stack Engineering Portfolio

Personal software engineering portfolio and backend platform for **Drago Samuel Jared (Sammiepro)**, B.Sc. Software Engineering candidate at Bugema University, Uganda.

Built with zero heavy frontend frameworks—combining a custom Obsidian/Light design system, synthesized Opera GX–inspired Web Audio SFX, an interactive developer CLI, PWA offline caching, and a security-hardened Node.js/Express/MongoDB backend with a protected Admin Inbox & Analytics console.

---

## Highlights

- **Bespoke Responsive Design System**: Obsidian Dark & Architectural Light themes plus **4 Accent Palettes** (*Electric Sky*, *GX Crimson*, *Cyber Emerald*, *Warm Gold*) persisted without flash via `theme-init.js`.
- **Opera GX–Inspired Web Audio Engine (`sfx.js`)**: Zero-MP3 synthesized mechanical keystrokes, tactile hover/click switches, panel sweeps, volume control, and 3 audio profiles (*GX Cyber*, *Mechanical*, *Minimal*).
- **Interactive Developer Experience**:
  - **Command Palette (`Ctrl+K` / `⌘K`)** for instant navigation, case studies, theme/accent switching, and actions.
  - **Interactive Terminal (`drago@sammiepro:~$`)** supporting commands (`help`, `whoami`, `skills`, `projects`, `notes`, `overdrive`, etc.), `Tab` autocomplete, and command history.
  - **GX Overdrive Easter Egg** via the Konami Code (`↑↑↓↓←→←→BA`) or `overdrive` in the terminal.
- **Selected Work, Engineering Notes & Live GitHub Feed**:
  - Category-filtered featured projects with interactive **Case Study Modals**.
  - **Engineering Notes** reader modal documenting security, audio synthesis, and performance decisions.
  - Live GitHub repository showcase with 30-minute client caching and offline snapshot fallback.
- **Live Kampala Availability Clock & Services**: Real-time `Africa/Kampala (EAT · UTC+3)` working-hours indicator and one-click service inquiry pre-fill.
- **PWA Offline Support (`sw.js`)**: Network-first HTML + stale-while-revalidate asset caching for instant repeat loads while keeping `/api/*` and `/admin` uncached.
- **Hardened Express + MongoDB Backend & `/admin` Console**:
  - Explicit public static file allowlist (backend files and `.env` are never served).
  - Strict Helmet CSP (`script-src 'self'`, zero inline JS/styles), API rate limiting, and HTML-escaped Nodemailer notifications.
  - Protected `/admin` Inbox & Visitor Analytics dashboard authenticated with constant-time SHA-256 verification and HMAC-SHA256 `HttpOnly` cookies.

---

## Project Structure

```text
.
├── index.html            # Main portfolio application
├── styles.css            # Custom dark/light + accent design system
├── theme-init.js         # Pre-paint theme & accent initializer
├── sfx.js                # Web Audio Opera GX sound engine
├── app.js                # Command Palette, CLI, GitHub feed, clock, forms
├── sw.js                 # PWA Service Worker for offline static caching
├── admin.html            # Protected Admin Inbox & Analytics UI
├── admin.css / admin.js  # Admin console styles & API client
├── server.js             # Hardened Express server & explicit asset routing
├── lib/security.js       # Shared XSS escaping, validation & HMAC auth helpers
├── routes/               # Express routers (contact, visitor, admin)
├── models/               # Mongoose schemas (Contact, Visitor)
├── tests/                # Native node:test security & integrity test suite
├── img/                  # Optimized WebP/JPEG portraits & 64×64 PNG favicon
├── render.yaml           # Render cloud deployment blueprint
└── Dockerfile            # Non-root Node 22 Alpine production container
```

---

## Local Development

### 1. Static Preview (Frontend Only)
```bash
python3 -m http.server 8080
# Open http://localhost:8080
```
*(In static hosting mode, the contact form automatically falls back to FormSubmit.)*

### 2. Full-Stack Mode (Express + MongoDB + `/admin`)
```bash
npm install
cp .env.example .env
# Edit .env and set MONGODB_URI, ADMIN_PASSWORD, ADMIN_SESSION_SECRET (and optional EMAIL_USER / EMAIL_PASS)
npm start
# Portfolio: http://localhost:3000
# Admin Console: http://localhost:3000/admin
```

---

## Running Automated Tests

Uses Node's built-in `node:test` runner with zero external test dependencies:

```bash
npm test
```

Tests verify HTML escaping, contact validation & honeypot filtering, constant-time password checks, HMAC session token signing/expiry/tamper rejection, static allowlist protection, strict CSP compliance, DOM ID wiring, and Service Worker precache integrity.

---

## Deployment

- **Render**: Connect this repository and Render will auto-detect `render.yaml` (fill in `MONGODB_URI`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in the Render dashboard).
- **Docker**:
  ```bash
  docker build -t drago-portfolio .
  docker run -p 3000:3000 --env-file .env drago-portfolio
  ```
- **Static Hosting (GitHub Pages / Netlify)**: Deploy the root directory directly—contact delivery gracefully falls back to FormSubmit.

---

## Contact

- **Email**: [dragosamuel9@gmail.com](mailto:dragosamuel9@gmail.com)
- **GitHub**: [github.com/dragosamuel](https://github.com/dragosamuel)
- **LinkedIn**: [linkedin.com/in/drago-samuel-4150a8237](https://www.linkedin.com/in/drago-samuel-4150a8237/)
