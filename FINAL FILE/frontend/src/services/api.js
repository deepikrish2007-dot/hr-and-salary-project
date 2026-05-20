import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally - redirect to login
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const adminLogin = (data) => API.post('/auth/admin/login', data);
export const employeeLogin = (data) => API.post('/auth/employee/login', data);

// Employees
export const getAllEmployees = () => API.get('/employees');
export const getEmployee = (emp_id) => API.get(`/employees/${emp_id}`);
export const getMyProfile = () => API.get('/employees/profile');
export const addEmployee = (data) => API.post('/employees', data);
export const updateEmployee = (emp_id, data) => API.put(`/employees/${emp_id}`, data);
export const deleteEmployee = (emp_id) => API.delete(`/employees/${emp_id}`);

// Payroll
export const getAllPayroll = () => API.get('/payroll');
export const getMyPayroll = () => API.get('/payroll/my');
export const getEmployeePayroll = (emp_id) => API.get(`/payroll/employee/${emp_id}`);
export const addPayroll = (data) => API.post('/payroll', data);
export const updatePayroll = (id, data) => API.put(`/payroll/${id}`, data);
export const deletePayroll = (id) => API.delete(`/payroll/${id}`);
export const downloadPayslip = (payroll_id) =>
  API.get(`/payroll/payslip/${payroll_id}`, { responseType: 'blob' });

// Attendance
export const markAttendance = () => API.post('/attendance/mark');
export const getMyAttendance = () => API.get('/attendance/my');
export const checkTodayAttendance = () => API.get('/attendance/today');
export const getAllAttendance = (params) => API.get('/attendance/all', { params });
export const getAttendanceSummary = (params) => API.get('/attendance/summary', { params });

// Leave
export const applyLeave = (data) => API.post('/leave/apply', data);
export const getMyLeaves = () => API.get('/leave/my');
export const getAllLeaves = (params) => API.get('/leave/all', { params });
export const updateLeaveStatus = (leave_id, status) => API.put(`/leave/${leave_id}/status`, { status });
export const downloadLeaveReceipt = (leave_id) =>
  API.get(`/leave/receipt/${leave_id}`, { responseType: 'blob' });

export default API;
