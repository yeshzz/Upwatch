import test from 'node:test';
import assert from 'node:assert/strict';
import { checkUrl } from '../src/services/checker.js';

const guard = async () => {};
const respondWith = (status) => async () => new Response(null, { status });
const failWith = (error) => async () => {
  throw error;
};
const expiry = new Date('2027-01-01');
const certFn = async () => expiry;
const check = (fetchFn) => checkUrl('https://example.com', { fetchFn, guard, certFn });

test('200 and redirects are up', async () => {
  for (const code of [200, 301]) {
    const result = await check(respondWith(code));
    assert.equal(result.status, 'up');
    assert.equal(result.statusCode, code);
    assert.ok(result.responseTimeMs >= 0);
    assert.equal(result.sslExpiresAt, expiry);
  }
});

test('403 and 500 are down', async () => {
  for (const code of [403, 500]) {
    const result = await check(respondWith(code));
    assert.equal(result.status, 'down');
    assert.equal(result.error, `HTTP ${code}`);
  }
});

test('timeout is reported', async () => {
  const error = Object.assign(new Error('slow'), { name: 'TimeoutError' });
  assert.equal((await check(failWith(error))).error, 'Request timed out');
});

test('unknown domain is reported', async () => {
  const error = new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } });
  assert.equal((await check(failWith(error))).error, 'Domain not found');
});
