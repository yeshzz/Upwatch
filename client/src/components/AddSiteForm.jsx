import { useState } from 'react';
import { api } from '../api.js';

export default function AddSiteForm({ onAdded }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.addSite({ name, url });
      setName('');
      setUrl('');
      await onAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card add-form" onSubmit={handleSubmit}>
      <input aria-label="Website name" placeholder="Name, e.g. Google" value={name} maxLength={60} required
        onChange={(e) => setName(e.target.value)} />
      <input aria-label="Website URL" placeholder="Address, e.g. google.com" value={url} maxLength={500} required
        onChange={(e) => setUrl(e.target.value)} />
      <button disabled={saving}>{saving ? 'Checking…' : 'Add website'}</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
