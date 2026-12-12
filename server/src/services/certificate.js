import { isIP } from 'node:net';
import tls from 'node:tls';

const TIMEOUT_MS = 5000;

/**
 * Returns the date when an https site's SSL certificate expires, or null if it
 * cannot be read. Certificate verification stays on: an already expired
 * certificate makes the normal request fail, so the site shows as down.
 */
export function getCertificateExpiry(url) {
  const { protocol, hostname, port } = new URL(url);
  if (protocol !== 'https:') return Promise.resolve(null);

  const host = hostname.replace(/^\[|\]$/g, '');

  return new Promise((resolve) => {
    const socket = tls.connect({
      host,
      port: Number(port) || 443,
      servername: isIP(host) ? undefined : host, // tells the server which certificate to send
    });
    const finish = (result) => {
      clearTimeout(timer);
      socket.destroy();
      resolve(result);
    };
    const timer = setTimeout(() => finish(null), TIMEOUT_MS);

    socket.once('secureConnect', () => {
      const { valid_to: validTo } = socket.getPeerCertificate();
      finish(validTo ? new Date(validTo) : null);
    });
    socket.once('error', () => finish(null));
  });
}
