export function notFound(req, res) {
  res.status(404).json({ error: 'Route not found' });
}

// Every error ends up here, so the API always answers in the same shape: { error }
export function errorHandler(error, req, res, next) {
  if (error.code === 11000) return res.status(409).json({ error: 'This URL is already monitored' });
  if (error.name === 'ValidationError') return res.status(400).json({ error: error.message });

  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong' : error.message });
}
