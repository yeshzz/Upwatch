// Uses a temporary in-memory MongoDB, so your real data is never touched.
// The first run downloads a MongoDB binary and can take a few minutes.
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Site } from '../src/models/Site.js';
import { Check } from '../src/models/Check.js';
import { Incident } from '../src/models/Incident.js';
import { runCheck } from '../src/services/monitor.js';

let database;
const app = createApp();
const down = async () => ({ status: 'down', statusCode: 500, responseTimeMs: 20, error: 'HTTP 500' });
const up = async () => ({ status: 'up', statusCode: 200, responseTimeMs: 15, error: null });

before(async () => {
  database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri());
  await Site.init(); // make sure the unique index exists
}, { timeout: 300_000 });

after(async () => {
  await mongoose.disconnect();
  await database?.stop();
});

beforeEach(async () => {
  await Promise.all([Site.deleteMany({}), Check.deleteMany({}), Incident.deleteMany({})]);
});

const createSite = () => Site.create({ name: 'Example', url: 'https://example.com/' });

test('lists saved sites', async () => {
  await createSite();
  const res = await request(app).get('/api/sites').expect(200);
  assert.equal(res.body.length, 1);
  assert.equal(res.body[0].status, 'pending');
});

test('validates input', async () => {
  await request(app).post('/api/sites').send({ url: 'example.com' }).expect(400);
  await request(app).post('/api/sites').send({ name: 'Local', url: 'http://127.0.0.1' }).expect(400);
  await request(app).post('/api/sites').expect(400);
});

test('rejects bad JSON, bad ids and unknown routes', async () => {
  await request(app).post('/api/sites').set('Content-Type', 'application/json').send('{oops').expect(400);
  await request(app).delete('/api/sites/123').expect(400);
  await request(app).get(`/api/sites/${new mongoose.Types.ObjectId()}/history`).expect(404);
  await request(app).get('/api/nothing').expect(404);
});

test('adds a site, then refuses a duplicate', async () => {
  // A public IP address, so no DNS lookup is needed. The check itself may be up or down.
  const body = { name: 'Public IP', url: 'http://93.184.215.14' };
  const res = await request(app).post('/api/sites').send(body).expect(201);
  assert.ok(['up', 'down'].includes(res.body.status));
  await request(app).post('/api/sites').send(body).expect(409);
});

test('opens one incident while down and closes it on recovery', async () => {
  const site = await createSite();
  await runCheck(site, down);
  await runCheck(site, down);
  assert.equal(await Incident.countDocuments({ endedAt: null }), 1);

  await runCheck(site, up);
  const res = await request(app).get(`/api/sites/${site.id}/history`).expect(200);
  assert.equal(res.body.checks.length, 3);
  assert.equal(res.body.incidents.length, 1);
  assert.ok(res.body.incidents[0].endedAt);
});

test('deleting a site removes its history', async () => {
  const site = await createSite();
  await runCheck(site, down);
  await request(app).delete(`/api/sites/${site.id}`).expect(204);
  assert.equal(await Check.countDocuments(), 0);
  assert.equal(await Incident.countDocuments(), 0);
});
