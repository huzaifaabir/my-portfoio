// Public pages do not need Firebase. Load it only for authenticated admin requests.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// One request helper for the whole app.
// auth: true attaches the Firebase ID token. formData: send a multipart upload.
export async function request(path, { method = 'GET', body, formData, auth: needsAuth = false } = {}) {
  const headers = {};

  if (needsAuth) {
    const { auth } = await import('../firebase.js');
    const user = auth?.currentUser;
    if (!user) throw new ApiError('Please log in to continue.', 401);
    headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }

  let payload;
  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  let lastError;
  // A brief retry helps recover from transient network errors while the API wakes.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      res = await fetch(`${BASE}/api${path}`, { method, headers, body: payload });
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 700));
      }
    }
  }

  if (lastError) {
    throw new ApiError('The portfolio server is temporarily unavailable. Please try again in a moment.', 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message || `Something went wrong (error ${res.status}).`, res.status);
  }
  return data;
}

export const query = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) search.set(k, v);
  });
  const s = search.toString();
  return s ? `?${s}` : '';
};

// Turns stored image URLs into displayable URLs. Uploaded files are absolute URLs already.
export const imageSrc = (image) => image?.url || '';
