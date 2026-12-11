require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const contactRouter = require('./routes/contact');
const visitorRouter = require('./routes/visitor');
const adminRouter = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Trust reverse proxy headers (Render, Railway, Nginx, etc.)
app.set('trust proxy', 1);

// Core middleware
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(cors());
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", 'https://fonts.googleapis.com'],
        imgSrc: ["'self'", 'data:'],
        fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
        connectSrc: ["'self'", 'https://formsubmit.co', 'https://api.github.com'],
        workerSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'", 'https://formsubmit.co'],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: isProduction ? [] : null,
      },
    },
  })
);

// Rate limiting for API endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again in a few minutes.',
  },
});
app.use('/api', apiLimiter);

// Explicitly serve only public frontend assets (prevents exposing server.js, models/, routes/, package.json)
const PUBLIC_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/admin', 'admin.html'],
  ['/admin/', 'admin.html'],
  ['/admin.html', 'admin.html'],
  ['/admin.css', 'admin.css'],
  ['/admin.js', 'admin.js'],
  ['/styles.css', 'styles.css'],
  ['/sfx.js', 'sfx.js'],
  ['/app.js', 'app.js'],
  ['/sw.js', 'sw.js'],
  ['/theme-init.js', 'theme-init.js'],
  ['/manifest.webmanifest', 'manifest.webmanifest'],
  ['/robots.txt', 'robots.txt'],
]);

PUBLIC_FILES.forEach((filename, routePath) => {
  app.get(routePath, (req, res) => {
    if (routePath === '/sw.js') {
      res.setHeader('Cache-Control', 'no-cache');
    }
    res.sendFile(path.join(__dirname, filename));
  });
});

app.use(
  '/img',
  express.static(path.join(__dirname, 'img'), {
    maxAge: isProduction ? '7d' : 0,
    dotfiles: 'deny',
  })
);

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});
app.use('/api/contact', contactRouter);
app.use('/api/visitor', visitorRouter);
app.use('/api/admin', adminRouter);

// API 404 handler
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio', {
    serverSelectionTimeoutMS: 5000,
  })
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err.message));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
