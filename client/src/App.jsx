import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import AddSiteForm from './components/AddSiteForm.jsx';
import SiteCard from './components/SiteCard.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import { isSslExpiring } from './utils/insights.js';

const REFRESH_MS = 5000;

export default function App() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const loadSites = useCallback(async () => {
    try {
      setSites(await api.listSites());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load once, then refresh regularly to show the scheduler's results
  useEffect(() => {
    loadSites();
    const timer = setInterval(loadSites, REFRESH_MS);
    return () => clearInterval(timer);
  }, [loadSites]);

  const query = search.trim().toLowerCase();
  const visible = sites.filter((site) => {
    const matchesText = `${site.name} ${site.url}`.toLowerCase().includes(query);
    const matchesFilter =
      filter === 'all' || (filter === 'ssl' ? isSslExpiring(site) : site.status === filter);
    return matchesText && matchesFilter;
  });

  return (
    <main>
      <header>
        <h1>UpWatch</h1>
        <p className="muted">Uptime, speed and SSL health in one place. Refreshes every 5 seconds.</p>
      </header>

      <SummaryCards sites={sites} />
      <AddSiteForm onAdded={loadSites} />

      {error && <p className="error" role="alert">{error}</p>}

      <div className="toolbar">
        <input type="search" aria-label="Search websites" placeholder="Search websites"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="up">Up</option>
          <option value="down">Down</option>
          <option value="ssl">SSL expiring</option>
        </select>
      </div>

      {loading && <p>Loading…</p>}
      {!loading && !error && sites.length === 0 && <p className="muted">No websites yet. Add one above.</p>}
      {sites.length > 0 && visible.length === 0 && <p className="muted">No websites match.</p>}

      <div className="grid">
        {visible.map((site) => (
          <SiteCard key={site._id} site={site} onChanged={loadSites} />
        ))}
      </div>
    </main>
  );
}
