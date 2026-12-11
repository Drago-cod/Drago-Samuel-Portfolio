const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  escapeHtml,
  validateContactPayload,
  timingSafePasswordMatch,
  signSessionToken,
  verifySessionToken,
  parseCookies,
} = require('../lib/security');

const ROOT = path.resolve(__dirname, '..');

test('escapeHtml neutralizes HTML and XSS characters', () => {
  const dirty = '<script>alert("xss")</script> & \'quoted\'';
  const clean = escapeHtml(dirty);
  assert.equal(clean, '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;quoted&#39;');
});

test('validateContactPayload accepts valid input and normalizes email', () => {
  const res = validateContactPayload({
    name: '  Jane Doe  ',
    email: '  JANE@Example.COM ',
    subject: 'Web App Project',
    message: 'Hello Samuel, we would like to build a responsive web app.',
  });
  assert.equal(res.valid, true);
  assert.equal(res.honeypot, false);
  assert.deepEqual(res.data, {
    name: 'Jane Doe',
    email: 'jane@example.com',
    subject: 'Web App Project',
    message: 'Hello Samuel, we would like to build a responsive web app.',
  });
});

test('validateContactPayload rejects malformed or incomplete fields', () => {
  assert.equal(validateContactPayload({}).valid, false);
  assert.equal(
    validateContactPayload({ name: 'A', email: 'a@b.co', subject: 'Hi there', message: 'Long enough message' }).valid,
    false
  );
  assert.equal(
    validateContactPayload({ name: 'Jane', email: 'not-an-email', subject: 'Hello', message: 'Long enough message' })
      .valid,
    false
  );
  assert.equal(
    validateContactPayload({ name: 'Jane', email: 'jane@site.com', subject: 'Hello', message: 'short' }).valid,
    false
  );
  assert.equal(
    validateContactPayload({
      name: 'Jane',
      email: 'jane@site.com',
      subject: 'Hello',
      message: 'x'.repeat(2001),
    }).valid,
    false
  );
});

test('validateContactPayload silently detects honeypot spam submissions', () => {
  const res = validateContactPayload({
    name: 'Bot',
    email: 'bot@spam.example',
    subject: 'Spam',
    message: 'Buy links now please click here',
    website: 'https://spam.example',
  });
  assert.equal(res.valid, true);
  assert.equal(res.honeypot, true);
});

test('timingSafePasswordMatch validates passwords accurately', () => {
  assert.equal(timingSafePasswordMatch('SuperSecret#2026', 'SuperSecret#2026'), true);
  assert.equal(timingSafePasswordMatch('SuperSecret#2025', 'SuperSecret#2026'), false);
  assert.equal(timingSafePasswordMatch('short', 'much-longer-password'), false);
  assert.equal(timingSafePasswordMatch('', 'SuperSecret#2026'), false);
  assert.equal(timingSafePasswordMatch(null, 'SuperSecret#2026'), false);
});

test('HMAC session tokens verify valid payloads and reject tampering or expiry', () => {
  const secret = 'test-secret-key-32-bytes-minimum';
  const now = 1_700_000_000_000;
  const token = signSessionToken({ role: 'admin', iat: now, exp: now + 60_000 }, secret);

  const verified = verifySessionToken(token, secret, now + 10_000);
  assert.equal(verified?.role, 'admin');

  // Expired token rejected
  assert.equal(verifySessionToken(token, secret, now + 120_000), null);

  // Wrong secret rejected
  assert.equal(verifySessionToken(token, 'wrong-secret', now + 10_000), null);

  // Tampered payload rejected
  const [encoded, sig] = token.split('.');
  const fakePayload = Buffer.from(JSON.stringify({ role: 'superadmin', exp: now + 999_999 })).toString('base64url');
  assert.equal(verifySessionToken(`${fakePayload}.${sig}`, secret, now + 10_000), null);

  // Tampered signature rejected
  assert.equal(verifySessionToken(`${encoded}.badsignature`, secret, now + 10_000), null);
});

test('parseCookies decodes multiple cookies safely', () => {
  const parsed = parseCookies('theme=dark; portfolio_admin_session=abc%2E123; empty=');
  assert.equal(parsed.theme, 'dark');
  assert.equal(parsed.portfolio_admin_session, 'abc.123');
  assert.equal(parsed.empty, '');
});

test('server.js enforces public asset allowlist without exposing backend files', () => {
  const serverCode = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  assert.equal(serverCode.includes('express.static(__dirname)'), false, 'Must not expose repository root');

  const matches = [...serverCode.matchAll(/\['([^']+)',\s*'([^']+)'\]/g)];
  assert.ok(matches.length >= 10, 'Expected explicit PUBLIC_FILES allowlist');

  const forbidden = new Set(['server.js', 'package.json', 'package-lock.json', '.env']);
  for (const [, routePath, fileName] of matches) {
    assert.equal(forbidden.has(fileName), false, `Must not expose ${fileName}`);
    assert.equal(fs.existsSync(path.join(ROOT, fileName)), true, `Missing public file for ${routePath}: ${fileName}`);
  }
});

test('HTML pages comply with strict CSP and wire all script DOM IDs', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const adminHtml = fs.readFileSync(path.join(ROOT, 'admin.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const sfxJs = fs.readFileSync(path.join(ROOT, 'sfx.js'), 'utf8');
  const adminJs = fs.readFileSync(path.join(ROOT, 'admin.js'), 'utf8');

  for (const [name, content] of [
    ['index.html', indexHtml],
    ['admin.html', adminHtml],
  ]) {
    assert.equal(/\bstyle=/.test(content), false, `${name} should not have inline style attributes`);
    const inlineScripts = content.match(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>/g);
    assert.equal(inlineScripts, null, `${name} must not contain inline JS scripts`);
  }

  const extractIds = (html) => new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const indexIds = extractIds(indexHtml);
  const adminIds = extractIds(adminHtml);

  for (const [, id] of [...appJs.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)]) {
    assert.equal(indexIds.has(id), true, `app.js references missing ID #${id}`);
  }
  for (const [, id] of [...sfxJs.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)]) {
    assert.equal(indexIds.has(id), true, `sfx.js references missing ID #${id}`);
  }
  for (const [, id] of [...adminJs.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)]) {
    assert.equal(adminIds.has(id), true, `admin.js references missing ID #${id}`);
  }
});

test('sw.js precache manifest references existing local files only', () => {
  const swCode = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const block = swCode.match(/PRECACHE_ASSETS\s*=\s*\[([\s\S]*?)\]/);
  assert.ok(block, 'PRECACHE_ASSETS array should exist in sw.js');

  const assets = [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.ok(assets.length >= 6);
  for (const asset of assets) {
    if (asset === '/') continue;
    const rel = asset.replace(/^\//, '');
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `sw.js precache asset missing: ${asset}`);
  }
});
