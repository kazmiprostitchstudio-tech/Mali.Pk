import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { connectDatabase } from './config/db.js';
import { errorHandler, notFound } from './middlewares/errorMiddleware.js';
import apiRoutes from './routes/index.js';
import { initializeSocket } from './sockets/socketHandler.js';

const requiredSecrets = ['JWT_SECRET', 'JWT_REFRESH_SECRET'];
for (const name of requiredSecrets) {
  if (!process.env[name] || process.env[name].length < 32) {
    throw new Error(`${name} must be configured with at least 32 characters.`);
  }
  if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different values.');
  }
  if (!['strict', 'lax', 'none'].includes(process.env.COOKIE_SAME_SITE || 'strict')) {
    throw new Error('COOKIE_SAME_SITE must be strict, lax, or none.');
  }
}

const app = express();
app.set("trust proxy", 1);
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:4000",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:4000",
  "https://malipk.vercel.app",
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
].filter(Boolean);

const server = http.createServer(app);
const isVercel = Boolean(process.env.VERCEL);
const backendDirectory = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(backendDirectory, '../frontend/dist');
const frontendIndex = path.join(frontendDist, 'index.html');

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith(".vercel.app")) {
        callback(null, true);
      } else {
        callback(new Error("Origin is not allowed by CORS."));
      }
    },
    credentials: true,
  })
);
app.use(express.json({
  limit: '1mb',
  verify: (req, _res, buffer) => {
    if (req.originalUrl.startsWith('/api/v1/payments/safepay/webhook')) {
      req.rawBody = Buffer.from(buffer);
    }
  }
}));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}));

app.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok' });
});
app.use('/api/v1', apiRoutes);
if (process.env.NODE_ENV === 'production' && !isVercel) {
  app.use(express.static(frontendDist));
  app.get('/{*path}', (req, res, next) => {
    if (req.path === '/api' || req.path.startsWith('/api/')) return next();
    res.sendFile(frontendIndex, (error) => {
      if (error) next(error);
    });
  });
}
app.use(notFound);
app.use(errorHandler);

const io = isVercel ? null : initializeSocket(server, allowedOrigins);
app.set('io', io);

// Global error guards to prevent blank crashes
process.on('uncaughtException', (error) => {
  console.error('UNCAUGHT EXCEPTION:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('UNHANDLED REJECTION:', reason);
  process.exit(1);
});

const port = Number(process.env.PORT || 5000);
await connectDatabase();
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  server.listen(port, () => {
    console.log(`Malli.pk API listening on port ${port}`);
  });
}

if (!isVercel) {
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      server.close(() => {
        io.close();
        process.exit(0);
      });
    });
  }
}

export default app;
