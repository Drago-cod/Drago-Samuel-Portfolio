const express = require('express');
const Visitor = require('../models/Visitor');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Visitor API is healthy' });
});

router.post('/', async (req, res) => {
  try {
    const { ip, userAgent, page } = req.body;

    if (!ip || !userAgent || !page) {
      return res.status(400).json({
        success: false,
        message: 'Visitor details are incomplete.',
      });
    }

    const visitor = new Visitor({ ip, userAgent, page });
    await visitor.save();

    return res.status(201).json({
      success: true,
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
 