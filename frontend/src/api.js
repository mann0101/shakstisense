import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getCurrentReading = async () => {
  const response = await api.get('/api/sim/readings');
  return response.data;
};

export const getHistory = async (minutes = 60) => {
  const response = await api.get(`/api/sim/history?minutes=${minutes}`);
  return response.data.readings || [];
};

export const getCostAnalytics = async (range = '24h') => {
  const response = await api.get(`/api/analytics/cost?range=${range}`);
  return response.data;
};

export const getAlerts = async (resolved = null, alertType = null, limit = 50, offset = 0) => {
  const params = new URLSearchParams();
  if (resolved !== null) params.append('resolved', resolved);
  if (alertType) params.append('alert_type', alertType);
  params.append('limit', limit);
  params.append('offset', offset);
  const response = await api.get(`/api/alerts?${params}`);
  return response.data?.alerts || response.data || [];
};

export const triggerMockDropout = async () => {
  const response = await api.post('/api/alerts/mock-drop');
  return response.data;
};

export const resolveAlert = async (alertId) => {
  const response = await api.post(`/api/alerts/${alertId}/resolve`);
  return response.data;
};

export const acknowledgeAlert = async (alertId) => {
  const response = await api.post(`/api/alerts/${alertId}/ack`);
  return response.data;
};

export const getDevices = async () => {
  const response = await api.get('/api/devices');
  return response.data;
};

export const createDevice = async (device) => {
  const response = await api.post('/api/devices', device);
  return response.data;
};

export const updateDevice = async (id, device) => {
  const response = await api.put(`/api/devices/${id}`, device);
  return response.data;
};

export const simulateDevice = async (deviceId) => {
  const response = await api.post(`/api/devices/${deviceId}/simulate`);
  return response.data;
};

export const getProductionAnalytics = async (start, end, groupBy = 'hour') => {
  const params = new URLSearchParams({ group_by: groupBy });
  if (start) params.append('start', start);
  if (end) params.append('end', end);
  const response = await api.get(`/api/analytics/production?${params}`);
  return response.data;
};

export const getConsumptionAnalytics = async (start, end, groupBy = 'hour') => {
  const params = new URLSearchParams({ group_by: groupBy });
  if (start) params.append('start', start);
  if (end) params.append('end', end);
  const response = await api.get(`/api/analytics/consumption?${params}`);
  return response.data;
};

export const getSolarPrediction = async (hours = 24) => {
  const params = new URLSearchParams({ hours: hours.toString() });
  const response = await api.get(`/api/prediction/solar?${params}`);
  return response.data;
};

// Alias for backward compatibility
export const getForecast = getSolarPrediction;

export const retrainPredictionModel = async () => {
  const response = await api.post('/api/prediction/retrain');
  return response.data;
};

export default api;

