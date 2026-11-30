import cors from 'cors';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { apiRouter } from './routes/api.js';

dotenv.config();

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  // Simple in-memory rate limiter for /api routes (120 req/min per IP)
  const hits = new Map<string, { count: number; resetAt: number }>();
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || 'local';
    const now = Date.now();
    const record = hits.get(ip);
    if (!record || record.resetAt < now) {
      hits.set(ip, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    record.count += 1;
    if (record.count > 120) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    next();
  });

  app.use('/api', apiRouter);

  // Serve built frontend in production
  const distPath = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Safe error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[AirCircle Server Error]', err.message);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  return app;
}

const isMainModule =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  (process.argv[1].endsWith('server/index.ts') || process.argv[1].endsWith('server/index.js'));

if (isMainModule) {
  const port = Number(process.env.PORT || 3001);
  const app = createApp();
  app.listen(port, () => {
    console.log(`AirCircle backend listening on http://localhost:${port}`);
  });
}
