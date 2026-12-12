// Small pure functions that turn raw check data into something useful
export const SSL_WARNING_DAYS = 14;

export function daysUntil(date) {
  if (!date) return null;
  return Math.floor((new Date(date) - Date.now()) / 86_400_000);
}

export function isSslExpiring(site) {
  const days = daysUntil(site.sslExpiresAt);
  return days !== null && days <= SSL_WARNING_DAYS;
}

export function uptimePercent(checks) {
  if (!checks?.length) return null;
  const up = checks.filter((check) => check.status === 'up').length;
  // Rounded down, so 100% is shown only when every check passed
  return Math.floor((up / checks.length) * 100);
}

export function averageResponse(sites) {
  const times = sites.map((site) => site.responseTimeMs).filter((ms) => ms != null);
  if (!times.length) return null;
  return Math.round(times.reduce((sum, ms) => sum + ms, 0) / times.length);
}

/** Suggests what to do about an error message produced by the server. */
export function suggestFix(error) {
  if (!error) return null;
  if (error.includes('Domain not found')) return 'Check the spelling, then the domain’s DNS records.';
  if (error.includes('timed out')) return 'The server is too slow or unreachable. Check its load and firewall.';
  if (error.includes('refused')) return 'Nothing is accepting connections. Check that the web server is running.';
  if (error.includes('CERT')) return 'There is a certificate problem. Renew or reinstall the SSL certificate.';
  if (error === 'HTTP 401' || error === 'HTTP 403') return 'Access was denied. The page may need a login or may block monitors.';
  if (error === 'HTTP 404') return 'Page not found. Check the path or whether the page was moved.';
  if (error === 'HTTP 429') return 'Too many requests. The site is rate limiting the monitor.';
  if (error.startsWith('HTTP 5')) return 'The server has an error. Check its logs and the latest deployment.';
  return 'Check the address, network and server logs.';
}
