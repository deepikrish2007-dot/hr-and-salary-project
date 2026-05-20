import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin, employeeLogin } from '../services/api';

const Login = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState('admin');
  const [form, setForm] = useState({ username: '', emp_id: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      let res;
      if (tab === 'admin') {
        res = await adminLogin({ username: form.username, password: form.password });
      } else {
        res = await employeeLogin({ emp_id: form.emp_id, password: form.password });
      }
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate(res.data.user.role === 'admin' ? '/admin' : '/employee');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-logo">
          <span className="logo-icon">🏢</span>
          <h1>HR Management System</h1>
          <p>Streamline your workforce operations</p>
        </div>

        <div className="login-card">
          <div className="login-tabs">
            <button className={`login-tab ${tab === 'admin' ? 'active' : ''}`} onClick={() => { setTab('admin'); setError(''); }}>
              👔 HR Admin
            </button>
            <button className={`login-tab ${tab === 'employee' ? 'active' : ''}`} onClick={() => { setTab('employee'); setError(''); }}>
              👤 Employee
            </button>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            {tab === 'admin' ? (
              <div className="form-group">
                <label className="form-label">Username</label>
                <input id="admin-username" name="username" type="text" className="form-control"
                  placeholder="Enter admin username" value={form.username} onChange={handleChange} required autoFocus />
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">Employee ID</label>
                <input id="emp-id" name="emp_id" type="text" className="form-control"
                  placeholder="Enter your Employee ID" value={form.emp_id} onChange={handleChange} required autoFocus />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Password</label>
              <input id="login-password" name="password" type="password" className="form-control"
                placeholder="Enter your password" value={form.password} onChange={handleChange} required />
            </div>

            <button id="login-btn" type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? '⏳ Signing in...' : `🔐 Sign In as ${tab === 'admin' ? 'HR Admin' : 'Employee'}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
