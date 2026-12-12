export const config = {
  port: Number(process.env.PORT) || 5050,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/upwatch',
  checkIntervalMs: Number(process.env.CHECK_INTERVAL_MS) || 60_000,
  requestTimeoutMs: 10_000,
  maxSites: 50,
};
