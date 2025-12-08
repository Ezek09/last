import axios from 'axios';

// ----------------------------
// Axios instance
// ----------------------------
const api = axios.create({
  baseURL: 'http://192.168.1.57/api',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  }
});

// Attach token automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Log errors globally (optional)
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response || error);
    return Promise.reject(error);
  }
);

// ----------------------------
// Auth
// ----------------------------
export const registerUser = (data) => api.post('/register', data);
export const loginUser = (data) => api.post('/login', data);

// ----------------------------
// Users
// ----------------------------
export const getPendingUsers = () => api.get('/users/pending');
export const approveUser = (id) => api.put(`/users/${id}/approve`);
export const rejectUser = (id) => api.put(`/users/${id}/reject`);
export const getApprovedWorkers = () => api.get('/users/workers/approved');

// ----------------------------
// Activity Logs
// ----------------------------
export const getActivityLog = () => api.get('/activity-log');
export const exportActivityLog = () => api.get('/activity-log/export');

// ----------------------------
// Ponds & Nets
// ----------------------------
export const getAllPonds = () => api.get('/ponds/all');
export const getPonds = () => api.get('/ponds');
export const getAssignedPonds = (worker_id) => api.get(`/assigned-ponds?worker_id=${worker_id}`);
export const getPondStatus = (id) => api.get(`/ponds/${id}/status`);
export const createPond = (data) => api.post('/ponds', data);
export const updatePond = (id, data) => api.put(`/ponds/${id}`, data);
export const deletePond = (id) => api.delete(`/ponds/${id}`);

export const getNets = () => api.get('/nets');
export const createNet = (data) => api.post('/nets', data);
export const updateNet = (id, data) => api.put(`/nets/${id}`, data);
export const deleteNet = (id) => api.delete(`/nets/${id}`);

// ----------------------------
// Assignments
// ----------------------------
export const getAssignments = () => api.get('/assignments');
export const getAssignmentsByWorker = (user_id) => api.get(`/assignments/worker/${user_id}`);
export const createAssignment = (data) => api.post('/assignments', data);
export const updateAssignment = (id, data) => api.put(`/assignments/${id}`, data);
export const deleteAssignment = (id) => api.delete(`/assignments/${id}`);

// ----------------------------
// Harvest Logs
// ----------------------------
export const getHarvestLogs = () => api.get("/harvest-logs");
export const getHarvestLog = (id) => api.get(`/harvest-logs/${id}`);
export const createHarvestLog = (data) => api.post("/harvest-logs", data);
export const deleteHarvestLog = (id) => api.delete(`/harvest-logs/${id}`);
export const approveHarvestLog = (id) => api.put(`/harvest-logs/${id}/approve`);
export const rejectHarvestLog = (id) => api.put(`/harvest-logs/${id}/reject`);

// ----------------------------
// Transfers
// ----------------------------
export const getTransferLogs = () => api.get('/admin/transfers');
export const getPendingTransfers = () => api.get('/admin/transfers/pending');
export const approveTransfer = (id) => api.put(`/admin/transfers/${id}/approve`);
export const rejectTransfer = (id) => api.put(`/admin/transfers/${id}/reject`);
export const createTransferLog = (data) => api.post('/worker/transfers', data);
export const deleteTransferLog = (id) => api.delete(`/worker/transfers/${id}`);

// ----------------------------
// Stocking Logs
// ----------------------------
export const getStockingLogs = () => api.get('/stocking-logs');
export const createStockingLog = (data) => api.post('/stocking-logs', data);
export const deleteStockingLog = (id) => api.delete(`/stocking-logs/${id}`);
export const getStockingLogsByWorker = (pond_id, user_id) =>
  api.get(`/stocking-logs/${pond_id}/worker/${user_id}`);

// ----------------------------
// Pond Supplies
// ----------------------------
export const getPondSupplies = () => api.get('/pond-supplies');
export const createPondSupply = (data) => api.post('/pond-supplies', data);
export const updatePondSupplyStatus = (id, data) => api.put(`/pond-supplies/${id}`, data);

// ----------------------------
// Reports
// ----------------------------
export const getReports = () => api.get('/reports');
export const createReport = (data) => api.post('/reports', data);
export const updateReport = (id, data) => api.put(`/reports/${id}`, data);
export const deleteReport = (id) => api.delete(`/reports/${id}`);

// ----------------------------
// Tasks
// ----------------------------
export const getTasks = () => api.get('/tasks');
export const getTask = (id) => api.get(`/tasks/${id}`);
export const createTask = (data) => api.post('/tasks', data);
export const assignTaskToPond = (data) => api.post('/tasks/assign', data);
export const updateTaskStatus = (id, data) => api.put(`/tasks/${id}/status`, data);
export const getTasksForPondWorker = () => api.get('/tasks/ponds');

// ----------------------------
// Breeder Logs
// ----------------------------
export const getBreederLogs = () => api.get('/breederlogs');
export const createBreederLog = (data) => api.post('/breederlogs', data);
export const updateBreederLog = (id, data) => api.put(`/breederlogs/${id}`, data);
export const deleteBreederLog = (id) => api.delete(`/breederlogs/${id}`);

// ----------------------------
// Water Parameters
// ----------------------------
export const getWaterParameters = () => api.get('/water-parameters');
export const getWaterParameter = (id) => api.get(`/water-parameters/${id}`);
export const createWaterParameter = (data) => api.post('/water-parameters', data);

export default api;
