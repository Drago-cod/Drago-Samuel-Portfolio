(function () {
    'use strict';

    const CONFIG = {
        email: 'dragosamuel9@gmail.com',
        formSubmitEndpoint: 'https://formsubmit.co/ajax/dragosamuel443@gmail.com',
        apiContactEndpoint: '/api/contact',
        apiVisitorEndpoint: '/api/visitor',
        apiVisitorStatsEndpoint: '/api/visitor/stats',
        githubUsers: ['Drago-cod', 'dragosamuel'],
        githubCacheKey: 'portfolio-github-cache-v1',
        githubCacheTtlMs: 30 * 60 * 1000
    };

    const ACCENTS = {
        sky: 'Electric Sky',
        crimson: 'GX Crimson',
        emerald: 'Cyber Emerald',
        gold: 'Warm Gold'
    };

    const LANG_COLORS = {
        JavaScript: '#f1e05a',
        HTML: '#e34c26',
        CSS: '#563d7c',
        Python: '#3572A5',
        PHP: '#4F5D95',
        TypeScript: '#3178c6'
    };

    const FALLBACK_REPOS = [
        {
            name: 'Drago-Samuel-Portfolio',
            description: 'Full-stack Node.js/Express/MongoDB engineering portfolio with GX Web Audio SFX, Command Palette, and Admin Inbox.',
            language: 'JavaScript',
            stargazers_count: 1,
            forks_count: 0,
            html_url: 'https://github.com/Drago-cod/Drago-Samuel-Portfolio',
            pushed_at: '2026-12-11T09:00:00Z'
        },
        {
            name: 'lg',
            description: 'Responsive community web platform for the LG SDA Choir showcasing sacred music, events, and announcements.',
            language: 'HTML',
            stargazers_count: 1,
            forks_count: 0,
            html_url: 'https://dragosamuel.github.io/lg/',
            pushed_at: '2026-08-21T12:00:00Z'
        },
        {
            name: 'dra',
            description: 'Personal web lab and responsive front-end design experiments built with semantic HTML5 and CSS3.',
            language: 'CSS',
            stargazers_count: 1,
            forks_count: 0,
            html_url: 'https://dragosamuel.github.io/dra/',
            pushed_at: '2025-09-10T10:00:00Z'
        },
        {
            name: '24-bse-bu-r-0010',
            description: 'Bachelor of Software Engineering coursework & portfolio repository at Bugema University.',
            language: 'JavaScript',
            stargazers_count: 1,
            forks_count: 0,
            html_url: 'https://github.com/dragosamuel',
            pushed_at: '2025-03-21T08:00:00Z'
        }
    ];

    const PROJECTS = {
        'lg-choir': {
            category: 'Web Platform · Live Production',
            title: 'LG SDA Choir Web Platform',
            overview:
                'An organizational web presence built for the LG SDA Choir to centralize sacred music sharing, event schedules, and community announcements in a clean, mobile-accessible portal.',
            challenge:
                'Choir members and community visitors relied on scattered messaging groups to find upcoming programs, worship schedules, and recordings, making updates difficult to discover on mobile devices.',
            solution:
                'Designed a structured, responsive front-end platform using semantic HTML5, CSS3, Bootstrap, and JavaScript with clear visual hierarchy for events, audio/media links, and rapid page loading on mobile connections.',
            highlights: [
                'Mobile-first responsive layout optimized for low-bandwidth access across phones and desktops.',
                'Dedicated sections for upcoming choir events, ministry background, and music outreach.',
                'Deployed across GitHub Pages with a secondary InfinityFree hosting mirror for high availability.'
            ],
            stack: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap', 'GitHub Pages'],
            links: [
                { label: 'Visit Live Site', url: 'https://dragosamuel.github.io/lg/', primary: true },
                { label: 'Mirror Deployment', url: 'http://LG.infinityfreeapp.com', primary: false },
                { label: 'GitHub Profile', url: 'https://github.com/dragosamuel', primary: false }
            ]
        },
        'portfolio-api': {
            category: 'Full-Stack Architecture · 2026',
            title: 'Full-Stack Portfolio & Contact API Platform',
            overview:
                'A production-ready personal software engineering platform uniting a zero-dependency responsive front end with a security-hardened Node.js/Express REST API, Admin Inbox, and MongoDB persistence.',
            challenge:
                'Standard static portfolios lack real backend contact persistence, security hardening, and interactive engineering polish, while bloated CDN templates degrade load speed and distinctiveness.',
            solution:
                'Engineered a custom CSS design system (dark/light + 4 accent palettes, Web Audio GX SFX, Command Palette, live CLI, WebP optimization) backed by Express.js routes with strict Helmet CSP, rate limiting, HTML-escaped Nodemailer delivery, and an HMAC-protected Admin Dashboard.',
            highlights: [
                'Reduced portrait and favicon payload by over 95% via WebP/PNG optimization.',
                'Hardened static serving so backend source files and manifests are never exposed publicly.',
                'Includes protected /admin inbox & visitor analytics using zero extra auth dependencies.'
            ],
            stack: ['Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'Helmet CSP', 'Web Audio API', 'Vanilla JS'],
            links: [
                { label: 'View Repository', url: 'https://github.com/Drago-cod/Drago-Samuel-Portfolio', primary: true }
            ]
        },
        'python-analytics': {
            category: 'Python & Data Tooling',
            title: 'Python Data Analysis & Visualization Suite',
            overview:
                'A modular Python workflow designed to ingest raw tabular datasets, normalize missing or inconsistent fields, run descriptive statistical summaries, and generate clear visual trend outputs.',
            challenge:
                'Raw CSV and spreadsheet datasets frequently require repetitive manual cleaning and formatting before meaningful metrics or charts can be inspected reliably.',
            solution:
                'Built reusable Python & Pandas processing pipelines with structured validation, summary statistics generation, and lightweight Flask/export hooks for sharing visual findings cleanly.',
            highlights: [
                'Automated missing-value handling, type normalization, and outlier inspection with Pandas.',
                'Repeatable statistical summaries (distributions, correlations, and trend series).',
                'Clean, readable script structure following testable Python engineering conventions.'
            ],
            stack: ['Python', 'Pandas', 'Flask', 'Data Visualization', 'Automation'],
            links: [
                { label: 'Explore GitHub Profile', url: 'https://github.com/dragosamuel', primary: true }
            ]
        },
        'web-archive': {
            category: 'Responsive UI · Live Archive',
            title: 'Responsive Web Lab & Archive',
            overview:
                'A live archive of earlier web builds and front-end experiments documenting foundational mastery of semantic HTML, responsive layout grids, and CSS interaction patterns.',
            challenge:
                'Building fluid multi-device layouts without relying on heavy abstractions requires disciplined understanding of CSS layout mechanics, spacing systems, and progressive enhancement.',
            solution:
                'Developed and deployed iterative web interfaces testing cross-viewport responsiveness, typography hierarchy, and lightweight interaction transitions across desktop and mobile screens.',
            highlights: [
                'Demonstrates clear engineering progression from early HTML/CSS builds to full-stack systems.',
                'Clean semantic structure with responsive breakpoint handling across mobile and desktop.',
                'Hosted live on GitHub Pages and InfinityFree for public verification.'
            ],
            stack: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Layouts'],
            links: [
                { label: 'Open Live Archive', url: 'https://dragosamuel.github.io/dra/', primary: true },
                { label: 'Mirror Site', url: 'http://dragosamuel.infinityfreeapp.com', primary: false }
            ]
        }
    };

    /* ----------------------------------------------------------------------
       DOM References
    ---------------------------------------------------------------------- */
    const html = document.documentElement;
    const header = document.getElementById('siteHeader');
    const scrollProgress = document.getElementById('scrollProgress');
    const cmdTrigger = document.getElementById('cmdTrigger');
    const sfxToggle = document.getElementById('sfxToggle');
    const gxPopover = document.getElementById('gxPopover');
    const gxSfxSwitch = document.getElementById('gxSfxSwitch');
    const gxVolumeSlider = document.getElementById('gxVolumeSlider');
    const themeToggle = document.getElementById('themeToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const toastEl = document.getElementById('toast');

    const kampalaClock = document.getElementById('kampalaClock');
    const heroStatusDot = document.getElementById('heroStatusDot');
    const heroStatusText = document.getElementById('heroStatusText');
    const contactLiveStatus = document.getElementById('contactLiveStatus');

    const projectModal = document.getElementById('projectModal');
    const projectModalCategory = document.getElementById('projectModalCategory');
    const projectModalTitle = document.getElementById('projectModalTitle');
    const projectModalBody = document.getElementById('projectModalBody');
    const projectModalFoot = document.getElementById('projectModalFoot');

    const articleModal = document.getElementById('articleModal');
    const articleModalMeta = document.getElementById('articleModalMeta');
    const articleModalTitle = document.getElementById('articleModalTitle');
    const articleModalBody = document.getElementById('articleModalBody');

    const overdriveBanner = document.getElementById('overdriveBanner');
    const exitOverdriveBtn = document.getElementById('exitOverdriveBtn');

    const commandModal = document.getElementById('commandModal');
    const cmdInput = document.getElementById('cmdInput');
    const cmdList = document.getElementById('cmdList');

    const cliOutput = document.getElementById('cliOutput');
    const cliForm = document.getElementById('cliForm');
    const cliInput = document.getElementById('cliInput');

    const githubReposGrid = document.getElementById('githubReposGrid');
    const githubSyncBadge = document.getElementById('githubSyncBadge');
    const githubRepoCount = document.getElementById('githubRepoCount');

    const contactForm = document.getElementById('contactForm');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');
    const charCount = document.getElementById('charCount');
    const formStatus = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');
    const footerVisits = document.getElementById('footerVisits');

    const sfx = () => window.PortfolioSFX;

    let toastTimer = null;
    let lastFocusedEl = null;

    /* ----------------------------------------------------------------------
       Toast Notification
    ---------------------------------------------------------------------- */
    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.hidden = true;
        }, 2800);
    }

    /* ----------------------------------------------------------------------
       Theme & Accent Palette Switcher
    ---------------------------------------------------------------------- */
    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) {
            themeMeta.setAttribute('content', theme === 'light' ? '#f8f9fb' : '#090b0f');
        }
        try {
            localStorage.setItem('portfolio-theme', theme);
        } catch (e) {}
    }

    function applyAccent(accent, announce) {
        if (!ACCENTS[accent]) return;
        html.setAttribute('data-accent', accent);
        try {
            localStorage.setItem('portfolio-accent', accent);
        } catch (e) {}

        document.querySelectorAll('[data-accent-pick]').forEach((btn) => {
            const active = btn.dataset.accentPick === accent;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        if (announce) {
            sfx()?.tab();
            showToast(`Accent: ${ACCENTS[accent]}`);
        }
    }

    applyAccent(html.getAttribute('data-accent') || 'sky', false);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            sfx()?.theme(next);
            showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} theme`);
        });
    }

    /* ----------------------------------------------------------------------
       GX Studio Popover (Volume, Sound Profiles, Accent Swatches)
    ---------------------------------------------------------------------- */
    function setGxPopover(open, silent) {
        if (!gxPopover || !sfxToggle) return;
        const wasOpen = !gxPopover.hidden;
        if (wasOpen === open) return;
        gxPopover.hidden = !open;
        sfxToggle.setAttribute('aria-expanded', String(open));
        if (!silent) {
            if (open) sfx()?.modalOpen();
            else sfx()?.modalClose();
        }
    }

    if (sfxToggle && gxPopover) {
        sfxToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            setGxPopover(gxPopover.hidden);
        });

        gxPopover.addEventListener('click', (e) => e.stopPropagation());

        document.addEventListener('click', () => {
            if (!gxPopover.hidden) setGxPopover(false, true);
        });
    }

    if (gxSfxSwitch) {
        gxSfxSwitch.addEventListener('click', () => {
            const engine = sfx();
            if (!engine) return;
            const nowOn = engine.toggle();
            showToast(nowOn ? 'GX Sound Effects: On' : 'GX Sound Effects: Muted');
        });
    }

    if (gxVolumeSlider) {
        gxVolumeSlider.addEventListener('input', () => {
            sfx()?.setVolume(Number(gxVolumeSlider.value) / 100);
        });
        gxVolumeSlider.addEventListener('change', () => {
            sfx()?.click();
        });
    }

    document.querySelectorAll('[data-sfx-profile]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const nextProfile = btn.dataset.sfxProfile;
            sfx()?.setProfile(nextProfile);
            showToast(`Audio profile: ${btn.textContent.trim()}`);
        });
    });

    document.querySelectorAll('[data-accent-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
            applyAccent(btn.dataset.accentPick, true);
        });
    });

    /* ----------------------------------------------------------------------
       Live Kampala Clock & Real-Time Availability
    ---------------------------------------------------------------------- */
    function getKampalaStatus() {
        try {
            const now = new Date();
            const timeFmt = new Intl.DateTimeFormat('en-GB', {
                timeZone: 'Africa/Kampala',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            const dayFmt = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Africa/Kampala',
                weekday: 'short'
            });
            const timeStr = timeFmt.format(now);
            const weekday = dayFmt.format(now);
            const hour = parseInt(timeStr.split(':')[0], 10);
            const isWeekday = !['Sat', 'Sun'].includes(weekday);
            const isOnline = isWeekday && hour >= 8 && hour < 19;
            return { timeStr, weekday, isOnline };
        } catch (e) {
            return { timeStr: 'EAT', weekday: '', isOnline: true };
        }
    }

    function updateKampalaClock() {
        const info = getKampalaStatus();
        if (kampalaClock) {
            kampalaClock.textContent = `KAMPALA · ${info.timeStr} EAT`;
        }
        if (heroStatusDot) {
            heroStatusDot.classList.toggle('is-away', !info.isOnline);
        }
        if (heroStatusText) {
            heroStatusText.textContent = info.isOnline
                ? `Online in Kampala (${info.timeStr} EAT) · Available for Roles & Projects`
                : `Kampala (${info.timeStr} EAT) · Available for Roles & Freelance`;
        }
        if (contactLiveStatus) {
            contactLiveStatus.textContent = info.isOnline
                ? `Bugema University, Uganda · ${info.timeStr} EAT (Active Hours)`
                : `Bugema University, Uganda · ${info.timeStr} EAT (Replies within 24h)`;
        }
    }

    updateKampalaClock();
    setInterval(updateKampalaClock, 15000);

    /* ----------------------------------------------------------------------
       Cursor Spotlight Card Borders
    ---------------------------------------------------------------------- */
    const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsHoverPointer =
        window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (!prefersReducedMotion && supportsHoverPointer) {
        let spotRaf = false;
        let lastEvent = null;

        document.addEventListener(
            'pointermove',
            (e) => {
                lastEvent = e;
                if (spotRaf) return;
                spotRaf = true;
                window.requestAnimationFrame(() => {
                    spotRaf = false;
                    if (!lastEvent || !lastEvent.target || !lastEvent.target.closest) return;
                    const card = lastEvent.target.closest('.card, .project-card, .repo-card');
                    if (!card) return;
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty('--spot-x', `${lastEvent.clientX - rect.left}px`);
                    card.style.setProperty('--spot-y', `${lastEvent.clientY - rect.top}px`);
                });
            },
            { passive: true }
        );
    }

    /* ----------------------------------------------------------------------
       Header Scroll State & Reading Progress
    ---------------------------------------------------------------------- */
    let ticking = false;
    function updateScrollUI() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

        if (scrollProgress) scrollProgress.style.width = `${progress}%`;
        if (header) header.classList.toggle('is-scrolled', scrollTop > 16);
        ticking = false;
    }

    window.addEventListener(
        'scroll',
        () => {
            if (!ticking) {
                window.requestAnimationFrame(updateScrollUI);
                ticking = true;
            }
        },
        { passive: true }
    );
    updateScrollUI();

    /* ----------------------------------------------------------------------
       Active Navigation Scroll-Spy
    ---------------------------------------------------------------------- */
    const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link[data-nav]'));
    const sections = navLinks
        .map((link) => document.getElementById(link.dataset.nav))
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length > 0) {
        const navObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.id;
                        navLinks.forEach((link) => {
                            link.classList.toggle('is-active', link.dataset.nav === id);
                        });
                    }
                });
            },
            { rootMargin: '-38% 0px -52% 0px', threshold: 0.01 }
        );

        sections.forEach((sec) => navObserver.observe(sec));
    }

    /* ----------------------------------------------------------------------
       Scroll Reveal Animations
    ---------------------------------------------------------------------- */
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    if (!prefersReducedMotion && 'IntersectionObserver' in window && revealEls.length > 0) {
        html.classList.add('js-ready');
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        );

        revealEls.forEach((el) => revealObserver.observe(el));

        setTimeout(() => {
            revealEls.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight) el.classList.add('is-visible');
            });
        }, 250);
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    /* ----------------------------------------------------------------------
       Mobile Drawer
    ---------------------------------------------------------------------- */
    function setMobileDrawer(open, silent) {
        if (!mobileDrawer || !mobileMenuBtn) return;
        const wasOpen = !mobileDrawer.hidden;
        if (wasOpen === open) return;
        mobileDrawer.hidden = !open;
        mobileMenuBtn.setAttribute('aria-expanded', String(open));
        mobileMenuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
        if (!silent) {
            if (open) sfx()?.modalOpen();
            else sfx()?.modalClose();
        }
    }

    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            setMobileDrawer(mobileDrawer.hidden);
        });

        mobileDrawer.querySelectorAll('a, button').forEach((item) => {
            item.addEventListener('click', () => setMobileDrawer(false, true));
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768 && !mobileDrawer.hidden) {
                setMobileDrawer(false, true);
            }
        });
    }

    /* ----------------------------------------------------------------------
       Services Inquiry Pre-Fill
    ---------------------------------------------------------------------- */
    document.querySelectorAll('[data-service-inquiry]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const preset = btn.dataset.serviceInquiry || 'Project Inquiry';
            sfx()?.tab();
            const contactSec = document.getElementById('contact');
            if (contactSec) {
                contactSec.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            }
            if (subjectInput) {
                subjectInput.value = preset;
                setFieldError('subject', '');
            }
            setTimeout(() => {
                if (messageInput) messageInput.focus();
            }, 350);
            showToast(`Pre-filled: ${preset}`);
        });
    });

    /* ----------------------------------------------------------------------
       Project Category Filtering
    ---------------------------------------------------------------------- */
    const filterTabs = Array.from(document.querySelectorAll('.filter-tab[data-filter]'));
    const projectCards = Array.from(document.querySelectorAll('.project-card[data-category]'));

    filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const filter = tab.dataset.filter;
            sfx()?.tab();
            filterTabs.forEach((btn) => {
                const active = btn === tab;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-selected', String(active));
            });

            projectCards.forEach((card) => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('is-hidden', !match);
                if (match) card.classList.add('is-visible');
            });
        });
    });

    /* ----------------------------------------------------------------------
       Live GitHub Activity & Repositories Feed (Cached + Fallback)
    ---------------------------------------------------------------------- */
    function formatRelativeDate(isoStr) {
        if (!isoStr) return 'Recently updated';
        const diffDays = Math.max(0, Math.floor((Date.now() - new Date(isoStr).getTime()) / 86400000));
        if (diffDays === 0) return 'Updated today';
        if (diffDays === 1) return 'Updated yesterday';
        if (diffDays < 30) return `Updated ${diffDays}d ago`;
        const months = Math.floor(diffDays / 30);
        if (months < 12) return `Updated ${months}mo ago`;
        return `Updated ${Math.floor(months / 12)}y ago`;
    }

    function renderGitHubRepos(repos, isLive, totalCount) {
        if (!githubReposGrid) return;
        githubReposGrid.replaceChildren();

        repos.slice(0, 4).forEach((repo) => {
            const card = document.createElement('a');
            card.className = 'repo-card';
            card.href = repo.html_url;
            card.target = '_blank';
            card.rel = 'noopener noreferrer';

            const top = document.createElement('div');
            top.className = 'repo-top';
            const name = document.createElement('span');
            name.className = 'repo-name';
            name.textContent = repo.name;
            const arrow = document.createElement('span');
            arrow.className = 'repo-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '↗';
            top.appendChild(name);
            top.appendChild(arrow);

            const desc = document.createElement('p');
            desc.className = 'repo-desc';
            desc.textContent = repo.description || 'Software engineering repository by Drago Samuel Jared.';

            const meta = document.createElement('div');
            meta.className = 'repo-meta';

            if (repo.language) {
                const langWrap = document.createElement('span');
                langWrap.className = 'repo-lang';
                const dot = document.createElement('span');
                dot.className = 'lang-dot';
                if (LANG_COLORS[repo.language]) dot.style.backgroundColor = LANG_COLORS[repo.language];
                const langText = document.createElement('span');
                langText.textContent = repo.language;
                langWrap.appendChild(dot);
                langWrap.appendChild(langText);
                meta.appendChild(langWrap);
            }

            const stars = document.createElement('span');
            stars.textContent = `★ ${repo.stargazers_count || 0}`;
            meta.appendChild(stars);

            const updated = document.createElement('span');
            updated.textContent = formatRelativeDate(repo.pushed_at || repo.updated_at);
            meta.appendChild(updated);

            card.appendChild(top);
            card.appendChild(desc);
            card.appendChild(meta);
            githubReposGrid.appendChild(card);
        });

        if (githubSyncBadge) {
            githubSyncBadge.textContent = isLive ? 'Live GitHub Sync' : 'Curated Snapshot';
        }
        if (githubRepoCount) {
            githubRepoCount.textContent = `${totalCount || repos.length} Public Repos`;
        }
    }

    async function loadGitHubActivity() {
        if (!githubReposGrid) return;

        // Render fallback immediately for zero perceived latency
        renderGitHubRepos(FALLBACK_REPOS, false, FALLBACK_REPOS.length);

        try {
            const cachedRaw = localStorage.getItem(CONFIG.githubCacheKey);
            if (cachedRaw) {
                const cached = JSON.parse(cachedRaw);
                if (cached && Date.now() - cached.ts < CONFIG.githubCacheTtlMs && Array.isArray(cached.repos) && cached.repos.length) {
                    renderGitHubRepos(cached.repos, true, cached.totalCount);
                    return;
                }
            }
        } catch (e) {}

        try {
            const results = await Promise.allSettled(
                CONFIG.githubUsers.map((user) =>
                    fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=8`, {
                        headers: { Accept: 'application/vnd.github+json' }
                    }).then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
                )
            );

            const merged = [];
            const seen = new Set();
            results.forEach((res) => {
                if (res.status === 'fulfilled' && Array.isArray(res.value)) {
                    res.value.forEach((repo) => {
                        if (!repo || repo.fork || seen.has(repo.name.toLowerCase())) return;
                        seen.add(repo.name.toLowerCase());
                        merged.push({
                            name: repo.name,
                            description: repo.description,
                            language: repo.language,
                            stargazers_count: repo.stargazers_count || 0,
                            forks_count: repo.forks_count || 0,
                            html_url: repo.html_url,
                            pushed_at: repo.pushed_at || repo.updated_at
                        });
                    });
                }
            });

            if (merged.length > 0) {
                merged.sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
                renderGitHubRepos(merged, true, merged.length);
                try {
                    localStorage.setItem(
                        CONFIG.githubCacheKey,
                        JSON.stringify({ ts: Date.now(), repos: merged.slice(0, 6), totalCount: merged.length })
                    );
                } catch (e) {}
            }
        } catch (e) {
            // Keep curated offline snapshot cleanly
        }
    }

    loadGitHubActivity();

    /* ----------------------------------------------------------------------
       Interactive Engineer Terminal (CLI)
    ---------------------------------------------------------------------- */
    const cliHistory = [];
    let cliHistoryIdx = -1;
    const ARTICLES = {
        'express-hardening': {
            meta: 'BACKEND SECURITY · 3 MIN READ',
            title: 'Hardening an Express Portfolio API for Production',
            blocks: [
                {
                    type: 'p',
                    text: 'When serving a portfolio directly from Node.js and Express, using express.static(__dirname) is one of the most common accidental security mistakes. It silently makes server.js, package.json, models/, and routes/ downloadable over HTTP.'
                },
                { type: 'h4', text: '1. Explicit Public File Allowlists' },
                {
                    type: 'p',
                    text: 'Instead of exposing the repository root, this server maps only explicit public web assets (index.html, styles.css, app.js, sfx.js, manifest.webmanifest, sw.js) and serves /img with dotfiles denied.'
                },
                {
                    type: 'code',
                    text: "const PUBLIC_FILES = new Map([\n  ['/', 'index.html'],\n  ['/styles.css', 'styles.css'],\n  ['/app.js', 'app.js']\n]);"
                },
                { type: 'h4', text: '2. Strict CSP, Input Escaping & Zero-Dependency Auth' },
                {
                    type: 'p',
                    text: 'Helmet enforces script-src \'self\' with zero inline scripts or styles. Contact form fields are length-validated and HTML-escaped before Nodemailer rendering to prevent HTML injection, and /admin authenticates with constant-time SHA-256 comparison and HMAC-SHA256 HttpOnly cookies.'
                }
            ]
        },
        'gx-web-audio': {
            meta: 'AUDIO ENGINEERING · 3 MIN READ',
            title: 'Synthesizing Opera GX UI Audio with Web Audio API',
            blocks: [
                {
                    type: 'p',
                    text: 'Shipping MP3 or WAV files for button clicks and keystrokes adds network overhead, decode latency, and repetitive robotic playback. With the browser-native Web Audio API, every UI sound can be synthesized in real time in under 6 KB of JavaScript.'
                },
                { type: 'h4', text: 'Why Mechanical Switches Sound Physical' },
                {
                    type: 'p',
                    text: 'A plain oscillator sounds like a generic beep. Real tactile switches combine two acoustic layers: a 10–18ms bandpass-filtered white noise burst (the switch actuation click) plus a short pitch-dropping triangle wave (the keycap bottom-out thock).'
                },
                {
                    type: 'code',
                    text: 'const jitter = 0.94 + Math.random() * 0.12;\nplayNoiseBurst(t, 0.013, 3050 * jitter, 2.3, 0.17);\nplayTone({ type: "triangle", freqStart: 325 * jitter, freqEnd: 120, duration: 0.034 });'
                },
                { type: 'h4', text: 'Mixing & Browser Autoplay Respect' },
                {
                    type: 'p',
                    text: 'Routing all voices through a DynamicsCompressorNode prevents clipping during fast typing, while deferring AudioContext initialization until the first pointerdown or keydown guarantees zero browser autoplay console warnings.'
                }
            ]
        },
        'asset-performance': {
            meta: 'WEB PERFORMANCE · 2 MIN READ',
            title: 'Cutting Portfolio Media Weight by Over 95%',
            blocks: [
                {
                    type: 'p',
                    text: 'Raw camera photos and unresized PNGs silently tank Largest Contentful Paint (LCP) on mobile networks. Before optimization, this portfolio shipped a 2.0 MB PNG renamed as .jpg for the hero portrait and an 8.3 MB camera photo as the browser favicon.'
                },
                { type: 'h4', text: 'Right-Sizing & Modern Codecs' },
                {
                    type: 'p',
                    text: 'Resizing and transcoding via FFmpeg brought the hero portrait down to 95 KB (WebP with a 116 KB JPEG fallback inside <picture>), the navbar avatar to 3 KB, and the favicon to an 8 KB 64×64 PNG—a 95%+ reduction in transfer size.'
                },
                {
                    type: 'code',
                    text: '<picture>\n  <source srcset="img/portrait-hero.webp" type="image/webp">\n  <img src="img/portrait-hero.jpg" width="900" height="900" fetchpriority="high">\n</picture>'
                },
                { type: 'h4', text: 'Offline Resilience with a Service Worker' },
                {
                    type: 'p',
                    text: 'Pairing lightweight assets with a network-first HTML / stale-while-revalidate asset Service Worker (sw.js) ensures instant repeat loads while keeping API and admin endpoints uncached.'
                }
            ]
        }
    };

    const CLI_COMMANDS = [
        'help',
        'whoami',
        'skills',
        'projects',
        'services',
        'notes',
        'github',
        'contact',
        'time',
        'theme',
        'accent',
        'sfx',
        'overdrive',
        'clear'
    ];

    function appendCliLog(cmdText, replyText, isAccent) {
        if (!cliOutput) return;
        const entry = document.createElement('div');
        entry.className = 'cli-entry';
        const prompt = document.createElement('span');
        prompt.className = 'cli-prompt';
        prompt.textContent = 'drago@sammiepro:~$';
        const cmd = document.createElement('span');
        cmd.className = 'cli-cmd';
        cmd.textContent = cmdText;
        entry.appendChild(prompt);
        entry.appendChild(cmd);
        cliOutput.appendChild(entry);

        if (replyText) {
            const reply = document.createElement('div');
            reply.className = isAccent ? 'cli-reply cli-reply-accent' : 'cli-reply';
            reply.textContent = replyText;
            cliOutput.appendChild(reply);
        }

        cliOutput.scrollTop = cliOutput.scrollHeight;
    }

    function executeCliCommand(raw) {
        const cleaned = raw.trim();
        if (!cleaned) return;
        cliHistory.unshift(cleaned);
        cliHistoryIdx = -1;

        const parts = cleaned.split(/\s+/);
        const cmd = parts[0].toLowerCase();
        const arg = (parts[1] || '').toLowerCase();

        switch (cmd) {
            case 'help':
                appendCliLog(
                    cleaned,
                    'Commands: whoami | skills | projects | services | notes | github | time | contact | theme [dark|light] | accent [sky|crimson|emerald|gold] | sfx [on|off|gx|mechanical|minimal] | overdrive | clear',
                    true
                );
                break;
            case 'whoami':
                appendCliLog(
                    cleaned,
                    'Drago Samuel Jared (Sammiepro) — Full-Stack Software Engineer & B.Sc. Software Engineering candidate at Bugema University, Uganda.'
                );
                break;
            case 'skills':
                appendCliLog(
                    cleaned,
                    'Frontend: HTML5, CSS3, JS (ES6+), Bootstrap, WCAG\nBackend: Node.js, Express, PHP, REST APIs, Helmet\nData: Python, Pandas, Flask\nDatabases: MongoDB, Mongoose, MySQL'
                );
                break;
            case 'projects':
                appendCliLog(
                    cleaned,
                    '1. LG SDA Choir Web Platform (Live)\n2. Full-Stack Portfolio & Contact API (Express + MongoDB)\n3. Python Data Analysis Suite (Pandas + Flask)\n4. Responsive Web Lab & Archive (Live)'
                );
                break;
            case 'services':
                appendCliLog(
                    cleaned,
                    'Available for: Full-Stack Web Apps · Organizational Websites · Python Automation & Data Tooling. Run "contact" to get in touch.'
                );
                break;
            case 'notes':
                appendCliLog(
                    cleaned,
                    'Engineering Notes: 1) Express API Hardening · 2) Opera GX Web Audio Synthesis · 3) 95% Media Optimization — scrolling to #notes...',
                    true
                );
                document.getElementById('notes')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                break;
            case 'overdrive': {
                const active = toggleOverdrive();
                appendCliLog(
                    cleaned,
                    active ? 'GX OVERDRIVE ENGAGED — Crimson boost & synth audio active!' : 'GX Overdrive disengaged. Restored previous palette.',
                    true
                );
                break;
            }
            case 'github':
                appendCliLog(cleaned, 'GitHub: https://github.com/dragosamuel · Repo: github.com/Drago-cod/Drago-Samuel-Portfolio');
                break;
            case 'time': {
                const info = getKampalaStatus();
                appendCliLog(
                    cleaned,
                    `Kampala, Uganda: ${info.timeStr} EAT (${info.isOnline ? 'Active working hours' : 'Off-hours — replies within 24h'})`,
                    true
                );
                break;
            }
            case 'contact':
                appendCliLog(cleaned, `Email: ${CONFIG.email} | Phone/WhatsApp: +256 761 365 727 — scrolling to #contact...`, true);
                document.getElementById('contact')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                break;
            case 'theme': {
                const next = arg === 'light' || arg === 'dark' ? arg : html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                applyTheme(next);
                sfx()?.theme(next);
                appendCliLog(cleaned, `Theme set to "${next}".`, true);
                break;
            }
            case 'accent': {
                const keys = Object.keys(ACCENTS);
                const cur = html.getAttribute('data-accent') || 'sky';
                const next = ACCENTS[arg] ? arg : keys[(keys.indexOf(cur) + 1) % keys.length];
                applyAccent(next, true);
                appendCliLog(cleaned, `Accent palette switched to "${ACCENTS[next]}" (${next}).`, true);
                break;
            }
            case 'sfx': {
                const engine = sfx();
                if (!engine) {
                    appendCliLog(cleaned, 'Audio engine unavailable.');
                    break;
                }
                if (arg === 'on') engine.setEnabled(true, false);
                else if (arg === 'off') engine.setEnabled(false, false);
                else if (['gx', 'mechanical', 'minimal'].includes(arg)) engine.setProfile(arg);
                else engine.toggle();
                appendCliLog(
                    cleaned,
                    `GX Audio: ${engine.isEnabled() ? 'ON' : 'MUTED'} (profile: ${engine.getProfile()}, volume: ${Math.round(engine.getVolume() * 100)}%)`,
                    true
                );
                break;
            }
            case 'clear':
                if (cliOutput) cliOutput.replaceChildren();
                sfx()?.click();
                break;
            default:
                sfx()?.error();
                appendCliLog(cleaned, `Command not found: "${cmd}". Type "help" for available commands.`);
        }
    }

    if (cliForm && cliInput) {
        cliForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = cliInput.value;
            cliInput.value = '';
            executeCliCommand(val);
        });

        cliInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp' && cliHistory.length > 0) {
                e.preventDefault();
                cliHistoryIdx = Math.min(cliHistory.length - 1, cliHistoryIdx + 1);
                cliInput.value = cliHistory[cliHistoryIdx];
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (cliHistoryIdx <= 0) {
                    cliHistoryIdx = -1;
                    cliInput.value = '';
                } else {
                    cliHistoryIdx -= 1;
                    cliInput.value = cliHistory[cliHistoryIdx];
                }
            } else if (e.key === 'Tab') {
                const current = cliInput.value.trim().toLowerCase();
                const match = CLI_COMMANDS.find((c) => c.startsWith(current));
                if (match) {
                    e.preventDefault();
                    cliInput.value = match;
                }
            }
        });
    }

    document.querySelectorAll('[data-cli-cmd]').forEach((chip) => {
        chip.addEventListener('click', () => {
            sfx()?.tab();
            executeCliCommand(chip.dataset.cliCmd);
            if (cliInput) cliInput.focus();
        });
    });

    /* ----------------------------------------------------------------------
       Accessible Modal Helpers (Case Study & Command Palette)
    ---------------------------------------------------------------------- */
    function openModal(modal, focusSelector) {
        if (!modal) return;
        setGxPopover(false, true);
        if (projectModal && modal !== projectModal) projectModal.hidden = true;
        if (articleModal && modal !== articleModal) articleModal.hidden = true;
        if (commandModal && modal !== commandModal) commandModal.hidden = true;

        lastFocusedEl = document.activeElement;
        modal.hidden = false;
        document.body.classList.add('modal-open');
        sfx()?.modalOpen();
        const targetFocus = modal.querySelector(focusSelector || '[data-close-modal]');
        if (targetFocus) targetFocus.focus();
    }

    function closeAllModals(silent) {
        let closedAny = false;
        [projectModal, articleModal, commandModal].forEach((modal) => {
            if (modal && !modal.hidden) {
                modal.hidden = true;
                closedAny = true;
            }
        });
        document.body.classList.remove('modal-open');
        if (closedAny && !silent) sfx()?.modalClose();
        if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
            lastFocusedEl.focus();
            lastFocusedEl = null;
        }
    }

    function openArticle(articleId) {
        const note = ARTICLES[articleId];
        if (!note || !articleModal) return;

        if (articleModalMeta) articleModalMeta.textContent = note.meta;
        if (articleModalTitle) articleModalTitle.textContent = note.title;
        if (articleModalBody) {
            articleModalBody.replaceChildren();
            note.blocks.forEach((blk) => {
                if (blk.type === 'h4') {
                    const h4 = document.createElement('h4');
                    h4.textContent = blk.text;
                    articleModalBody.appendChild(h4);
                } else if (blk.type === 'code') {
                    const pre = document.createElement('pre');
                    pre.className = 'article-code';
                    const code = document.createElement('code');
                    code.textContent = blk.text;
                    pre.appendChild(code);
                    articleModalBody.appendChild(pre);
                } else {
                    const p = document.createElement('p');
                    p.textContent = blk.text;
                    articleModalBody.appendChild(p);
                }
            });
        }

        openModal(articleModal);
    }

    /* ----------------------------------------------------------------------
       GX Overdrive Easter Egg (Konami Code / CLI / Command Palette)
    ---------------------------------------------------------------------- */
    let overdriveActive = false;
    let preOverdriveState = null;

    function setOverdrive(active) {
        if (active === overdriveActive) return overdriveActive;
        overdriveActive = active;

        if (active) {
            preOverdriveState = {
                theme: html.getAttribute('data-theme') || 'dark',
                accent: html.getAttribute('data-accent') || 'sky'
            };
            html.setAttribute('data-overdrive', 'on');
            applyTheme('dark');
            applyAccent('crimson', false);
            const engine = sfx();
            if (engine) {
                if (!engine.isEnabled()) engine.setEnabled(true, true);
                engine.setProfile('gx');
                engine.overdrive();
            }
            if (overdriveBanner) overdriveBanner.hidden = false;
            showToast('GX OVERDRIVE ENGAGED');
        } else {
            html.removeAttribute('data-overdrive');
            if (preOverdriveState) {
                applyTheme(preOverdriveState.theme);
                applyAccent(preOverdriveState.accent, false);
                preOverdriveState = null;
            }
            if (overdriveBanner) overdriveBanner.hidden = true;
            sfx()?.modalClose();
            showToast('GX Overdrive deactivated');
        }
        return overdriveActive;
    }

    function toggleOverdrive() {
        return setOverdrive(!overdriveActive);
    }

    if (exitOverdriveBtn) {
        exitOverdriveBtn.addEventListener('click', () => setOverdrive(false));
    }

    const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
    let konamiIdx = 0;

    document.addEventListener('keydown', (e) => {
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        const key = (e.key || '').toLowerCase();
        if (key === KONAMI[konamiIdx]) {
            konamiIdx += 1;
            if (konamiIdx === KONAMI.length) {
                konamiIdx = 0;
                toggleOverdrive();
            }
        } else {
            konamiIdx = key === KONAMI[0] ? 1 : 0;
        }
    });

    function buildCaseSection(headingText, bodyText) {
        const sec = document.createElement('div');
        sec.className = 'case-section';
        const h4 = document.createElement('h4');
        h4.textContent = headingText;
        const p = document.createElement('p');
        p.textContent = bodyText;
        sec.appendChild(h4);
        sec.appendChild(p);
        return sec;
    }

    function openProjectCaseStudy(projectId) {
        const data = PROJECTS[projectId];
        if (!data || !projectModal) return;

        projectModalCategory.textContent = data.category;
        projectModalTitle.textContent = data.title;
        projectModalBody.replaceChildren();
        projectModalFoot.replaceChildren();

        projectModalBody.appendChild(buildCaseSection('Overview', data.overview));
        projectModalBody.appendChild(buildCaseSection('Problem & Context', data.challenge));
        projectModalBody.appendChild(buildCaseSection('Architecture & Solution', data.solution));

        const highlightsSec = document.createElement('div');
        highlightsSec.className = 'case-section';
        const hTitle = document.createElement('h4');
        hTitle.textContent = 'Key Engineering Highlights';
        const ul = document.createElement('ul');
        ul.className = 'case-highlights';
        data.highlights.forEach((item) => {
            const li = document.createElement('li');
            li.textContent = item;
            ul.appendChild(li);
        });
        highlightsSec.appendChild(hTitle);
        highlightsSec.appendChild(ul);
        projectModalBody.appendChild(highlightsSec);

        const stackSec = document.createElement('div');
        stackSec.className = 'case-section';
        const sTitle = document.createElement('h4');
        sTitle.textContent = 'Technology Stack';
        const tagWrap = document.createElement('div');
        tagWrap.className = 'tag-list';
        data.stack.forEach((tech) => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = tech;
            tagWrap.appendChild(span);
        });
        stackSec.appendChild(sTitle);
        stackSec.appendChild(tagWrap);
        projectModalBody.appendChild(stackSec);

        data.links.forEach((lnk) => {
            const a = document.createElement('a');
            a.href = lnk.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = lnk.primary ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm';
            a.textContent = lnk.label;
            projectModalFoot.appendChild(a);
        });

        openModal(projectModal);
    }

    document.querySelectorAll('[data-open-project]').forEach((btn) => {
        btn.addEventListener('click', () => openProjectCaseStudy(btn.dataset.openProject));
    });

    document.querySelectorAll('[data-open-article]').forEach((btn) => {
        btn.addEventListener('click', () => openArticle(btn.dataset.openArticle));
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', () => closeAllModals(false));
    });

    [projectModal, articleModal, commandModal].forEach((modal) => {
        if (!modal) return;
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeAllModals(false);
        });
    });

    /* ----------------------------------------------------------------------
       Command Palette (Ctrl+K / Cmd+K)
    ---------------------------------------------------------------------- */
    function jumpToSection(id) {
        closeAllModals(true);
        sfx()?.tab();
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }

    async function copyEmailToClipboard(email) {
        const addr = email || CONFIG.email;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(addr);
            } else {
                const tmp = document.createElement('textarea');
                tmp.value = addr;
                tmp.setAttribute('readonly', '');
                tmp.style.position = 'fixed';
                tmp.style.opacity = '0';
                document.body.appendChild(tmp);
                tmp.select();
                document.execCommand('copy');
                document.body.removeChild(tmp);
            }
            sfx()?.success();
            showToast(`Copied ${addr}`);
        } catch (err) {
            showToast(`Email: ${addr}`);
        }
    }

    const COMMANDS = [
        { group: 'Navigate', title: 'About Me', meta: '#about', run: () => jumpToSection('about') },
        { group: 'Navigate', title: 'Skills & Technical Stack', meta: '#skills', run: () => jumpToSection('skills') },
        { group: 'Navigate', title: 'Services — Work With Me', meta: '#services', run: () => jumpToSection('services') },
        { group: 'Navigate', title: 'Featured Projects & GitHub', meta: '#projects', run: () => jumpToSection('projects') },
        { group: 'Navigate', title: 'Journey & Interactive Terminal', meta: '#journey', run: () => { jumpToSection('journey'); setTimeout(() => cliInput?.focus(), 350); } },
        { group: 'Navigate', title: 'Contact Form', meta: '#contact', run: () => jumpToSection('contact') },
        { group: 'Navigate', title: 'Admin Inbox & Analytics', meta: 'admin.html', run: () => { closeAllModals(true); window.location.href = 'admin.html'; } },
        { group: 'Case Studies', title: 'Case Study: LG SDA Choir Platform', meta: 'Web Platform', run: () => openProjectCaseStudy('lg-choir') },
        { group: 'Case Studies', title: 'Case Study: Full-Stack Portfolio API', meta: 'Full-Stack', run: () => openProjectCaseStudy('portfolio-api') },
        { group: 'Case Studies', title: 'Case Study: Python Data Analysis Suite', meta: 'Python & Data', run: () => openProjectCaseStudy('python-analytics') },
        { group: 'Case Studies', title: 'Case Study: Responsive Web Archive', meta: 'Responsive UI', run: () => openProjectCaseStudy('web-archive') },
        { group: 'Engineering Notes', title: 'Note: Hardening an Express Portfolio API', meta: '3 min read', run: () => openArticle('express-hardening') },
        { group: 'Engineering Notes', title: 'Note: Synthesizing Opera GX Web Audio', meta: '3 min read', run: () => openArticle('gx-web-audio') },
        { group: 'Engineering Notes', title: 'Note: Cutting Media Weight by 95%', meta: '2 min read', run: () => openArticle('asset-performance') },
        {
            group: 'Appearance & GX Audio',
            title: 'Toggle Dark / Light Theme',
            meta: 'Theme',
            run: () => {
                closeAllModals(true);
                const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                applyTheme(next);
                sfx()?.theme(next);
                showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} theme`);
            }
        },
        { group: 'Appearance & GX Audio', title: 'Accent: Electric Sky', meta: 'Sky', run: () => { closeAllModals(true); applyAccent('sky', true); } },
        { group: 'Appearance & GX Audio', title: 'Accent: GX Crimson', meta: 'Opera GX Red', run: () => { closeAllModals(true); applyAccent('crimson', true); } },
        { group: 'Appearance & GX Audio', title: 'Accent: Cyber Emerald', meta: 'Emerald', run: () => { closeAllModals(true); applyAccent('emerald', true); } },
        { group: 'Appearance & GX Audio', title: 'Accent: Warm Gold', meta: 'Gold', run: () => { closeAllModals(true); applyAccent('gold', true); } },
        {
            group: 'Appearance & GX Audio',
            title: 'Toggle GX Sound Effects',
            meta: 'Audio On/Off',
            run: () => {
                closeAllModals(true);
                const on = sfx()?.toggle();
                showToast(on ? 'GX Sound Effects: On' : 'GX Sound Effects: Muted');
            }
        },
        {
            group: 'Appearance & GX Audio',
            title: 'Toggle GX Overdrive Mode',
            meta: 'Easter Egg',
            run: () => {
                closeAllModals(true);
                toggleOverdrive();
            }
        },
        { group: 'Actions', title: 'Copy Email Address', meta: CONFIG.email, run: () => { closeAllModals(true); copyEmailToClipboard(CONFIG.email); } },
        { group: 'Actions', title: 'Open GitHub Profile', meta: 'github.com/dragosamuel', run: () => { closeAllModals(true); sfx()?.click(); window.open('https://github.com/dragosamuel', '_blank', 'noopener,noreferrer'); } },
        { group: 'Actions', title: 'Open LinkedIn Profile', meta: 'LinkedIn', run: () => { closeAllModals(true); sfx()?.click(); window.open('https://www.linkedin.com/in/drago-samuel-4150a8237/', '_blank', 'noopener,noreferrer'); } }
    ];

    let filteredCommands = COMMANDS.slice();
    let selectedCmdIdx = 0;

    function renderCommands(query) {
        if (!cmdList) return;
        const q = (query || '').trim().toLowerCase();
        filteredCommands = q
            ? COMMANDS.filter(
                  (c) =>
                      c.title.toLowerCase().includes(q) ||
                      c.group.toLowerCase().includes(q) ||
                      c.meta.toLowerCase().includes(q)
              )
            : COMMANDS.slice();

        selectedCmdIdx = 0;
        cmdList.replaceChildren();

        if (filteredCommands.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'cmd-empty';
            empty.textContent = `No commands matching "${query}".`;
            cmdList.appendChild(empty);
            return;
        }

        let currentGroup = '';
        filteredCommands.forEach((item, index) => {
            if (item.group !== currentGroup) {
                currentGroup = item.group;
                const label = document.createElement('div');
                label.className = 'cmd-group-label';
                label.textContent = currentGroup;
                cmdList.appendChild(label);
            }

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = index === selectedCmdIdx ? 'cmd-item is-selected' : 'cmd-item';
            btn.setAttribute('role', 'option');
            btn.setAttribute('aria-selected', String(index === selectedCmdIdx));
            btn.dataset.cmdIndex = String(index);

            const title = document.createElement('span');
            title.className = 'cmd-item-title';
            title.textContent = item.title;

            const meta = document.createElement('span');
            meta.className = 'cmd-item-meta';
            meta.textContent = item.meta;

            btn.appendChild(title);
            btn.appendChild(meta);
            btn.addEventListener('click', () => item.run());
            btn.addEventListener('mouseenter', () => {
                selectedCmdIdx = index;
                updateCommandSelection();
            });
            cmdList.appendChild(btn);
        });
    }

    function updateCommandSelection() {
        if (!cmdList) return;
        const buttons = cmdList.querySelectorAll('.cmd-item');
        buttons.forEach((btn, idx) => {
            const active = idx === selectedCmdIdx;
            btn.classList.toggle('is-selected', active);
            btn.setAttribute('aria-selected', String(active));
            if (active) btn.scrollIntoView({ block: 'nearest' });
        });
    }

    function openCommandPalette() {
        if (!commandModal) return;
        if (cmdInput) cmdInput.value = '';
        renderCommands('');
        openModal(commandModal, '#cmdInput');
    }

    if (cmdTrigger) {
        cmdTrigger.addEventListener('click', openCommandPalette);
    }

    if (cmdInput) {
        cmdInput.addEventListener('input', () => renderCommands(cmdInput.value));
        cmdInput.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' && filteredCommands.length > 0) {
                e.preventDefault();
                selectedCmdIdx = (selectedCmdIdx + 1) % filteredCommands.length;
                updateCommandSelection();
                sfx()?.hover();
            } else if (e.key === 'ArrowUp' && filteredCommands.length > 0) {
                e.preventDefault();
                selectedCmdIdx = (selectedCmdIdx - 1 + filteredCommands.length) % filteredCommands.length;
                updateCommandSelection();
                sfx()?.hover();
            } else if (e.key === 'Enter' && filteredCommands[selectedCmdIdx]) {
                e.preventDefault();
                filteredCommands[selectedCmdIdx].run();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (commandModal && !commandModal.hidden) {
                closeAllModals(false);
            } else {
                openCommandPalette();
            }
            return;
        }
        if (e.key === 'Escape') {
            closeAllModals(false);
            setMobileDrawer(false);
            setGxPopover(false);
        }
    });

    /* ----------------------------------------------------------------------
       Copy Email Buttons
    ---------------------------------------------------------------------- */
    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
        btn.addEventListener('click', () => copyEmailToClipboard(btn.dataset.copyEmail));
    });

    /* ----------------------------------------------------------------------
       Contact Form Validation & Resilient Delivery
    ---------------------------------------------------------------------- */
    if (messageInput && charCount) {
        const updateCount = () => {
            charCount.textContent = `${messageInput.value.length} / 2000`;
        };
        messageInput.addEventListener('input', updateCount);
        updateCount();
    }

    function setFieldError(fieldId, errorText) {
        const input = document.getElementById(fieldId);
        const errEl = document.getElementById(`${fieldId}Error`);
        if (input) input.classList.toggle('is-invalid', Boolean(errorText));
        if (errEl) errEl.textContent = errorText || '';
    }

    function showFormStatus(type, text) {
        if (!formStatus) return;
        formStatus.hidden = false;
        formStatus.className = `form-status ${type === 'success' ? 'is-success' : 'is-error'}`;
        formStatus.textContent = text;
    }

    function validateContactPayload(payload) {
        let valid = true;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (payload.name.length < 2) {
            setFieldError('name', 'Please enter your name (at least 2 characters).');
            valid = false;
        } else {
            setFieldError('name', '');
        }

        if (!emailRegex.test(payload.email)) {
            setFieldError('email', 'Please enter a valid email address.');
            valid = false;
        } else {
            setFieldError('email', '');
        }

        if (payload.subject.length < 3) {
            setFieldError('subject', 'Please include a brief subject.');
            valid = false;
        } else {
            setFieldError('subject', '');
        }

        if (payload.message.length < 10) {
            setFieldError('message', 'Please write at least 10 characters so I have context.');
            valid = false;
        } else {
            setFieldError('message', '');
        }

        return valid;
    }

    async function sendContactRequest(payload) {
        if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
            try {
                const apiRes = await fetch(CONFIG.apiContactEndpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                if (apiRes.ok) return { ok: true };

                if (apiRes.status >= 400 && apiRes.status < 500 && apiRes.status !== 404 && apiRes.status !== 405) {
                    const errBody = await apiRes.json().catch(() => ({}));
                    return { ok: false, message: errBody.message || 'Please check your input and try again.' };
                }
            } catch (e) {}
        }

        const fallbackRes = await fetch(CONFIG.formSubmitEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!fallbackRes.ok) throw new Error(`HTTP ${fallbackRes.status}`);
        return { ok: true };
    }

    if (contactForm) {
        ['name', 'email', 'subject', 'message'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('input', () => setFieldError(id, ''));
        });

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const trap = document.getElementById('website');
            if (trap && trap.value.trim() !== '') {
                contactForm.reset();
                showFormStatus('success', 'Thank you! Your message has been received.');
                return;
            }

            const payload = {
                name: (document.getElementById('name')?.value || '').trim(),
                email: (document.getElementById('email')?.value || '').trim(),
                subject: (document.getElementById('subject')?.value || '').trim(),
                message: (document.getElementById('message')?.value || '').trim()
            };

            if (!validateContactPayload(payload)) {
                sfx()?.error();
                showFormStatus('error', 'Please fix the highlighted fields before sending.');
                return;
            }

            sfx()?.click();
            const btnLabel = submitBtn?.querySelector('.btn-label');
            if (submitBtn) submitBtn.disabled = true;
            if (btnLabel) btnLabel.textContent = 'Sending...';
            if (formStatus) formStatus.hidden = true;

            try {
                const result = await sendContactRequest(payload);
                if (result.ok) {
                    contactForm.reset();
                    if (charCount) charCount.textContent = '0 / 2000';
                    sfx()?.success();
                    showFormStatus('success', "Message sent successfully! I'll get back to you within 24 hours.");
                    showToast('Message delivered');
                } else {
                    sfx()?.error();
                    showFormStatus('error', result.message);
                }
            } catch (err) {
                sfx()?.error();
                showFormStatus('error', `Unable to send right now. Please email me directly at ${CONFIG.email}.`);
            } finally {
                if (submitBtn) submitBtn.disabled = false;
                if (btnLabel) btnLabel.textContent = 'Send Message';
            }
        });
    }

    /* ----------------------------------------------------------------------
       Optional Non-Blocking Visitor Telemetry & Live Counter
    ---------------------------------------------------------------------- */
    (function handleVisitors() {
        if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;

        try {
            if (!sessionStorage.getItem('portfolio-visit-recorded')) {
                fetch(CONFIG.apiVisitorEndpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ page: window.location.pathname || '/' })
                })
                    .then((res) => {
                        if (res.ok) sessionStorage.setItem('portfolio-visit-recorded', '1');
                    })
                    .catch(() => {});
            }
        } catch (e) {}

        if (footerVisits) {
            fetch(CONFIG.apiVisitorStatsEndpoint, { headers: { Accept: 'application/json' } })
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    if (data && data.success && typeof data.totalVisits === 'number' && data.totalVisits > 0) {
                        footerVisits.textContent = `${data.totalVisits.toLocaleString()} visits`;
                        footerVisits.hidden = false;
                    }
                })
                .catch(() => {});
        }
    })();

    /* ----------------------------------------------------------------------
       PWA Offline Service Worker Registration
    ---------------------------------------------------------------------- */
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js').catch(() => {});
        });
    }

    /* ----------------------------------------------------------------------
       Footer Year
    ---------------------------------------------------------------------- */
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
