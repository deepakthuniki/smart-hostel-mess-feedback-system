import api from './api';

export const fetchMeals = async () => {
  const { data } = await api.get('/meals');
  return data;
};

export const fetchMenus = async (params = {}) => {
  const { data } = await api.get('/menu', { params });
  return data;
};

export const fetchTodayMenu = async () => {
  const { data } = await api.get('/menu/today');
  return data;
};

export const createMenu = async (payload) => {
  const { data } = await api.post('/menu', payload);
  return data;
};

export const updateMenu = async (menuId, payload) => {
  const { data } = await api.put(`/menu/${menuId}`, payload);
  return data;
};

export const deleteMenu = async (menuId) => {
  const { data } = await api.delete(`/menu/${menuId}`);
  return data;
};
