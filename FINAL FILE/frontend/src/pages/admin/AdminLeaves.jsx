import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { getAllLeaves, updateLeaveStatus, downloadLeaveReceipt, getAllEmployees } from '../../services/api';

const AdminLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', emp_id: '' });
  const [actionLoading, setActionLoading] = useState(null);
  const [viewLeave, setViewLeave] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [leaveRes, empRes] = await Promise.all([getAllLeaves(filters), getAllEmployees()]);
      setLeaves(leaveRes.data);
      setEmployees(empRes.data);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleStatusUpdate = async (leave_id, status) => {
    setActionLoading(leave_id + status);
    try {
      await updateLeaveStatus(leave_id, status);
      fetchData();
      if (viewLeave?.leave_id === leave_id) setViewLeave(null);
    } catch(err) { alert(err.response?.data?.message || 'Action failed.'); }
    finally { setActionLoading(null); }
  };

  const handleDownloadReceipt = async (leave) => {
    try {
      const res = await downloadLeaveReceipt(leave.leave_id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url;
      a.download = `leave_receipt_${leave.leave_id}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch(err) { alert('Failed to download. Only approved leaves can be downloaded.'); }
  };

  const statusBadge = (status) => {
    if (status === 'Approved') return <span className="badge badge-success">✅ Approved</span>;
    if (status === 'Rejected') return <span className="badge badge-danger">❌ Rejected</span>;
    return <span className="badge badge-warning">⏳ Pending</span>;
  };

  const calcDays = (from, to) => Math.ceil((new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24)) + 1;

  return (
    <div className="app-layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>📝</span>
            <span className="topbar-title">Leave Requests</span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="badge badge-warning">{leaves.filter(l => l.status === 'Pending').length} Pending</span>
          </div>
        </div>

        <div className="page-container">
          <div className="filters-bar">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Employee</label>
              <select className="form-control" value={filters.emp_id} onChange={e => setFilters({ ...filters, emp_id: e.target.value })}>
                <option value="">All Employees</option>
                {employees.map(e => <option key={e.emp_id} value={e.emp_id}>{e.name} ({e.emp_id})</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8, alignSelf: 'flex-end' }}>
              <button className="btn btn-primary btn-sm" onClick={fetchData}>🔍 Filter</button>
              <button className="btn btn-outline btn-sm" onClick={() => { setFilters({ status: '', emp_id: '' }); setTimeout(fetchData, 50); }}>↺ Reset</button>
            </div>
          </div>

          <div className="card" style={{ padding: 0 }}>
            {loading ? <div className="loading"><div className="spinner"></div></div> :
              leaves.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📝</div>
                  <h3>No Leave Requests</h3>
                  <p>No leave requests match the current filters.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead><tr>
                      <th>Leave ID</th><th>Employee</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Actions</th>
                    </tr></thead>
                    <tbody>
                      {leaves.map(l => (
                        <tr key={l.leave_id}>
                          <td><span className="badge badge-muted">#{l.leave_id}</span></td>
                          <td>
                            <strong>{l.name}</strong><br />
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{l.emp_id}</span>
                          </td>
                          <td>{new Date(l.from_date).toLocaleDateString('en-IN')}</td>
                          <td>{new Date(l.to_date).toLocaleDateString('en-IN')}</td>
                          <td><span className="badge badge-info">{calcDays(l.from_date, l.to_date)} days</span></td>
                          <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-muted)', fontSize: '0.85rem' }}
                            title={l.reason}>{l.reason}</td>
                          <td>{statusBadge(l.status)}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                              <button className="btn btn-outline btn-sm" onClick={() => setViewLeave(l)}>👁️</button>
                              {l.status === 'Pending' && (
                                <>
                                  <button className="btn btn-success btn-sm"
                                    disabled={actionLoading === l.leave_id + 'Approved'}
                                    onClick={() => handleStatusUpdate(l.leave_id, 'Approved')}>✅ Approve</button>
                                  <button className="btn btn-danger btn-sm"
                                    disabled={actionLoading === l.leave_id + 'Rejected'}
                                    onClick={() => handleStatusUpdate(l.leave_id, 'Rejected')}>❌ Reject</button>
                                </>
                              )}
                              {l.status === 'Approved' && (
                                <button className="btn btn-primary btn-sm" onClick={() => handleDownloadReceipt(l)}>⬇️ PDF</button>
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

      {/* View Leave Modal */}
      {viewLeave && (
        <div className="modal-overlay" onClick={() => setViewLeave(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">📝 Leave Request #{viewLeave.leave_id}</span>
              <button className="modal-close" onClick={() => setViewLeave(null)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div><label className="form-label">Employee</label><p style={{ color: 'var(--text)', fontWeight: 600 }}>{viewLeave.name}</p></div>
                <div><label className="form-label">Employee ID</label><p style={{ color: 'var(--text)' }}>{viewLeave.emp_id}</p></div>
                <div><label className="form-label">From Date</label><p style={{ color: 'var(--text)' }}>{new Date(viewLeave.from_date).toLocaleDateString('en-IN')}</p></div>
                <div><label className="form-label">To Date</label><p style={{ color: 'var(--text)' }}>{new Date(viewLeave.to_date).toLocaleDateString('en-IN')}</p></div>
                <div><label className="form-label">Total Days</label><p style={{ color: 'var(--accent-light)', fontWeight: 700 }}>{calcDays(viewLeave.from_date, viewLeave.to_date)} day(s)</p></div>
                <div><label className="form-label">Status</label><p>{statusBadge(viewLeave.status)}</p></div>
              </div>
              <div>
                <label className="form-label">Reason</label>
                <p style={{ color: 'var(--text)', lineHeight: 1.6 }}>{viewLeave.reason}</p>
              </div>
              {viewLeave.approved_by && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div><label className="form-label">Processed By</label><p style={{ color: 'var(--text)' }}>{viewLeave.approved_by}</p></div>
                  <div><label className="form-label">Processed On</label><p style={{ color: 'var(--text)' }}>{new Date(viewLeave.approval_date).toLocaleDateString('en-IN')}</p></div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              {viewLeave.status === 'Pending' && (
                <>
                  <button className="btn btn-danger" onClick={() => handleStatusUpdate(viewLeave.leave_id, 'Rejected')}>❌ Reject</button>
                  <button className="btn btn-success" onClick={() => handleStatusUpdate(viewLeave.leave_id, 'Approved')}>✅ Approve</button>
                </>
              )}
              {viewLeave.status === 'Approved' && (
                <button className="btn btn-primary" onClick={() => handleDownloadReceipt(viewLeave)}>⬇️ Download Receipt</button>
              )}
              <button className="btn btn-outline" onClick={() => setViewLeave(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLeaves;
