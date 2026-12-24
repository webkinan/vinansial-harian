const API_BASE = '/api/transactions';

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || 'Terjadi kesalahan saat menghubungi server.');
  }
  return payload;
}

export function fetchTransactions(filters = {}) {
  const params = new URLSearchParams();
  if (filters.type && filters.type !== 'all') params.set('type', filters.type);
  if (filters.month) params.set('month', filters.month);
  if (filters.search) params.set('search', filters.search.trim());

  const query = params.toString();
  return request(query ? `${API_BASE}?${query}` : API_BASE);
}

export function createTransaction(data) {
  return request(API_BASE, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTransaction(id, data) {
  return request(`${API_BASE}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteTransaction(id) {
  return request(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
}
