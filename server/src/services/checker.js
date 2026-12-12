import { config } from '../config.js';
import { assertPublicHost } from '../utils/url.js';
import { getCertificateExpiry } from './certificate.js';

function describeError(error) {
  if (error.name === 'TimeoutError') return 'Request timed out';
  const code = error.cause?.code;
  if (code === 'ENOTFOUND') return 'Domain not found';
  if (code === 'ECONNREFUSED') return 'Connection refused';
  if (error.status === 400) return error.message;
  return code ? `Connection failed (${code})` : 'Connection failed';
}

/**
 * Requests a URL once and reports the result. It never throws.
 * "Up" means the server answered with a status code below 400.
 * fetchFn, guard and certFn can be replaced in tests, so tests need no internet.
 */
export async function checkUrl(
  url,
  { fetchFn = fetch, guard = assertPublicHost, certFn = getCertificateExpiry } = {},
) {
  const startedAt = performance.now();
  const elapsed = () => Math.round(performance.now() - startedAt);

  try {
    await guard(new URL(url).hostname);
    const response = await fetchFn(url, {
      redirect: 'manual', // do not follow redirects, they could point to a private address
      signal: AbortSignal.timeout(config.requestTimeoutMs),
    });
    const responseTimeMs = elapsed();
    await response.body?.cancel(); // the page content is not needed

    const up = response.status < 400;
    return {
      status: up ? 'up' : 'down',
      statusCode: response.status,
      responseTimeMs,
      error: up ? null : `HTTP ${response.status}`,
      sslExpiresAt: await certFn(url),
    };
  } catch (error) {
    return {
      status: 'down',
      statusCode: null,
      responseTimeMs: null,
      error: describeError(error),
      sslExpiresAt: null,
    };
  }
}
