import api from './api';

export const loginUser = async (credentials) => {
  const { data } = await api.post('/login', credentials);
  return data;
};

export const registerStudent = async (payload) => {
  const { data } = await api.post('/register', payload);
  return data;
};
