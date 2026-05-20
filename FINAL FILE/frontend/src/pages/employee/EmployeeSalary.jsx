import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { getMyPayroll, downloadPayslip } from '../../services/api';

const EmployeeSalary = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);
  const [viewRecord, setViewRecord] = useState(null);

  useEffect(() => {
    getMyPayroll()
      .then(res => setRecords(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (record) => {
    setDownloading(record.payroll_id);
    try {
      const res = await downloadPayslip(record.payroll_id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url;
      a.download = `payslip_${record.month_year || record.pay_date}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch { alert('Failed to download payslip.'); }
    finally { setDownloading(null); }
  };

  const totalEarned = records.reduce((sum, r) => sum + parseFloat(r.net_salary || 0), 0);
  const latest = records[0];

  return (
    <div className="app-layout">
      <Sidebar role="employee" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>💰</span>
            <span className="topbar-title">My Salary</span>
          </div>
        </div>

        <div className="page-container">
          {/* Summary Cards */}
          {!loading && records.length > 0 && (
            <div className="stats-grid" style={{ marginBottom: 24 }}>
              <div className="stat-card green">
                <div className="stat-icon">💰</div>
                <div className="stat-number" style={{ fontSize: '1.3rem' }}>₹{parseFloat(latest?.net_salary || 0).toLocaleString()}</div>
                <div className="stat-label">Latest Net Salary</div>
              </div>
              <div className="stat-card blue">
                <div className="stat-icon">📊</div>
                <div className="stat-number">{records.length}</div>
                <div className="stat-label">Payslips</div>
              </div>
              <div className="stat-card purple">
                <div className="stat-icon">💵</div>
                <div className="stat-number" style={{ fontSize: '1.3rem' }}>₹{totalEarned.toLocaleString()}</div>
                <div className="stat-label">Total Earned</div>
              </div>
              <div className="stat-card orange">
                <div className="stat-icon">📅</div>
                <div className="stat-number" style={{ fontSize: '1rem' }}>{latest?.month_year || 'N/A'}</div>
                <div className="stat-label">Last Pay Period</div>
              </div>
            </div>
          )}

          <div className="card" style={{ padding: 0 }}>
            {loading ? <div className="loading"><div className="spinner"></div></div> :
              records.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">💰</div>
                  <h3>No Salary Records</h3>
                  <p>Your payroll records will appear here once HR generates your payslip.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Month</th><th>Basic Salary</th><th>Bonus</th><th>Deductions</th><th>Net Salary</th><th>Pay Date</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {records.map(r => (
                        <tr key={r.payroll_id}>
                          <td><span className="badge badge-info">{r.month_year || '—'}</span></td>
                          <td>₹{parseFloat(r.basic_salary).toLocaleString()}</td>
                          <td style={{ color: '#69f0ae' }}>+₹{parseFloat(r.bonus || 0).toLocaleString()}</td>
                          <td style={{ color: '#ff5252' }}>-₹{parseFloat(r.deductions || 0).toLocaleString()}</td>
                          <td><strong style={{ color: 'var(--accent-light)', fontSize: '1rem' }}>₹{parseFloat(r.net_salary).toLocaleString()}</strong></td>
                          <td>{r.pay_date ? new Date(r.pay_date).toLocaleDateString('en-IN') : '—'}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-outline btn-sm" onClick={() => setViewRecord(r)}>👁️ View</button>
                              <button className="btn btn-primary btn-sm"
                                disabled={downloading === r.payroll_id}
                                onClick={() => handleDownload(r)}>
                                {downloading === r.payroll_id ? '⏳' : '⬇️ PDF'}
                              </button>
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

      {/* Payslip Detail Modal */}
      {viewRecord && (
        <div className="modal-overlay" onClick={() => setViewRecord(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">💰 Payslip — {viewRecord.month_year || new Date(viewRecord.pay_date).toLocaleDateString('en-IN')}</span>
              <button className="modal-close" onClick={() => setViewRecord(null)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { label: 'Employee', value: viewRecord.name },
                  { label: 'Department', value: viewRecord.department || 'N/A' },
                  { label: 'Month', value: viewRecord.month_year || '—' },
                  { label: 'Pay Date', value: viewRecord.pay_date ? new Date(viewRecord.pay_date).toLocaleDateString('en-IN') : '—' },
                ].map(f => (
                  <div key={f.label} style={{ padding: 12, background: 'var(--bg-input)', borderRadius: 8 }}>
                    <label className="form-label">{f.label}</label>
                    <p style={{ color: 'var(--text)', fontWeight: 600 }}>{f.value}</p>
                  </div>
                ))}
              </div>
              <div style={{ background: 'var(--bg-input)', borderRadius: 8, padding: 16 }}>
                <p style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 12 }}>💼 Earnings</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Basic Salary</span>
                  <span style={{ color: 'var(--text)' }}>₹{parseFloat(viewRecord.basic_salary).toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Bonus</span>
                  <span style={{ color: '#69f0ae' }}>+₹{parseFloat(viewRecord.bonus || 0).toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Deductions</span>
                  <span style={{ color: '#ff5252' }}>-₹{parseFloat(viewRecord.deductions || 0).toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'linear-gradient(135deg,rgba(26,35,126,0.4),rgba(57,73,171,0.3))', borderRadius: 8 }}>
                  <span style={{ fontWeight: 700, color: 'var(--text)' }}>NET SALARY</span>
                  <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--accent-light)' }}>₹{parseFloat(viewRecord.net_salary).toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => { handleDownload(viewRecord); setViewRecord(null); }}>
                ⬇️ Download Payslip PDF
              </button>
              <button className="btn btn-outline" onClick={() => setViewRecord(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeSalary;
