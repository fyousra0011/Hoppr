'use strict';

require('express-async-errors');

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');

const config = require('./src/config');
const logger = require('./src/config/logger');
const errorHandler = require('./src/middleware/errorHandler');
const { generalLimiter } = require('./src/middleware/rateLimiter');
const { AppError } = require('./src/utils/response');

// Route modules
const authRoutes    = require('./src/routes/auth.routes');
const userRoutes    = require('./src/routes/user.routes');
const rideRoutes    = require('./src/routes/ride.routes');
const foodRoutes    = require('./src/routes/food.routes');
const expressRoutes = require('./src/routes/express.routes');
const walletRoutes  = require('./src/routes/wallet.routes');
const driverRoutes  = require('./src/routes/driver.routes');

const app = express();

// ── Security headers ──────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: config.isDev ? false : undefined,
}));

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: (origin, cb) => {
    // Allow no-origin (mobile apps, Postman)
    if (!origin || config.cors.origins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ── Compression ───────────────────────────────────────────────────────────────
app.use(compression());

// ── HTTP logging ──────────────────────────────────────────────────────────────
app.use(
  morgan(config.isDev ? 'dev' : 'combined', {
    stream: { write: (msg) => logger.http(msg.trim()) },
    skip: (req) => req.path === '/health',
  }),
);

// ── Global rate limit ─────────────────────────────────────────────────────────
app.use('/api', generalLimiter);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), env: config.nodeEnv });
});

// ── API routes ────────────────────────────────────────────────────────────────
const v1 = '/api/v1';

app.use(`${v1}/auth`,    authRoutes);
app.use(`${v1}/users`,   userRoutes);
app.use(`${v1}/rides`,   rideRoutes);
app.use(`${v1}/food`,    foodRoutes);
app.use(`${v1}/parcels`, expressRoutes);
app.use(`${v1}/wallet`,  walletRoutes);
app.use(`${v1}/drivers`, driverRoutes);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  next(new AppError(`Route ${req.method} ${req.path} not found`, 404, 'NOT_FOUND'));
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
