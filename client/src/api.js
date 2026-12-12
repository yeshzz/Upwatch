// All backend calls live here, with one place for error handling
async function request(path, options) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server');
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) throw new Error(data?.error ?? 'Cannot reach the server');
  return data;
}

export const api = {
  listSites: () => request('/sites'),
  addSite: (site) => request('/sites', { method: 'POST', body: JSON.stringify(site) }),
  deleteSite: (id) => request(`/sites/${id}`, { method: 'DELETE' }),
  checkNow: (id) => request(`/sites/${id}/check`, { method: 'POST' }),
  getHistory: (id) => request(`/sites/${id}/history`),
};
