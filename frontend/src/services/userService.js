import api from './api';

export const fetchCurrentProfile = async () => {
  const { data } = await api.get('/users/me');
  return data;
};

export const fetchAllUsers = async (params = {}) => {
  const { data } = await api.get('/users', { params });
  return data;
};
