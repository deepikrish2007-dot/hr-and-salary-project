import { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { applyLeave } from '../../services/api';

const LeaveRequestPage = () => {
  const [form, setForm] = useState({ from_date: '', to_date: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [leaveId, setLeaveId] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage('');
  };

  const calcDays = () => {
    if (!form.from_date || !form.to_date) return 0;
    const diff = new Date(form.to_date) - new Date(form.from_date);
    return diff < 0 ? 0 : Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (new Date(form.to_date) < new Date(form.from_date)) {
      setMessage('❌ To date cannot be before From date.'); setMessageType('error'); return;
    }
    setSubmitting(true); setMessage('');
    try {
      const res = await applyLeave(form);
      setMessage(`✅ Leave request submitted successfully! (ID: #${res.data.leave_id})`);
      setMessageType('success');
      setLeaveId(res.data.leave_id);
      setForm({ from_date: '', to_date: '', reason: '' });
    } catch(err) {
      setMessage(err.response?.data?.message || '❌ Failed to submit leave request.');
      setMessageType('error');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="app-layout">
      <Sidebar role="employee" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>📝</span>
            <span className="topbar-title">Apply for Leave</span>
          </div>
        </div>

        <div className="page-container">
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <div className="page-header">
              <h1>📝 Leave Application</h1>
              <p>Fill in the details below to submit your leave request.</p>
            </div>

            {message && (
              <div className={`alert alert-${messageType}`}>{message}</div>
            )}

            <div className="card">
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">From Date *</label>
                    <input id="from-date" name="from_date" type="date" className="form-control"
                      value={form.from_date} onChange={handleChange} required
                      min={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">To Date *</label>
                    <input id="to-date" name="to_date" type="date" className="form-control"
                      value={form.to_date} onChange={handleChange} required
                      min={form.from_date || new Date().toISOString().split('T')[0]} />
                  </div>
                </div>

                {calcDays() > 0 && (
                  <div className="alert alert-info" style={{ marginBottom: 16 }}>
                    📅 Duration: <strong>{calcDays()} day(s)</strong>
                    {calcDays() > 1 && ` (${new Date(form.from_date).toLocaleDateString('en-IN')} to ${new Date(form.to_date).toLocaleDateString('en-IN')})`}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Reason for Leave *</label>
                  <textarea id="leave-reason" name="reason" className="form-control"
                    value={form.reason} onChange={handleChange} required
                    rows={5} placeholder="Please provide a detailed reason for your leave request..."
                    style={{ resize: 'vertical' }} />
                </div>

                <div style={{ background: 'var(--bg-input)', borderRadius: 8, padding: '16px', marginBottom: 20, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <p style={{ marginBottom: 6, fontWeight: 600, color: 'var(--text)' }}>📌 Leave Policy Reminders:</p>
                  <ul style={{ paddingLeft: 20, lineHeight: 1.8 }}>
                    <li>Requests must be submitted at least 1 day in advance.</li>
                    <li>Leave approval is subject to HR discretion.</li>
                    <li>Download receipt only after approval.</li>
                  </ul>
                </div>

                <button id="submit-leave-btn" type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                  {submitting ? '⏳ Submitting...' : '📤 Submit Leave Request'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveRequestPage;
