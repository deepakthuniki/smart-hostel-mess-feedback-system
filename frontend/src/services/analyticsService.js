import api from './api';

export const fetchAnalyticsSummary = async () => {
  const { data } = await api.get('/analytics/summary');
  return data;
};

export const fetchMealRatings = async () => {
  const { data } = await api.get('/analytics/meal-ratings');
  return data;
};

export const fetchWeeklyFeedback = async () => {
  const { data } = await api.get('/analytics/weekly-feedback');
  return data;
};

export const fetchComplaintStatusDistribution = async () => {
  const { data } = await api.get('/analytics/complaint-status');
  return data;
};

export const fetchRecurringComplaints = async () => {
  const { data } = await api.get('/complaints/analytics/recurring');
  return data;
};
