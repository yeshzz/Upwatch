import { useEffect, useState } from 'react';
import { api } from '../api.js';

const formatTime = (value) => new Date(value).toLocaleString();

function duration(start, end) {
  const seconds = Math.round((new Date(end) - new Date(start)) / 1000);
  return seconds < 60 ? `${seconds} s` : `${Math.round(seconds / 60)} min`;
}

export default function History({ siteId, lastCheckedAt }) {
  const [history, setHistory] = useState(null);
  const [error, setError] = useState('');

  // Reload whenever a new check has happened
  useEffect(() => {
    let cancelled = false;
    api.getHistory(siteId)
      .then((data) => {
        if (cancelled) return;
        setHistory(data);
        setError('');
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [siteId, lastCheckedAt]);

  if (error) return <p className="error">{error}</p>;
  if (!history) return <p>Loading history…</p>;

  return (
    <div className="history">
      <h3>Downtime</h3>
      {history.incidents.length === 0 && <p>No downtime recorded.</p>}
      <ul>
        {history.incidents.map((incident) => (
          <li key={incident._id}>
            {formatTime(incident.startedAt)}: {incident.reason},{' '}
            {incident.endedAt
              ? `lasted ${duration(incident.startedAt, incident.endedAt)}`
              : 'still down'}
          </li>
        ))}
      </ul>

      <h3>Recent checks</h3>
      <table>
        <thead>
          <tr><th>Time</th><th>Status</th><th>Response</th></tr>
        </thead>
        <tbody>
          {history.checks.map((check) => (
            <tr key={check._id}>
              <td>{formatTime(check.checkedAt)}</td>
              <td className={`${check.status}-text`}>{check.error ?? check.status}</td>
              <td>{check.responseTimeMs != null ? `${check.responseTimeMs} ms` : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
