const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Erro HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  overview: () => request('/overview'),
  match: (params, signal) =>
    request('/match', {
      method: 'POST',
      body: JSON.stringify(params),
      signal,
    }),
  explain: (payload) =>
    request('/explain', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createReport: (payload) =>
    request('/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  confirmReport: (id) =>
    request(`/reports/${id}/confirm`, {
      method: 'POST',
    }),
  submitInterest: (propertyId, payload) =>
    request(`/properties/${propertyId}/interest`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  lookupCep: (cep) => request(`/cep/${cep}`),
  geocode: (q) => request(`/geocode?q=${encodeURIComponent(q)}`),
};
