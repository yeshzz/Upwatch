// Express 5 forwards errors from async functions to errorHandler automatically.
import mongoose from 'mongoose';
import { Site } from '../models/Site.js';
import { Check } from '../models/Check.js';
import { Incident } from '../models/Incident.js';
import { config } from '../config.js';
import { HttpError } from '../utils/HttpError.js';
import { normalizeUrl, assertPublicHost } from '../utils/url.js';
import { runCheck } from '../services/monitor.js';

async function findSite(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid site id');
  const site = await Site.findById(id);
  if (!site) throw new HttpError(404, 'Site not found');
  return site;
}

const RECENT_CHECKS = 30;

// Each site is sent with its latest checks, used for the health bar and graph
export async function listSites(req, res) {
  const sites = await Site.find().sort({ createdAt: -1 });
  const result = await Promise.all(
    sites.map(async (site) => {
      const recent = await Check.find({ site: site._id })
        .sort({ checkedAt: -1 })
        .limit(RECENT_CHECKS)
        .select('status responseTimeMs checkedAt');
      return { ...site.toObject(), recent: recent.reverse() }; // oldest first
    }),
  );
  res.json(result);
}

export async function createSite(req, res) {
  const { name, url } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()) throw new HttpError(400, 'Name is required');

  const cleanUrl = normalizeUrl(url);
  await assertPublicHost(new URL(cleanUrl).hostname);

  if ((await Site.countDocuments()) >= config.maxSites) {
    throw new HttpError(400, `You can monitor up to ${config.maxSites} sites`);
  }

  const site = await Site.create({ name, url: cleanUrl });
  // Check immediately so the user does not wait for the next scheduled run
  res.status(201).json((await runCheck(site)) ?? site);
}

export async function deleteSite(req, res) {
  const site = await findSite(req.params.id);
  await Promise.all([
    site.deleteOne(),
    Check.deleteMany({ site: site._id }),
    Incident.deleteMany({ site: site._id }),
  ]);
  res.status(204).end();
}

export async function checkNow(req, res) {
  const site = await findSite(req.params.id);
  const updated = await runCheck(site);
  if (!updated) throw new HttpError(404, 'Site not found');
  res.json(updated);
}

export async function getHistory(req, res) {
  const site = await findSite(req.params.id);
  const [checks, incidents] = await Promise.all([
    Check.find({ site: site._id }).sort({ checkedAt: -1 }).limit(20),
    Incident.find({ site: site._id }).sort({ startedAt: -1 }).limit(10),
  ]);
  res.json({ checks, incidents });
}
