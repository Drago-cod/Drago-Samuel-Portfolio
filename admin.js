(function () {
    'use strict';

    const loginSection = document.getElementById('adminLoginSection');
    const dashboardSection = document.getElementById('adminDashboard');
    const loginForm = document.getElementById('adminLoginForm');
    const passwordInput = document.getElementById('adminPassword');
    const loginBtn = document.getElementById('adminLoginBtn');
    const authNotice = document.getElementById('adminAuthNotice');
    const dbPill = document.getElementById('adminDbPill');
    const refreshBtn = document.getElementById('adminRefreshBtn');
    const logoutBtn = document.getElementById('adminLogoutBtn');
    const inboxList = document.getElementById('inboxList');
    const inboxSearch = document.getElementById('inboxSearch');
    const topPagesList = document.getElementById('topPagesList');
    const recentVisitsList = document.getElementById('recentVisitsList');
    const toastEl = document.getElementById('toast');

    const kpiTotalMessages = document.getElementById('kpiTotalMessages');
    const kpiUnreadMessages = document.getElementById('kpiUnreadMessages');
    const kpiRepliedMessages = document.getElementById('kpiRepliedMessages');
    const kpiTotalVisitors = document.getElementById('kpiTotalVisitors');
    const kpiVisits7d = document.getElementById('kpiVisits7d');

    const sfx = () => window.PortfolioSFX;

    let allMessages = [];
    let currentFilter = 'all';
    let toastTimer = null;

    function showToast(text) {
        if (!toastEl) return;
        toastEl.textContent = text;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.hidden = true;
        }, 2800);
    }

    function showAuthNotice(type, text) {
        if (!authNotice) return;
        authNotice.hidden = false;
        authNotice.className = `form-status ${type === 'success' ? 'is-success' : 'is-error'}`;
        authNotice.textContent = text;
    }

    function setDbStatus(status) {
        if (!dbPill) return;
        dbPill.hidden = false;
        const connected = status === 'connected';
        dbPill.textContent = connected ? 'MongoDB Connected' : 'MongoDB Offline';
        dbPill.classList.toggle('is-online', connected);
        dbPill.classList.toggle('is-offline', !connected);
    }

    function setAuthenticatedView(authed) {
        if (loginSection) loginSection.hidden = authed;
        if (dashboardSection) dashboardSection.hidden = !authed;
        if (refreshBtn) refreshBtn.hidden = !authed;
        if (logoutBtn) logoutBtn.hidden = !authed;
    }

    function formatDate(iso) {
        if (!iso) return '';
        try {
            return new Intl.DateTimeFormat('en-GB', {
                dateStyle: 'medium',
                timeStyle: 'short'
            }).format(new Date(iso));
        } catch (e) {
            return String(iso);
        }
    }

    function summarizeUserAgent(ua) {
        if (!ua) return 'Unknown Client';
        let browser = 'Browser';
        if (ua.includes('OPR/') || ua.includes('Opera')) browser = 'Opera / GX';
        else if (ua.includes('Edg/')) browser = 'Edge';
        else if (ua.includes('Chrome/')) browser = 'Chrome';
        else if (ua.includes('Firefox/')) browser = 'Firefox';
        else if (ua.includes('Safari/')) browser = 'Safari';

        let os = 'Web';
        if (ua.includes('Android')) os = 'Android';
        else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
        else if (ua.includes('Windows')) os = 'Windows';
        else if (ua.includes('Mac OS')) os = 'macOS';
        else if (ua.includes('Linux')) os = 'Linux';

        return `${browser} · ${os}`;
    }

    function renderInbox() {
        if (!inboxList) return;
        const query = (inboxSearch?.value || '').trim().toLowerCase();

        const filtered = allMessages.filter((m) => {
            if (currentFilter !== 'all' && m.status !== currentFilter) return false;
            if (!query) return true;
            return (
                m.name.toLowerCase().includes(query) ||
                m.email.toLowerCase().includes(query) ||
                m.subject.toLowerCase().includes(query) ||
                m.message.toLowerCase().includes(query)
            );
        });

        inboxList.replaceChildren();

        if (filtered.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'admin-empty';
            empty.textContent = allMessages.length === 0
                ? 'No contact messages yet. Submissions from your portfolio contact form will appear here.'
                : 'No messages match the current filter or search query.';
            inboxList.appendChild(empty);
            return;
        }

        filtered.forEach((m) => {
            const card = document.createElement('article');
            card.className = m.status === 'new' ? 'msg-card is-new' : 'msg-card';

            const top = document.createElement('div');
            top.className = 'msg-top';

            const who = document.createElement('div');
            const sender = document.createElement('span');
            sender.className = 'msg-sender';
            sender.textContent = m.name;
            const email = document.createElement('a');
            email.className = 'msg-email';
            email.href = `mailto:${m.email}`;
            email.textContent = m.email;
            who.appendChild(sender);
            who.appendChild(email);

            const date = document.createElement('span');
            date.className = 'msg-date';
            date.textContent = formatDate(m.createdAt);

            top.appendChild(who);
            top.appendChild(date);

            const subject = document.createElement('div');
            subject.className = 'msg-subject';
            subject.textContent = m.subject;

            const body = document.createElement('p');
            body.className = 'msg-body';
            body.textContent = m.message;

            const actions = document.createElement('div');
            actions.className = 'msg-actions';

            const badge = document.createElement('span');
            badge.className = `msg-status-badge badge-${m.status}`;
            badge.textContent = m.status;

            const btnGroup = document.createElement('div');
            btnGroup.className = 'msg-btn-group';

            if (m.status !== 'read') {
                const readBtn = document.createElement('button');
                readBtn.type = 'button';
                readBtn.className = 'btn btn-ghost btn-sm';
                readBtn.textContent = 'Mark Read';
                readBtn.addEventListener('click', () => updateMessageStatus(m.id, 'read'));
                btnGroup.appendChild(readBtn);
            }

            if (m.status !== 'replied') {
                const repliedBtn = document.createElement('button');
                repliedBtn.type = 'button';
                repliedBtn.className = 'btn btn-secondary btn-sm';
                repliedBtn.textContent = 'Mark Replied';
                repliedBtn.addEventListener('click', () => updateMessageStatus(m.id, 'replied'));
                btnGroup.appendChild(repliedBtn);
            }

            const replyMail = document.createElement('a');
            replyMail.className = 'btn btn-ghost btn-sm';
            replyMail.href = `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`;
            replyMail.textContent = 'Reply Email';
            btnGroup.appendChild(replyMail);

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'btn btn-ghost btn-sm btn-danger-ghost';
            delBtn.textContent = 'Delete';
            delBtn.addEventListener('click', () => deleteMessage(m.id));
            btnGroup.appendChild(delBtn);

            actions.appendChild(badge);
            actions.appendChild(btnGroup);

            card.appendChild(top);
            card.appendChild(subject);
            card.appendChild(body);
            card.appendChild(actions);
            inboxList.appendChild(card);
        });
    }

    function renderAnalytics(topPages, recentVisitors) {
        if (topPagesList) {
            topPagesList.replaceChildren();
            if (!topPages || topPages.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'admin-empty';
                empty.textContent = 'No page traffic recorded yet.';
                topPagesList.appendChild(empty);
            } else {
                const maxCount = Math.max(...topPages.map((p) => p.count), 1);
                topPages.forEach((p) => {
                    const row = document.createElement('div');
                    row.className = 'page-bar-row';

                    const meta = document.createElement('div');
                    meta.className = 'page-bar-meta';
                    const pathSpan = document.createElement('span');
                    pathSpan.textContent = p.page;
                    const countSpan = document.createElement('span');
                    countSpan.textContent = `${p.count}`;
                    meta.appendChild(pathSpan);
                    meta.appendChild(countSpan);

                    const track = document.createElement('div');
                    track.className = 'page-bar-track';
                    const fill = document.createElement('div');
                    fill.className = 'page-bar-fill';
                    fill.style.width = `${Math.max(8, Math.round((p.count / maxCount) * 100))}%`;
                    track.appendChild(fill);

                    row.appendChild(meta);
                    row.appendChild(track);
                    topPagesList.appendChild(row);
                });
            }
        }

        if (recentVisitsList) {
            recentVisitsList.replaceChildren();
            if (!recentVisitors || recentVisitors.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'admin-empty';
                empty.textContent = 'No visits logged yet.';
                recentVisitsList.appendChild(empty);
            } else {
                recentVisitors.slice(0, 10).forEach((v) => {
                    const row = document.createElement('div');
                    row.className = 'visit-row';

                    const left = document.createElement('div');
                    const page = document.createElement('div');
                    page.className = 'visit-page';
                    page.textContent = v.page;
                    const agent = document.createElement('div');
                    agent.className = 'visit-agent';
                    agent.textContent = summarizeUserAgent(v.userAgent);
                    left.appendChild(page);
                    left.appendChild(agent);

                    const time = document.createElement('span');
                    time.className = 'visit-time';
                    time.textContent = formatDate(v.visitDate);

                    row.appendChild(left);
                    row.appendChild(time);
                    recentVisitsList.appendChild(row);
                });
            }
        }
    }

    async function loadOverview() {
        try {
            const res = await fetch('/api/admin/overview', {
                credentials: 'same-origin',
                headers: { Accept: 'application/json' }
            });
            if (res.status === 401) {
                setAuthenticatedView(false);
                return;
            }
            const data = await res.json();
            if (!res.ok || !data.success) {
                showToast(data.message || 'Unable to load dashboard.');
                return;
            }

            setDbStatus(data.database);
            if (kpiTotalMessages) kpiTotalMessages.textContent = String(data.stats.totalMessages);
            if (kpiUnreadMessages) kpiUnreadMessages.textContent = String(data.stats.unreadMessages);
            if (kpiRepliedMessages) kpiRepliedMessages.textContent = String(data.stats.repliedMessages);
            if (kpiTotalVisitors) kpiTotalVisitors.textContent = String(data.stats.totalVisitors);
            if (kpiVisits7d) kpiVisits7d.textContent = `${data.stats.visitsLast7Days} in last 7 days`;

            allMessages = data.messages || [];
            renderInbox();
            renderAnalytics(data.topPages, data.recentVisitors);
        } catch (err) {
            showToast('Unable to reach Express backend.');
        }
    }

    async function updateMessageStatus(id, status) {
        try {
            const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
                method: 'PATCH',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ status })
            });
            if (!res.ok) {
                sfx()?.error();
                showToast('Failed to update message status.');
                return;
            }
            sfx()?.success();
            showToast(`Marked as ${status}`);
            loadOverview();
        } catch (err) {
            sfx()?.error();
            showToast('Network error updating message.');
        }
    }

    async function deleteMessage(id) {
        if (!window.confirm('Delete this contact message permanently?')) return;
        try {
            const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
                method: 'DELETE',
                credentials: 'same-origin',
                headers: { Accept: 'application/json' }
            });
            if (!res.ok) {
                sfx()?.error();
                showToast('Failed to delete message.');
                return;
            }
            sfx()?.modalClose();
            showToast('Message deleted');
            loadOverview();
        } catch (err) {
            sfx()?.error();
            showToast('Network error deleting message.');
        }
    }

    async function checkSession() {
        try {
            const res = await fetch('/api/admin/session', {
                credentials: 'same-origin',
                headers: { Accept: 'application/json' }
            });
            if (!res.ok) {
                showAuthNotice('error', 'Admin API requires running the Node/Express server (`npm start`).');
                return;
            }
            const data = await res.json();
            setDbStatus(data.database);

            if (!data.configured) {
                showAuthNotice('error', 'Set ADMIN_PASSWORD in your .env file and restart the server to sign in.');
            }
            if (data.authenticated) {
                setAuthenticatedView(true);
                loadOverview();
            } else {
                setAuthenticatedView(false);
            }
        } catch (err) {
            showAuthNotice('error', 'Express backend is not running. Start it with `npm start` to use /admin.');
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const password = passwordInput ? passwordInput.value : '';
            if (!password) return;

            if (loginBtn) loginBtn.disabled = true;
            try {
                const res = await fetch('/api/admin/login', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify({ password })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data.success) {
                    sfx()?.error();
                    showAuthNotice('error', data.message || 'Invalid password.');
                    return;
                }
                sfx()?.success();
                if (passwordInput) passwordInput.value = '';
                if (authNotice) authNotice.hidden = true;
                setAuthenticatedView(true);
                showToast('Signed in');
                loadOverview();
            } catch (err) {
                sfx()?.error();
                showAuthNotice('error', 'Unable to connect to the Express backend.');
            } finally {
                if (loginBtn) loginBtn.disabled = false;
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
            sfx()?.modalClose();
            setAuthenticatedView(false);
            showToast('Signed out');
        });
    }

    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            sfx()?.tab();
            loadOverview();
            showToast('Dashboard refreshed');
        });
    }

    document.querySelectorAll('[data-msg-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.msgFilter;
            sfx()?.tab();
            document.querySelectorAll('[data-msg-filter]').forEach((b) => {
                b.classList.toggle('is-active', b === btn);
            });
            renderInbox();
        });
    });

    if (inboxSearch) {
        inboxSearch.addEventListener('input', renderInbox);
    }

    checkSession();
})();
