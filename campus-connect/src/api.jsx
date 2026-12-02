const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/+$/, '');
export const ML_URL = (import.meta.env.VITE_ML_URL || 'http://localhost:8000').replace(/\/+$/, '');

// Token helpers
export const getToken = () => localStorage.getItem('campus_token');
export const saveToken = (token) => localStorage.setItem('campus_token', token);
export const clearToken = () => localStorage.removeItem('campus_token');

// Common API request wrapper
async function request(path, options = {}) {
  const token = getToken();

  const res = await fetch(API_URL + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text || 'Invalid server response' };
  }

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

// Events
export const getEvents = () => request('/events');
export const getEvent = (id) => request(`/events/${id}`);

export const createEvent = (event) =>
  request('/events', {
    method: 'POST',
    body: JSON.stringify(event),
  });

export const updateEvent = (id, event) =>
  request(`/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(event),
  });

export const deleteEvent = (id) =>
  request(`/events/${id}`, {
    method: 'DELETE',
  });

// RSVP
export const rsvpEvent = (id) =>
  request(`/events/${id}/rsvp`, { method: 'POST' });

export const cancelRsvp = (id) =>
  request(`/events/${id}/rsvp`, { method: 'DELETE' });

export const getMyRsvps = () => request('/users/me/rsvps');

// Authentication
export const registerUser = (data) =>
  request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const loginUser = (data) =>
  request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const getMe = () => request('/auth/me');
