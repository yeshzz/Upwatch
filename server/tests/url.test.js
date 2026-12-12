import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUrl, isPrivateAddress, assertPublicHost } from '../src/utils/url.js';

test('adds https:// when the scheme is missing', () => {
  assert.equal(normalizeUrl('  example.com '), 'https://example.com/');
});

test('keeps an http URL and removes the #fragment', () => {
  assert.equal(normalizeUrl('http://example.com/a#top'), 'http://example.com/a');
});

test('rejects invalid input', () => {
  for (const bad of ['', '   ', 'ftp://example.com', 'localhost:3000', 'hello', 'http://u:p@example.com', '.com', 5]) {
    assert.throws(() => normalizeUrl(bad), { status: 400 }, String(bad));
  }
});

test('recognises private addresses', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.1.1', '169.254.169.254', '::1', '::ffff:127.0.0.1']) {
    assert.equal(isPrivateAddress(ip), true, ip);
  }
  assert.equal(isPrivateAddress('8.8.8.8'), false);
});

test('blocks a private host', async () => {
  await assert.rejects(assertPublicHost('127.0.0.1'), { status: 400 });
  await assert.rejects(assertPublicHost('[::1]'), { status: 400 });
});
