import 'dotenv/config';
import http from 'node:http';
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

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();
const server = http.createServer(app);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Origin is not allowed by CORS.'));
  },
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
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
app.use(notFound);
app.use(errorHandler);

const io = initializeSocket(server, allowedOrigins);
app.set('io', io);

const port = Number(process.env.PORT || 5000);
await connectDatabase();
server.listen(port, () => {
  console.log(`Malli.pk API listening on port ${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      io.close();
      process.exit(0);
    });
  });
}
