import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { getMyProfile, getMyAttendance, getMyLeaves, getMyPayroll, checkTodayAttendance, markAttendance } from '../../services/api';

const EmployeeDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [todayAtt, setTodayAtt] = useState({ marked: false, attendance: null });
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [recentPayroll, setRecentPayroll] = useState([]);
  const [attHistory, setAttHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAtt, setMarkingAtt] = useState(false);
  const [attMessage, setAttMessage] = useState('');
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [profRes, todayRes, leaveRes, payRes, attRes] = await Promise.all([
          getMyProfile(), checkTodayAttendance(), getMyLeaves(), getMyPayroll(), getMyAttendance()
        ]);
        setProfile(profRes.data);
        setTodayAtt(todayRes.data);
        setRecentLeaves(leaveRes.data.slice(0, 3));
        setRecentPayroll(payRes.data.slice(0, 3));
        setAttHistory(attRes.data.slice(0, 5));
      } catch(err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const handleMarkAttendance = async () => {
    setMarkingAtt(true); setAttMessage('');
    try {
      const res = await markAttendance();
      setTodayAtt({ marked: true, attendance: res.data });
      setAttMessage(`✅ Attendance marked as ${res.data.status}!`);
    } catch(err) {
      if (err.response?.status === 409) {
        setTodayAtt({ marked: true, attendance: err.response.data.attendance });
        setAttMessage('ℹ️ Attendance already marked for today.');
      } else {
        setAttMessage('❌ Failed to mark attendance.');
      }
    } finally { setMarkingAtt(false); }
  };

  const statusBadge = (status) => {
    if (status === 'Approved') return <span className="badge badge-success">✅ Approved</span>;
    if (status === 'Rejected') return <span className="badge badge-danger">❌ Rejected</span>;
    return <span className="badge badge-warning">⏳ Pending</span>;
  };

  if (loading) return (
    <div className="app-layout">
      <Sidebar role="employee" />
      <div className="main-content"><div className="loading"><div className="spinner"></div></div></div>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar role="employee" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>🏠</span>
            <span className="topbar-title">Employee Dashboard</span>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {time.toLocaleTimeString('en-IN')}
          </div>
        </div>

        <div className="page-container">
          {/* Welcome */}
          <div className="page-header">
            <h1>Hello, {profile?.name?.split(' ')[0]} 👋</h1>
            <p>{profile?.designation || 'Employee'} · {profile?.department || 'General'}</p>
          </div>

          {/* Attendance Card */}
          <div className="attendance-mark-card">
            <div className="time-display">{time.toLocaleTimeString('en-IN')}</div>
            <div className="date-display">{time.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
            {attMessage && <div className="alert alert-info" style={{ marginTop: 16 }}>{attMessage}</div>}
            {todayAtt.marked ? (
              <div className="attendance-marked-info" style={{ marginTop: 16 }}>
                <p style={{ color: '#69f0ae', fontWeight: 700, fontSize: '1.1rem' }}>✅ Attendance Marked!</p>
                <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                  Status: <strong>{todayAtt.attendance?.status}</strong> &nbsp;|&nbsp;
                  Check-in: <strong>{todayAtt.attendance?.check_in_time}</strong>
                </p>
              </div>
            ) : (
              <button className="btn btn-success btn-lg" style={{ marginTop: 16 }}
                onClick={handleMarkAttendance} disabled={markingAtt} id="mark-attendance-btn">
                {markingAtt ? '⏳ Marking...' : '✅ Mark Attendance'}
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Recent Leaves */}
            <div className="card">
              <div className="card-title">📝 My Recent Leaves</div>
              {recentLeaves.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No leave requests yet.</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {recentLeaves.map(l => (
                    <div key={l.leave_id} style={{ padding: '10px 14px', background: 'var(--bg-input)', borderRadius: 8, borderLeft: '3px solid var(--accent)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {new Date(l.from_date).toLocaleDateString()} — {new Date(l.to_date).toLocaleDateString()}
                        </span>
                        {statusBadge(l.status)}
                      </div>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text)' }}>{l.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Salary */}
            <div className="card">
              <div className="card-title">💰 Recent Payroll</div>
              {recentPayroll.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No payroll records yet.</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {recentPayroll.map(p => (
                    <div key={p.payroll_id} style={{ padding: '10px 14px', background: 'var(--bg-input)', borderRadius: 8, borderLeft: '3px solid #2e7d32' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{p.month_year || new Date(p.pay_date).toLocaleDateString()}</span>
                        <span style={{ color: '#69f0ae', fontWeight: 700 }}>₹{parseFloat(p.net_salary).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Attendance History */}
          <div className="card" style={{ marginTop: 20 }}>
            <div className="card-title">📅 Recent Attendance</div>
            {attHistory.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No attendance records yet.</p> : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Date</th><th>Check-In Time</th><th>Status</th></tr></thead>
                  <tbody>
                    {attHistory.map(a => (
                      <tr key={a.attendance_id}>
                        <td>{new Date(a.date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</td>
                        <td>{a.check_in_time || '—'}</td>
                        <td>
                          {a.status === 'Present' && <span className="badge badge-success">✅ Present</span>}
                          {a.status === 'Late' && <span className="badge badge-warning">⏰ Late</span>}
                          {a.status === 'Absent' && <span className="badge badge-danger">❌ Absent</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
