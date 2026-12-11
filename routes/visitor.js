const express = require('express');
const mongoose = require('mongoose');
const Visitor = require('../models/Visitor');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Visitor API is healthy' });
});

router.get('/stats', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, totalVisits: 0, database: 'disconnected' });
    }
    const totalVisits = await Visitor.countDocuments();
    return res.json({ success: true, totalVisits, database: 'connected' });
  } catch (error) {
    console.error('Visitor stats error:', error);
    return res.status(500).json({ success: false, message: 'Unable to fetch visitor stats.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const rawPage = req.body && typeof req.body.page === 'string' ? req.body.page.trim() : '/';
    const page = rawPage.slice(0, 200) || '/';
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const userAgent = (req.get('user-agent') || 'unknown').slice(0, 300);

    if (mongoose.connection.readyState !== 1) {
      return res.status(202).json({
        success: true,
        stored: false,
        message: 'Visitor tracking deferred while database is offline.',
      });
    }

    const visitor = new Visitor({ ip, userAgent, page });
    await visitor.save();

    return res.status(201).json({
      success: true,
      stored: true,
      message: 'Visitor recorded successfully.',
    });
  } catch (error) {
    console.error('Visitor tracking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to record visitor activity.',
    });
  }
});

module.exports = router;
