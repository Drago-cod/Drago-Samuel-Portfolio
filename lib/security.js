const crypto = require('crypto');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function validateContactPayload(body) {
  const { name, email, subject, message, website } = body || {};

  if (typeof website === 'string' && website.trim().length > 0) {
    return { valid: true, honeypot: true, data: null };
  }

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
  const cleanMessage = typeof message === 'string' ? message.trim() : '';

  if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
    return { valid: false, error: 'All fields are required.' };
  }
  if (cleanName.length < 2 || cleanName.length > 100) {
    return { valid: false, error: 'Name must be between 2 and 100 characters.' };
  }
  if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 150) {
    return { valid: false, error: 'Please provide a valid email address.' };
  }
  if (cleanSubject.length < 3 || cleanSubject.length > 160) {
    return { valid: false, error: 'Subject must be between 3 and 160 characters.' };
  }
  if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
    return { valid: false, error: 'Message must be between 10 and 2000 characters.' };
  }

  return {
    valid: true,
    honeypot: false,
    data: {
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    },
  };
}

function sha256Buffer(text) {
  return crypto.createHash('sha256').update(String(text)).digest();
}

function timingSafePasswordMatch(input, expected) {
  if (typeof input !== 'string' || typeof expected !== 'string' || !input || !expected) {
    return false;
  }
  const a = sha256Buffer(input);
  const b = sha256Buffer(expected);
  return crypto.timingSafeEqual(a, b);
}

function signSessionToken(payloadObj, secret) {
  const encoded = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token, secret, nowMs = Date.now()) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!data || typeof data.exp !== 'number' || data.exp < nowMs) return null;
    return data;
  } catch (e) {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const header = typeof cookieHeader === 'string' ? cookieHeader : '';
  const result = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch (e) {
        result[key] = val;
      }
    }
  });
  return result;
}

module.exports = {
  escapeHtml,
  validateContactPayload,
  timingSafePasswordMatch,
  signSessionToken,
  verifySessionToken,
  parseCookies,
};
