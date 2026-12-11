const express = require('express');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const Contact = require('../models/Contact');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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
    const { name, email, subject, message, website } = req.body || {};

    // Honeypot spam filter
    if (typeof website === 'string' && website.trim().length > 0) {
      return res.status(201).json({
        success: true,
        message: 'Message sent successfully!',
      });
    }

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      });
    }

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 100 characters.',
      });
    }

    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 150) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (cleanSubject.length < 3 || cleanSubject.length > 160) {
      return res.status(400).json({
        success: false,
        message: 'Subject must be between 3 and 160 characters.',
      });
    }

    if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Message must be between 10 and 2000 characters.',
      });
    }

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
