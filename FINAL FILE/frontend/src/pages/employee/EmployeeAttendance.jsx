import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { getMyAttendance, checkTodayAttendance, markAttendance } from '../../services/api';

const EmployeeAttendance = () => {
  const [records, setRecords] = useState([]);
  const [todayAtt, setTodayAtt] = useState({ marked: false, attendance: null });
  const [loading, setLoading] = useState(true);
  const [markingAtt, setMarkingAtt] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    try {
      const [attRes, todayRes] = await Promise.all([getMyAttendance(), checkTodayAttendance()]);
      setRecords(attRes.data);
      setTodayAtt(todayRes.data);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleMark = async () => {
    setMarkingAtt(true); setMessage('');
    try {
      const res = await markAttendance();
      setTodayAtt({ marked: true, attendance: res.data });
      setMessage(`✅ Attendance marked as ${res.data.status} at ${res.data.check_in_time}`);
      setMessageType('success');
      fetchData();
    } catch(err) {
      if (err.response?.status === 409) {
        setTodayAtt({ marked: true, attendance: err.response.data.attendance });
        setMessage('ℹ️ Attendance already marked for today.');
        setMessageType('info');
      } else {
        setMessage('❌ Failed to mark attendance. Please try again.');
        setMessageType('error');
      }
    } finally { setMarkingAtt(false); }
  };

  const stats = {
    total: records.length,
    present: records.filter(r => r.status === 'Present').length,
    late: records.filter(r => r.status === 'Late').length,
    absent: records.filter(r => r.status === 'Absent').length,
  };

  const statusBadge = (status) => {
    if (status === 'Present') return <span className="badge badge-success">✅ Present</span>;
    if (status === 'Late') return <span className="badge badge-warning">⏰ Late</span>;
    return <span className="badge badge-danger">❌ Absent</span>;
  };

  return (
    <div className="app-layout">
      <Sidebar role="employee" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>📅</span>
            <span className="topbar-title">My Attendance</span>
          </div>
        </div>

        <div className="page-container">
          {/* Mark Attendance Card */}
          <div className="attendance-mark-card">
            <h2>📅 Daily Attendance</h2>
            <div className="time-display">{time.toLocaleTimeString('en-IN')}</div>
            <div className="date-display">
              {time.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            {message && (
              <div className={`alert alert-${messageType}`} style={{ marginTop: 16, textAlign: 'left' }}>{message}</div>
            )}
            {todayAtt.marked ? (
              <div className="attendance-marked-info">
                <p style={{ color: '#69f0ae', fontWeight: 700, fontSize: '1.1rem' }}>✅ You've marked your attendance today!</p>
                <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: '0.9rem' }}>
                  Status: <strong style={{ color: 'var(--text)' }}>{todayAtt.attendance?.status}</strong>
                  &nbsp;&nbsp;|&nbsp;&nbsp;
                  Time: <strong style={{ color: 'var(--text)' }}>{todayAtt.attendance?.check_in_time}</strong>
                </p>
              </div>
            ) : (
              <button id="mark-attendance-btn" className="btn btn-success btn-lg"
                style={{ marginTop: 20 }} onClick={handleMark} disabled={markingAtt}>
                {markingAtt ? '⏳ Marking...' : '✅ Mark Attendance Now'}
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            <div className="stat-card blue"><div className="stat-icon">📊</div><div className="stat-number">{stats.total}</div><div className="stat-label">Total Days</div></div>
            <div className="stat-card green"><div className="stat-icon">✅</div><div className="stat-number">{stats.present}</div><div className="stat-label">Present</div></div>
            <div className="stat-card orange"><div className="stat-icon">⏰</div><div className="stat-number">{stats.late}</div><div className="stat-label">Late</div></div>
            <div className="stat-card red"><div className="stat-icon">❌</div><div className="stat-number">{stats.absent}</div><div className="stat-label">Absent</div></div>
            <div className="stat-card purple">
              <div className="stat-icon">📈</div>
              <div className="stat-number">
                {stats.total > 0 ? ((stats.present / stats.total) * 100).toFixed(0) : 0}%
              </div>
              <div className="stat-label">Attendance Rate</div>
            </div>
          </div>

          {/* History Table */}
          <div className="card" style={{ padding: 0 }}>
            {loading ? <div className="loading"><div className="spinner"></div></div> :
              records.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📅</div>
                  <h3>No Attendance Records</h3>
                  <p>Your attendance history will appear here after you mark attendance.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>#</th><th>Date</th><th>Day</th><th>Check-In Time</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {records.map((r, i) => (
                        <tr key={r.attendance_id}>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{i + 1}</td>
                          <td>{new Date(r.date).toLocaleDateString('en-IN')}</td>
                          <td style={{ color: 'var(--text-muted)' }}>
                            {new Date(r.date).toLocaleDateString('en-IN', { weekday: 'long' })}
                          </td>
                          <td>{r.check_in_time || '—'}</td>
                          <td>{statusBadge(r.status)}</td>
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

export default EmployeeAttendance;
