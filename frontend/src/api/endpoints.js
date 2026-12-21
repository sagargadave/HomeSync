import { api } from './client';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const dashboardApi = {
  getSummary: () => api.get('/dashboard/summary'),
};

export const inventoryApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/inventory${qs ? `?${qs}` : ''}`);
  },
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  consume: (id, data) => api.post(`/inventory/${id}/consume`, data),
  remove: (id) => api.del(`/inventory/${id}`),
};

export const expensesApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/expenses${qs ? `?${qs}` : ''}`);
  },
  analytics: (month) => api.get(`/expenses/analytics${month ? `?month=${month}` : ''}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  remove: (id) => api.del(`/expenses/${id}`),
  saveBudget: (data) => api.put('/expenses/budget', data),
};

export const shoppingApi = {
  list: (status = 'all') => api.get(`/shopping?status=${status}`),
  suggestions: () => api.get('/shopping/suggestions'),
  autoGenerate: () => api.post('/shopping/auto-generate', {}),
  create: (data) => api.post('/shopping', data),
  update: (id, data) => api.put(`/shopping/${id}`, data),
  remove: (id) => api.del(`/shopping/${id}`),
  clearPurchased: () => api.del('/shopping/purchased/clear'),
};

export const recipesApi = {
  context: () => api.get('/recipes/context'),
  recommend: (data) => api.post('/recipes/recommend', data),
  listSaved: () => api.get('/recipes/saved'),
  save: (data) => api.post('/recipes/saved', data),
  removeSaved: (id) => api.del(`/recipes/saved/${id}`),
};

export const remindersApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/reminders${qs ? `?${qs}` : ''}`);
  },
  sync: () => api.post('/reminders/sync', {}),
  create: (data) => api.post('/reminders', data),
  update: (id, data) => api.put(`/reminders/${id}`, data),
  remove: (id) => api.del(`/reminders/${id}`),
  logLpg: (data) => api.post('/reminders/lpg', data),
  removeLpg: (id) => api.del(`/reminders/lpg/${id}`),
};

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};
