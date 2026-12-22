import api from './api';

export const submitFeedback = async (payload) => {
  const { data } = await api.post('/feedback', payload);
  return data;
};

export const fetchMyFeedback = async () => {
  const { data } = await api.get('/feedback/my');
  return data;
};

export const fetchAllFeedback = async (params = {}) => {
  const { data } = await api.get('/feedback', { params });
  return data;
};
