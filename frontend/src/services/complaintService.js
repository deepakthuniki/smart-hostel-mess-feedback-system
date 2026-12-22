import api from './api';

export const submitComplaint = async (payload) => {
  const { data } = await api.post('/complaints', payload);
  return data;
};

export const fetchMyComplaints = async () => {
  const { data } = await api.get('/complaints/my');
  return data;
};

export const fetchComplaintHistory = async (complaintId) => {
  const { data } = await api.get(`/complaints/${complaintId}/history`);
  return data;
};

export const fetchAllComplaints = async (params = {}) => {
  const { data } = await api.get('/complaints', { params });
  return data;
};

export const fetchStudentComplaints = async (userId) => {
  const { data } = await api.get(`/complaints/admin/students/${userId}/complaints`);
  return data;
};

export const updateComplaintStatus = async (payload) => {
  const { data } = await api.post('/complaints/update-status', payload);
  return data;
};
