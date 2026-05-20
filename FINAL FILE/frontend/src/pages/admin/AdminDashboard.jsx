import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { getAllEmployees, getAllAttendance, getAllLeaves, getAllPayroll } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ employees: 0, presentToday: 0, pendingLeaves: 0, payrollRecords: 0 });
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const [empRes, attRes, leaveRes, payRes] = await Promise.all([
          getAllEmployees(),
          getAllAttendance({ date: today }),
          getAllLeaves({ status: 'Pending' }),
          getAllPayroll(),
        ]);
        setStats({
          employees: empRes.data.length,
          presentToday: attRes.data.length,
          pendingLeaves: leaveRes.data.length,
          payrollRecords: payRes.data.length,
        });
        setRecentEmployees(empRes.data.slice(0, 5));
        setRecentLeaves(leaveRes.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="app-layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>📊</span>
            <span className="topbar-title">Admin Dashboard</span>
          </div>
          <div className="topbar-right">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </div>

        <div className="page-container">
          <div className="page-header">
            <h1>Welcome back, {user.username || 'HR Admin'} 👋</h1>
            <p>Here's what's happening in your organization today.</p>
          </div>

          {loading ? (
            <div className="loading"><div className="spinner"></div></div>
          ) : (
            <>
              <div className="stats-grid">
                <div className="stat-card blue">
                  <div className="stat-icon">👥</div>
                  <div className="stat-number">{stats.employees}</div>
                  <div className="stat-label">Total Employees</div>
                </div>
                <div className="stat-card green">
                  <div className="stat-icon">✅</div>
                  <div className="stat-number">{stats.presentToday}</div>
                  <div className="stat-label">Present Today</div>
                </div>
                <div className="stat-card orange">
                  <div className="stat-icon">📝</div>
                  <div className="stat-number">{stats.pendingLeaves}</div>
                  <div className="stat-label">Pending Leaves</div>
                </div>
                <div className="stat-card purple">
                  <div className="stat-icon">💰</div>
                  <div className="stat-number">{stats.payrollRecords}</div>
                  <div className="stat-label">Payroll Records</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {/* Recent Employees */}
                <div className="card">
                  <div className="card-title">👥 Recent Employees</div>
                  {recentEmployees.length === 0 ? (
                    <div className="empty-state" style={{ padding: '20px 0' }}>
                      <p>No employees yet. <Link to="/admin/employees" style={{ color: 'var(--accent-light)' }}>Add one</Link></p>
                    </div>
                  ) : (
                    <div className="table-wrapper">
                      <table>
                        <thead><tr><th>Employee ID</th><th>Name</th><th>Department</th></tr></thead>
                        <tbody>
                          {recentEmployees.map(e => (
                            <tr key={e.emp_id}>
                              <td><span className="badge badge-info">{e.emp_id}</span></td>
                              <td>{e.name}</td>
                              <td>{e.department || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <Link to="/admin/employees" className="btn btn-outline btn-sm" style={{ marginTop: 12 }}>View All →</Link>
                </div>

                {/* Pending Leaves */}
                <div className="card">
                  <div className="card-title">📝 Pending Leave Requests</div>
                  {recentLeaves.length === 0 ? (
                    <div className="empty-state" style={{ padding: '20px 0' }}>
                      <p>No pending leave requests.</p>
                    </div>
                  ) : (
                    <div className="table-wrapper">
                      <table>
                        <thead><tr><th>Employee</th><th>From</th><th>To</th><th>Status</th></tr></thead>
                        <tbody>
                          {recentLeaves.map(l => (
                            <tr key={l.leave_id}>
                              <td>{l.name}</td>
                              <td>{new Date(l.from_date).toLocaleDateString()}</td>
                              <td>{new Date(l.to_date).toLocaleDateString()}</td>
                              <td><span className="badge badge-warning">{l.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <Link to="/admin/leaves" className="btn btn-outline btn-sm" style={{ marginTop: 12 }}>Manage Leaves →</Link>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="card" style={{ marginTop: 20 }}>
                <div className="card-title">⚡ Quick Actions</div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <Link to="/admin/employees" className="btn btn-primary">➕ Add Employee</Link>
                  <Link to="/admin/salary" className="btn btn-success">💰 Manage Payroll</Link>
                  <Link to="/admin/attendance" className="btn btn-warning">📅 View Attendance</Link>
                  <Link to="/admin/leaves" className="btn btn-outline">📋 Review Leaves</Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
