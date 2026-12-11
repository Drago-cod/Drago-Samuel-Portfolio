const express = require('express');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const Contact = require('../models/Contact');
const { escapeHtml, validateContactPayload } = require('../lib/security');

const router = express.Router();

const transporter =
  process.env.EMAIL_USER && process.env.EMAIL_PASS
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      })
    : null;

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Contact API is healthy' });
});

router.post('/', async (req, res) => {
  try {
    const check = validateContactPayload(req.body);

    if (check.honeypot) {
      return res.status(201).json({
        success: true,
        message: 'Message sent successfully!',
      });
    }

    if (!check.valid) {
      return res.status(400).json({
        success: false,
        message: check.error,
      });
    }

    const { name: cleanName, email: cleanEmail, subject: cleanSubject, message: cleanMessage } = check.data;

    let persisted = false;
    let emailed = false;

    if (mongoose.connection.readyState === 1) {
      const contact = new Contact({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });
      await contact.save();
      persisted = true;
    }

    if (transporter) {
      const safeName = escapeHtml(cleanName);
      const safeEmail = escapeHtml(cleanEmail);
      const safeSubject = escapeHtml(cleanSubject);
      const safeMessage = escapeHtml(cleanMessage).replace(/\r?\n/g, '<br>');

      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        replyTo: cleanEmail,
        to: process.env.CONTACT_TO_EMAIL || 'dragosamuel9@gmail.com',
        subject: `Portfolio Inquiry: ${cleanSubject}`,
        text: `Name: ${cleanName}\nEmail: ${cleanEmail}\nSubject: ${cleanSubject}\n\n${cleanMessage}`,
        html: `
          <h3>New Portfolio Contact Submission</h3>
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Subject:</strong> ${safeSubject}</p>
          <p><strong>Message:</strong></p>
          <p>${safeMessage}</p>
        `,
      });
      emailed = true;
    }

    if (!persisted && !emailed) {
      return res.status(503).json({
        success: false,
        message: 'Message delivery service is temporarily unavailable.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Message sent successfully!',
    });
  } catch (error) {
    console.error('Contact submission error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error sending message. Please try again later.',
    });
  }
});

module.exports = router;
