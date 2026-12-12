import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';
import { HttpError } from './HttpError.js';

// Addresses that belong to this machine or a private network.
// Blocking them stops users from probing our own network (known as SSRF).
const privateRanges = new BlockList();
[
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16],
].forEach(([address, prefix]) => privateRanges.addSubnet(address, prefix, 'ipv4'));
privateRanges.addAddress('::', 'ipv6');
privateRanges.addAddress('::1', 'ipv6');
privateRanges.addSubnet('fc00::', 7, 'ipv6');
privateRanges.addSubnet('fe80::', 10, 'ipv6');

export function isPrivateAddress(address) {
  return privateRanges.check(address, isIP(address) === 6 ? 'ipv6' : 'ipv4');
}

/** Turns user input such as "example.com" into a full, valid http(s) URL. */
export function normalizeUrl(input) {
  if (typeof input !== 'string' || !input.trim()) throw new HttpError(400, 'URL is required');

  const text = input.trim();
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`;

  let url;
  try {
    url = new URL(withScheme);
  } catch {
    throw new HttpError(400, 'Enter a valid URL');
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new HttpError(400, 'Only http and https URLs are allowed');
  }
  if (url.username || url.password) {
    throw new HttpError(400, 'URLs containing a username or password are not allowed');
  }
  const isIPv6 = url.hostname.startsWith('[');
  const hasValidHostnameLabels = url.hostname.split('.').every((label) => label.length > 0);
  if (!isIPv6 && (!url.hostname.includes('.') || !hasValidHostnameLabels)) {
    throw new HttpError(400, 'Enter a public website address, such as example.com');
  }

  url.hash = '';
  return url.href;
}

/** Throws if the host is, or resolves to, a private address. */
export async function assertPublicHost(hostname) {
  const host = hostname.replace(/^\[|\]$/g, '');
  let addresses;
  if (isIP(host)) {
    addresses = [host];
  } else {
    try {
      addresses = (await lookup(host, { all: true })).map((entry) => entry.address);
    } catch {
      return; // Unknown domain: allowed, the check will report it as down
    }
  }
  if (addresses.some(isPrivateAddress)) {
    throw new HttpError(400, 'Private and local addresses are not allowed');
  }
}
