(function () {
    'use strict';

    const CONFIG = {
        email: 'dragosamuel9@gmail.com',
        formSubmitEndpoint: 'https://formsubmit.co/ajax/dragosamuel443@gmail.com',
        apiContactEndpoint: '/api/contact',
        apiVisitorEndpoint: '/api/visitor'
    };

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
                'A production-ready personal software engineering platform uniting a zero-dependency responsive front end with a security-hardened Node.js/Express REST API and MongoDB persistence layer.',
            challenge:
                'Standard static portfolios lack real backend contact persistence, security hardening, and accessible UX patterns, while bloated CDN templates degrade load speed and visual distinctiveness.',
            solution:
                'Engineered a custom CSS design system (dark/light themes, interactive case studies, WebP asset optimization) backed by Express.js routes featuring Helmet strict CSP headers, API rate limiting, HTML-escaped Nodemailer delivery, and Mongoose models.',
            highlights: [
                'Reduced portrait and favicon payload by over 95% via WebP/PNG optimization.',
                'Hardened static serving so backend source files and manifests are never exposed publicly.',
                'Built resilient contact delivery supporting same-origin Express API with FormSubmit static fallback.'
            ],
            stack: ['Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'Helmet CSP', 'Nodemailer', 'Vanilla JS'],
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
    const sfxToggle = document.getElementById('sfxToggle');
    const themeToggle = document.getElementById('themeToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const toastEl = document.getElementById('toast');
    const sfx = () => window.PortfolioSFX;

    const projectModal = document.getElementById('projectModal');
    const projectModalCategory = document.getElementById('projectModalCategory');
    const projectModalTitle = document.getElementById('projectModalTitle');
    const projectModalBody = document.getElementById('projectModalBody');
    const projectModalFoot = document.getElementById('projectModalFoot');

    const contactForm = document.getElementById('contactForm');
    const messageInput = document.getElementById('message');
    const charCount = document.getElementById('charCount');
    const formStatus = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');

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
       Opera GX Sound Effects Toggle
    ---------------------------------------------------------------------- */
    if (sfxToggle) {
        sfxToggle.addEventListener('click', () => {
            const engine = sfx();
            if (!engine) return;
            const nowOn = engine.toggle();
            showToast(nowOn ? 'GX Sound Effects: On' : 'GX Sound Effects: Muted');
        });
    }

    /* ----------------------------------------------------------------------
       Theme Toggle
    ---------------------------------------------------------------------- */
    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) {
            themeMeta.setAttribute('content', theme === 'light' ? '#f8f9fb' : '#090b0f');
        }
        try {
            localStorage.setItem('portfolio-theme', theme);
        } catch (e) {
            // Storage unavailable in private browsing
        }
    }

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
       Header Scroll State & Reading Progress
    ---------------------------------------------------------------------- */
    let ticking = false;
    function updateScrollUI() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

        if (scrollProgress) {
            scrollProgress.style.width = `${progress}%`;
        }
        if (header) {
            header.classList.toggle('is-scrolled', scrollTop > 16);
        }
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
    const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

        // Safety fallback so hero & visible elements are never stuck hidden
        setTimeout(() => {
            revealEls.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight) {
                    el.classList.add('is-visible');
                }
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
            if (open) {
                sfx()?.modalOpen();
            } else {
                sfx()?.modalClose();
            }
        }
    }

    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = !mobileDrawer.hidden;
            setMobileDrawer(!isOpen);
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
                if (match) {
                    card.classList.add('is-visible');
                }
            });
        });
    });

    /* ----------------------------------------------------------------------
       Accessible Modal Helpers (Case Study)
    ---------------------------------------------------------------------- */
    function openModal(modal) {
        if (!modal) return;
        lastFocusedEl = document.activeElement;
        modal.hidden = false;
        document.body.classList.add('modal-open');
        sfx()?.modalOpen();
        const closeBtn = modal.querySelector('[data-close-modal]');
        if (closeBtn) closeBtn.focus();
    }

    function closeAllModals() {
        let closedAny = false;
        if (projectModal && !projectModal.hidden) {
            projectModal.hidden = true;
            closedAny = true;
        }
        document.body.classList.remove('modal-open');
        if (closedAny) {
            sfx()?.modalClose();
        }
        if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
            lastFocusedEl.focus();
            lastFocusedEl = null;
        }
    }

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
        btn.addEventListener('click', () => {
            openProjectCaseStudy(btn.dataset.openProject);
        });
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', closeAllModals);
    });

    if (projectModal) {
        projectModal.addEventListener('click', (e) => {
            if (e.target === projectModal) closeAllModals();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
            setMobileDrawer(false);
        }
    });

    /* ----------------------------------------------------------------------
       Copy Email to Clipboard
    ---------------------------------------------------------------------- */
    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const email = btn.dataset.copyEmail || CONFIG.email;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const tmp = document.createElement('textarea');
                    tmp.value = email;
                    tmp.setAttribute('readonly', '');
                    tmp.style.position = 'fixed';
                    tmp.style.opacity = '0';
                    document.body.appendChild(tmp);
                    tmp.select();
                    document.execCommand('copy');
                    document.body.removeChild(tmp);
                }
                sfx()?.success();
                showToast(`Copied ${email}`);
            } catch (err) {
                showToast(`Email: ${email}`);
            }
        });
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
        // Prefer same-origin Express backend when hosted on Node server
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

                if (apiRes.ok) {
                    return { ok: true };
                }

                // If Express backend responded with a 4xx validation/rate-limit error, surface it
                if (apiRes.status >= 400 && apiRes.status < 500 && apiRes.status !== 404 && apiRes.status !== 405) {
                    const errBody = await apiRes.json().catch(() => ({}));
                    return { ok: false, message: errBody.message || 'Please check your input and try again.' };
                }
            } catch (e) {
                // Fall through to FormSubmit static fallback
            }
        }

        // Static-host fallback (GitHub Pages / Netlify)
        const fallbackRes = await fetch(CONFIG.formSubmitEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            body: JSON.stringify({
                name: payload.name,
                email: payload.email,
                subject: payload.subject,
                message: payload.message
            })
        });

        if (!fallbackRes.ok) {
            throw new Error(`HTTP ${fallbackRes.status}`);
        }

        return { ok: true };
    }

    if (contactForm) {
        ['name', 'email', 'subject', 'message'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('input', () => setFieldError(id, ''));
            }
        });

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Honeypot check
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
                showFormStatus(
                    'error',
                    `Unable to send right now. Please email me directly at ${CONFIG.email}.`
                );
            } finally {
                if (submitBtn) submitBtn.disabled = false;
                if (btnLabel) btnLabel.textContent = 'Send Message';
            }
        });
    }

    /* ----------------------------------------------------------------------
       Optional Non-Blocking Visitor Telemetry (Express Backend Only)
    ---------------------------------------------------------------------- */
    (function recordVisitOnce() {
        try {
            if (sessionStorage.getItem('portfolio-visit-recorded')) return;
            if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;

            fetch(CONFIG.apiVisitorEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ page: window.location.pathname || '/' })
            })
                .then((res) => {
                    if (res.ok) sessionStorage.setItem('portfolio-visit-recorded', '1');
                })
                .catch(() => {
                    // Silent no-op on static hosting
                });
        } catch (e) {
            // Ignore storage restrictions
        }
    })();

    /* ----------------------------------------------------------------------
       Footer Year
    ---------------------------------------------------------------------- */
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }
})();
