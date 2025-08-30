const API_BASE_URL = 'http://localhost:8080';

async function request(endpoint, { method = 'GET', body, headers = {} } = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const opts = { method, headers: { 'Content-Type': 'application/json', ...headers } };
  if (body !== undefined) opts.body = JSON.stringify(body);

  try {
    const res = await fetch(url, opts);

    const ct = res.headers.get('content-type') || '';

    if (!res.ok) {
      let serverMessage = '요청 처리 중 오류가 발생했습니다.';
      try {
        serverMessage = ct.includes('application/json')
          ? (await res.json()).message ?? serverMessage
          : await res.text();
      } catch { /* ignore parse errors */ }
      throw new Error(serverMessage);
    }

    if (method === 'DELETE') return null;
    return ct.includes('application/json') ? await res.json() : null;
  } catch (e) {
    if (e.name === 'TypeError') throw new Error('네트워크 연결을 확인해줘.');
    throw e;
  }
}

export const booksApi = {
  getBooks() {
    return request('/api/books', { method: 'GET' });
  },
  getBook(id) {
    return request(`/api/books/${id}`, { method: 'GET' });
  },
  createBook(payload) {
    const body = { detailRequest: {}, ...payload };
    if (!('detailRequest' in body)) body.detailRequest = {};
    return request('/api/books', { method: 'POST', body });
  },
  updateBook(id, payload) {
    const body = { detailRequest: {}, ...payload };
    if (!('detailRequest' in body)) body.detailRequest = {};
    return request(`/api/books/${id}`, { method: 'PUT', body });
  },
  deleteBook(id) {
    return request(`/api/books/${id}`, { method: 'DELETE' });
  },
};
