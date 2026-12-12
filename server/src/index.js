import { existsSync } from 'node:fs';
import mongoose from 'mongoose';

// Load server/.env (built into Node, no extra package needed).
// This must happen before config.js is imported, hence the dynamic imports below.
const envFile = new URL('../.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

const { config } = await import('./config.js');
const { createApp } = await import('./app.js');
const { startMonitor } = await import('./services/monitor.js');

try {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}

const server = createApp().listen(config.port, () => {
  console.log(`API running on http://localhost:${config.port}`);
});
const stopMonitor = startMonitor(config.checkIntervalMs);

// Clean shutdown on Ctrl+C
async function shutdown() {
  stopMonitor();
  server.close();
  await mongoose.disconnect();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
