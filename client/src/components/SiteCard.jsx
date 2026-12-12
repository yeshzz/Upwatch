import { useState } from 'react';
import { api } from '../api.js';
import { daysUntil, isSslExpiring, suggestFix, uptimePercent } from '../utils/insights.js';
import HealthBar from './HealthBar.jsx';
import History from './History.jsx';
import Sparkline from './Sparkline.jsx';

export default function SiteCard({ site, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState('');

  const recent = site.recent ?? [];
  const uptime = uptimePercent(recent);
  const sslDays = daysUntil(site.sslExpiresAt);

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleDelete() {
    if (window.confirm(`Delete "${site.name}" and its history?`)) {
      run(() => api.deleteSite(site._id));
    }
  }

  return (
    <article className={`card site ${site.status}`}>
      <div className="card-top">
        <div className="card-title">
          <h2>{site.name}</h2>
          <a href={site.url} target="_blank" rel="noreferrer">{site.url}</a>
        </div>
        <span className={`badge ${site.status}`}>{site.status.toUpperCase()}</span>
      </div>

      <dl className="metrics">
        <div><dt>Uptime</dt><dd>{uptime === null ? '-' : `${uptime}%`}</dd></div>
        <div><dt>Response</dt><dd>{site.responseTimeMs != null ? `${site.responseTimeMs} ms` : '-'}</dd></div>
        <div>
          <dt>SSL expires</dt>
          <dd className={isSslExpiring(site) ? 'warn' : ''}>
            {sslDays === null ? '-' : `in ${sslDays} days`}
          </dd>
        </div>
      </dl>

      <HealthBar checks={recent} />
      <Sparkline checks={recent} />

      {site.error && (
        <div className="tip">
          <strong>{site.error}</strong>
          <span>{suggestFix(site.error)}</span>
        </div>
      )}
      {isSslExpiring(site) && (
        <div className="tip warning">
          <strong>Certificate expires soon</strong>
          <span>Renew the SSL certificate before visitors see a security warning.</span>
        </div>
      )}

      <div className="actions">
        <button disabled={busy} onClick={() => run(() => api.checkNow(site._id))}>
          {busy ? 'Working…' : 'Check now'}
        </button>
        <button className="secondary" onClick={() => setShowHistory((value) => !value)}>
          {showHistory ? 'Hide history' : 'History'}
        </button>
        <button className="danger" disabled={busy} onClick={handleDelete}>Delete</button>
        <span className="muted small checked-at">
          {site.lastCheckedAt
            ? `Checked ${new Date(site.lastCheckedAt).toLocaleTimeString()}`
            : 'Not checked yet'}
        </span>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {showHistory && <History siteId={site._id} lastCheckedAt={site.lastCheckedAt} />}
    </article>
  );
}
