import express from 'express';
import siteRoutes from './routes/sites.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

// The app is built separately from index.js so tests can use it without opening a port.
export function createApp() {
  const app = express();
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/sites', siteRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
