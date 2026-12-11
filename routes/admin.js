const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const Contact = require('../models/Contact');
const Visitor = require('../models/Visitor');
const {
  timingSafePasswordMatch,
  signSessionToken,
  verifySessionToken,
  parseCookies,
} = require('../lib/security');

const router = express.Router();

const COOKIE_NAME = 'portfolio_admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const isProduction = process.env.NODE_ENV === 'production';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please wait 15 minutes before retrying.',
  },
});

function setSessionCookie(res, token) {
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isProduction) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(res) {
  const attrs = [`${COOKIE_NAME}=`, 'HttpOnly', 'SameSite=Strict', 'Path=/', 'Max-Age=0'];
  if (isProduction) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function requireAdmin(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  const session = verifySessionToken(cookies[COOKIE_NAME], SESSION_SECRET);
  if (!session) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }
  req.adminSession = session;
  return next();
}

router.get('/session', (req, res) => {
  const configured = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
  const cookies = parseCookies(req.headers.cookie);
  const session = verifySessionToken(cookies[COOKIE_NAME], SESSION_SECRET);
  res.json({
    success: true,
    configured,
    authenticated: Boolean(session),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

router.post('/login', loginLimiter, (req, res) => {
  const configuredPassword = (process.env.ADMIN_PASSWORD || '').trim();
  if (!configuredPassword) {
    return res.status(503).json({
      success: false,
      message: 'Admin login is not configured yet. Add ADMIN_PASSWORD to your .env file and restart the server.',
    });
  }

  const submitted = req.body && typeof req.body.password === 'string' ? req.body.password : '';
  if (!submitted || !timingSafePasswordMatch(submitted, configuredPassword)) {
    return res.status(401).json({
      success: false,
      message: 'Invalid admin password.',
    });
  }

  const token = signSessionToken(
    {
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + SESSION_TTL_MS,
    },
    SESSION_SECRET
  );
  setSessionCookie(res, token);

  return res.json({ success: true, message: 'Signed in successfully.' });
});

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ success: true, message: 'Signed out.' });
});

router.get('/overview', requireAdmin, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        success: true,
        database: 'disconnected',
        stats: {
          totalMessages: 0,
          unreadMessages: 0,
          repliedMessages: 0,
          totalVisitors: 0,
          visitsLast7Days: 0,
        },
        topPages: [],
        messages: [],
        recentVisitors: [],
      });
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalMessages,
      unreadMessages,
      repliedMessages,
      totalVisitors,
      visitsLast7Days,
      topPages,
      messages,
      recentVisitors,
    ] = await Promise.all([
      Contact.countDocuments(),
      Contact.countDocuments({ $or: [{ status: 'new' }, { status: { $exists: false } }] }),
      Contact.countDocuments({ status: 'replied' }),
      Visitor.countDocuments(),
      Visitor.countDocuments({ visitDate: { $gte: sevenDaysAgo } }),
      Visitor.aggregate([
        { $group: { _id: '$page', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Contact.find().sort({ createdAt: -1 }).limit(100).lean(),
      Visitor.find().sort({ visitDate: -1 }).limit(25).select('page userAgent visitDate').lean(),
    ]);

    return res.json({
      success: true,
      database: 'connected',
      stats: {
        totalMessages,
        unreadMessages,
        repliedMessages,
        totalVisitors,
        visitsLast7Days,
      },
      topPages: topPages.map((row) => ({ page: row._id || '/', count: row.count })),
      messages: messages.map((m) => ({
        id: String(m._id),
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        status: m.status || 'new',
        createdAt: m.createdAt,
      })),
      recentVisitors: recentVisitors.map((v) => ({
        page: v.page || '/',
        userAgent: v.userAgent || 'Unknown',
        visitDate: v.visitDate,
      })),
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load dashboard overview.' });
  }
});

router.patch('/messages/:id', requireAdmin, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is currently disconnected.' });
    }
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid message ID.' });
    }
    if (!['new', 'read', 'replied'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be new, read, or replied.' });
    }

    const updated = await Contact.findByIdAndUpdate(id, { status }, { new: true }).lean();
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    return res.json({
      success: true,
      message: {
        id: String(updated._id),
        status: updated.status,
      },
    });
  } catch (error) {
    console.error('Admin message update error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update message status.' });
  }
});

router.delete('/messages/:id', requireAdmin, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ success: false, message: 'Database is currently disconnected.' });
    }
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid message ID.' });
    }

    const deleted = await Contact.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    return res.json({ success: true, message: 'Message deleted.' });
  } catch (error) {
    console.error('Admin message delete error:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete message.' });
  }
});

module.exports = router;
