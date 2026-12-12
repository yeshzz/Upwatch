import { Site } from '../models/Site.js';
import { Check } from '../models/Check.js';
import { Incident } from '../models/Incident.js';
import { checkUrl } from './checker.js';

// Checks currently in progress, so "Check now" and the scheduler never run the same site twice
const running = new Map();

async function performCheck(site, check) {
  const result = await check(site.url);
  const checkedAt = new Date();

  const updated = await Site.findByIdAndUpdate(
    site._id,
    { ...result, lastCheckedAt: checkedAt },
    { returnDocument: 'after' },
  );
  if (!updated) return null; // deleted while we were checking

  await Check.create({ site: site._id, ...result, checkedAt });

  const open = await Incident.findOne({ site: site._id, endedAt: null });
  if (result.status === 'down' && !open) {
    await Incident.create({ site: site._id, reason: result.error, startedAt: checkedAt });
  } else if (result.status === 'up' && open) {
    open.endedAt = checkedAt;
    await open.save();
  }
  return updated;
}

export function runCheck(site, check = checkUrl) {
  const id = String(site._id);
  if (!running.has(id)) {
    running.set(id, performCheck(site, check).finally(() => running.delete(id)));
  }
  return running.get(id);
}

/** Checks every site, waits, then repeats. Returns a function that stops it. */
export function startMonitor(intervalMs) {
  let timer;
  let stopped = false;

  async function cycle() {
    try {
      const sites = await Site.find();
      const results = await Promise.allSettled(sites.map((site) => runCheck(site)));
      results
        .filter((r) => r.status === 'rejected')
        .forEach((r) => console.error('Check failed:', r.reason.message));
    } catch (error) {
      console.error('Monitor cycle failed:', error.message);
    }
    // setTimeout after each cycle (not setInterval) means cycles can never overlap
    if (!stopped) timer = setTimeout(cycle, intervalMs);
  }

  cycle();
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}
