import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { getAllAttendance, getAttendanceSummary, getAllEmployees } from '../../services/api';

const AdminAttendance = () => {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('records');
  const [filters, setFilters] = useState({ emp_id: '', date: '', month: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [attRes, sumRes, empRes] = await Promise.all([
        getAllAttendance(filters),
        getAttendanceSummary({ month: filters.month }),
        getAllEmployees(),
      ]);
      setRecords(attRes.data);
      setSummary(sumRes.data);
      setEmployees(empRes.data);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const applyFilters = () => fetchData();

  const resetFilters = () => {
    setFilters({ emp_id: '', date: '', month: '' });
    setTimeout(fetchData, 100);
  };

  const statusBadge = (status) => {
    if (status === 'Present') return <span className="badge badge-success">✅ Present</span>;
    if (status === 'Late') return <span className="badge badge-warning">⏰ Late</span>;
    return <span className="badge badge-danger">❌ Absent</span>;
  };

  return (
    <div className="app-layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>📅</span>
            <span className="topbar-title">Attendance Management</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className={`btn btn-sm ${tab === 'records' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('records')}>📋 Records</button>
            <button className={`btn btn-sm ${tab === 'summary' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('summary')}>📊 Summary</button>
          </div>
        </div>

        <div className="page-container">
          {/* Filters */}
          <div className="filters-bar">
            <div className="form-group">
              <label className="form-label">Employee</label>
              <select className="form-control" value={filters.emp_id} onChange={e => setFilters({ ...filters, emp_id: e.target.value })}>
                <option value="">All Employees</option>
                {employees.map(e => <option key={e.emp_id} value={e.emp_id}>{e.name} ({e.emp_id})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" className="form-control" value={filters.date} onChange={e => setFilters({ ...filters, date: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Month</label>
              <input type="month" className="form-control" value={filters.month} onChange={e => setFilters({ ...filters, month: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 8, alignSelf: 'flex-end' }}>
              <button className="btn btn-primary btn-sm" onClick={applyFilters}>🔍 Apply</button>
              <button className="btn btn-outline btn-sm" onClick={resetFilters}>↺ Reset</button>
            </div>
          </div>

          {/* Records Tab */}
          {tab === 'records' && (
            <div className="card" style={{ padding: 0 }}>
              {loading ? <div className="loading"><div className="spinner"></div></div> :
                records.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">📅</div>
                    <h3>No Attendance Records</h3>
                    <p>No records match your filters.</p>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>Emp ID</th><th>Name</th><th>Department</th><th>Date</th><th>Check-In Time</th><th>Status</th></tr></thead>
                      <tbody>
                        {records.map(r => (
                          <tr key={r.attendance_id}>
                            <td><span className="badge badge-info">{r.emp_id}</span></td>
                            <td><strong>{r.name}</strong></td>
                            <td>{r.department || '—'}</td>
                            <td>{new Date(r.date).toLocaleDateString('en-IN')}</td>
                            <td>{r.check_in_time || '—'}</td>
                            <td>{statusBadge(r.status)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
            </div>
          )}

          {/* Summary Tab */}
          {tab === 'summary' && (
            <div className="card" style={{ padding: 0 }}>
              {loading ? <div className="loading"><div className="spinner"></div></div> :
                summary.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">📊</div>
                    <h3>No Summary Data</h3>
                    <p>Select a month to view attendance summary.</p>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>Emp ID</th><th>Name</th><th>Department</th><th>Total Days</th><th>Present</th><th>Late</th><th>Absent</th><th>Attendance %</th></tr></thead>
                      <tbody>
                        {summary.map(s => (
                          <tr key={s.emp_id}>
                            <td><span className="badge badge-info">{s.emp_id}</span></td>
                            <td><strong>{s.name}</strong></td>
                            <td>{s.department || '—'}</td>
                            <td>{s.total_days}</td>
                            <td><span style={{ color: '#69f0ae', fontWeight: 600 }}>{s.present_days}</span></td>
                            <td><span style={{ color: '#ffca28', fontWeight: 600 }}>{s.late_days}</span></td>
                            <td><span style={{ color: '#ff5252', fontWeight: 600 }}>{s.absent_days}</span></td>
                            <td>
                              <span style={{ fontWeight: 700, color: s.present_days / s.total_days > 0.75 ? '#69f0ae' : '#ffca28' }}>
                                {((s.present_days / s.total_days) * 100).toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAttendance;
