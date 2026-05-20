import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { getMyLeaves, downloadLeaveReceipt } from '../../services/api';

const LeaveStatusPage = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);
  const [viewLeave, setViewLeave] = useState(null);

  useEffect(() => {
    getMyLeaves()
      .then(res => setLeaves(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (leave) => {
    setDownloading(leave.leave_id);
    try {
      const res = await downloadLeaveReceipt(leave.leave_id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url;
      a.download = `leave_receipt_${leave.leave_id}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Download failed. Receipt only available for approved leaves.');
    } finally { setDownloading(null); }
  };

  const calcDays = (from, to) => Math.ceil((new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24)) + 1;

  const statusBadge = (status) => {
    if (status === 'Approved') return <span className="badge badge-success">✅ Approved</span>;
    if (status === 'Rejected') return <span className="badge badge-danger">❌ Rejected</span>;
    return <span className="badge badge-warning">⏳ Pending</span>;
  };

  const stats = {
    total: leaves.length,
    approved: leaves.filter(l => l.status === 'Approved').length,
    pending: leaves.filter(l => l.status === 'Pending').length,
    rejected: leaves.filter(l => l.status === 'Rejected').length,
  };

  return (
    <div className="app-layout">
      <Sidebar role="employee" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>🔔</span>
            <span className="topbar-title">Leave Status</span>
          </div>
        </div>

        <div className="page-container">
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            <div className="stat-card blue"><div className="stat-icon">📋</div><div className="stat-number">{stats.total}</div><div className="stat-label">Total Requests</div></div>
            <div className="stat-card green"><div className="stat-icon">✅</div><div className="stat-number">{stats.approved}</div><div className="stat-label">Approved</div></div>
            <div className="stat-card orange"><div className="stat-icon">⏳</div><div className="stat-number">{stats.pending}</div><div className="stat-label">Pending</div></div>
            <div className="stat-card red"><div className="stat-icon">❌</div><div className="stat-number">{stats.rejected}</div><div className="stat-label">Rejected</div></div>
          </div>

          <div className="card" style={{ padding: 0 }}>
            {loading ? <div className="loading"><div className="spinner"></div></div> :
              leaves.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📝</div>
                  <h3>No Leave Requests</h3>
                  <p>You haven't applied for any leaves yet.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Leave ID</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Applied On</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {leaves.map(l => (
                        <tr key={l.leave_id}>
                          <td><span className="badge badge-muted">#{l.leave_id}</span></td>
                          <td>{new Date(l.from_date).toLocaleDateString('en-IN')}</td>
                          <td>{new Date(l.to_date).toLocaleDateString('en-IN')}</td>
                          <td><span className="badge badge-info">{calcDays(l.from_date, l.to_date)}d</span></td>
                          <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-muted)', fontSize: '0.85rem' }} title={l.reason}>
                            {l.reason}
                          </td>
                          <td>{statusBadge(l.status)}</td>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(l.created_at).toLocaleDateString('en-IN')}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-outline btn-sm" onClick={() => setViewLeave(l)}>👁️ View</button>
                              {l.status === 'Approved' && (
                                <button className="btn btn-primary btn-sm"
                                  disabled={downloading === l.leave_id}
                                  onClick={() => handleDownload(l)}>
                                  {downloading === l.leave_id ? '⏳' : '⬇️ PDF'}
                                </button>
                              )}
                            </div>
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

      {/* Detail Modal */}
      {viewLeave && (
        <div className="modal-overlay" onClick={() => setViewLeave(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">📝 Leave Details #{viewLeave.leave_id}</span>
              <button className="modal-close" onClick={() => setViewLeave(null)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'center' }}>{statusBadge(viewLeave.status)}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ padding: 12, background: 'var(--bg-input)', borderRadius: 8 }}>
                  <label className="form-label">From Date</label>
                  <p style={{ color: 'var(--text)', fontWeight: 600 }}>{new Date(viewLeave.from_date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div style={{ padding: 12, background: 'var(--bg-input)', borderRadius: 8 }}>
                  <label className="form-label">To Date</label>
                  <p style={{ color: 'var(--text)', fontWeight: 600 }}>{new Date(viewLeave.to_date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
              </div>
              <div style={{ padding: 12, background: 'var(--bg-input)', borderRadius: 8 }}>
                <label className="form-label">Duration</label>
                <p style={{ color: 'var(--accent-light)', fontWeight: 700, fontSize: '1.1rem' }}>{calcDays(viewLeave.from_date, viewLeave.to_date)} day(s)</p>
              </div>
              <div style={{ padding: 12, background: 'var(--bg-input)', borderRadius: 8 }}>
                <label className="form-label">Reason</label>
                <p style={{ color: 'var(--text)', lineHeight: 1.6 }}>{viewLeave.reason}</p>
              </div>
              {viewLeave.approved_by && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ padding: 12, background: 'var(--bg-input)', borderRadius: 8 }}>
                    <label className="form-label">Processed By</label>
                    <p style={{ color: 'var(--text)' }}>{viewLeave.approved_by}</p>
                  </div>
                  <div style={{ padding: 12, background: 'var(--bg-input)', borderRadius: 8 }}>
                    <label className="form-label">Processed On</label>
                    <p style={{ color: 'var(--text)' }}>{new Date(viewLeave.approval_date).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              {viewLeave.status === 'Approved' && (
                <button className="btn btn-primary" onClick={() => { handleDownload(viewLeave); setViewLeave(null); }}>
                  ⬇️ Download Receipt PDF
                </button>
              )}
              <button className="btn btn-outline" onClick={() => setViewLeave(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaveStatusPage;
