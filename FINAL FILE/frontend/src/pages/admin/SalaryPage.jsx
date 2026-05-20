import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { getAllPayroll, getAllEmployees, addPayroll, updatePayroll, deletePayroll, downloadPayslip } from '../../services/api';

const EMPTY_FORM = { emp_id: '', basic_salary: '', bonus: '', deductions: '', pay_date: '', month_year: '' };

const SalaryPage = () => {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [filterEmp, setFilterEmp] = useState('');

  const fetchData = async () => {
    try {
      const [payRes, empRes] = await Promise.all([getAllPayroll(), getAllEmployees()]);
      setRecords(payRes.data);
      setEmployees(empRes.data);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setEditMode(false); setEditId(null); setFormError(''); setFormSuccess(''); setShowModal(true); };
  const openEdit = (rec) => {
    setForm({ emp_id: rec.emp_id, basic_salary: rec.basic_salary, bonus: rec.bonus, deductions: rec.deductions, pay_date: rec.pay_date?.split('T')[0] || '', month_year: rec.month_year || '' });
    setEditMode(true); setEditId(rec.payroll_id); setFormError(''); setFormSuccess(''); setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setFormError(''); setFormSuccess(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setFormError(''); setFormSuccess('');
    try {
      if (editMode) { await updatePayroll(editId, form); setFormSuccess('Payroll updated!'); }
      else { await addPayroll(form); setFormSuccess('Payroll added!'); }
      fetchData();
      setTimeout(closeModal, 1200);
    } catch(err) { setFormError(err.response?.data?.message || 'Failed.'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try { await deletePayroll(id); setDeleteConfirm(null); fetchData(); }
    catch(err) { alert(err.response?.data?.message || 'Delete failed.'); }
  };

  const handleDownload = async (payroll_id, name) => {
    try {
      const res = await downloadPayslip(payroll_id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url; a.download = `payslip_${name}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch(err) { alert('Failed to download payslip.'); }
  };

  const filtered = records.filter(r => !filterEmp || r.emp_id === filterEmp);

  const netCalc = () => {
    const b = parseFloat(form.basic_salary) || 0;
    const bo = parseFloat(form.bonus) || 0;
    const d = parseFloat(form.deductions) || 0;
    return (b + bo - d).toFixed(2);
  };

  return (
    <div className="app-layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>💰</span>
            <span className="topbar-title">Payroll Management</span>
          </div>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>➕ Add Payroll</button>
        </div>

        <div className="page-container">
          <div className="filters-bar">
            <div className="form-group">
              <label className="form-label">Filter by Employee</label>
              <select className="form-control" value={filterEmp} onChange={e => setFilterEmp(e.target.value)}>
                <option value="">All Employees</option>
                {employees.map(e => <option key={e.emp_id} value={e.emp_id}>{e.name} ({e.emp_id})</option>)}
              </select>
            </div>
            <div style={{ alignSelf: 'flex-end' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{filtered.length} record(s)</span>
            </div>
          </div>

          <div className="card" style={{ padding: 0 }}>
            {loading ? <div className="loading"><div className="spinner"></div></div> :
              filtered.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">💰</div>
                  <h3>No Payroll Records</h3>
                  <p>Start by adding a salary record for an employee.</p>
                  <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={openAdd}>➕ Add Payroll</button>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead><tr>
                      <th>Employee</th><th>Month</th><th>Basic</th><th>Bonus</th>
                      <th>Deductions</th><th>Net Salary</th><th>Pay Date</th><th>Actions</th>
                    </tr></thead>
                    <tbody>
                      {filtered.map(r => (
                        <tr key={r.payroll_id}>
                          <td><strong>{r.name}</strong><br /><span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{r.emp_id}</span></td>
                          <td>{r.month_year || '—'}</td>
                          <td>₹{parseFloat(r.basic_salary).toLocaleString()}</td>
                          <td style={{ color: '#69f0ae' }}>+₹{parseFloat(r.bonus || 0).toLocaleString()}</td>
                          <td style={{ color: '#ff5252' }}>-₹{parseFloat(r.deductions || 0).toLocaleString()}</td>
                          <td><strong style={{ color: 'var(--accent-light)' }}>₹{parseFloat(r.net_salary).toLocaleString()}</strong></td>
                          <td>{r.pay_date ? new Date(r.pay_date).toLocaleDateString() : '—'}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <button className="btn btn-warning btn-sm" onClick={() => openEdit(r)}>✏️</button>
                              <button className="btn btn-success btn-sm" onClick={() => handleDownload(r.payroll_id, r.name)}>⬇️ PDF</button>
                              <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(r)}>🗑️</button>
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

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editMode ? '✏️ Edit Payroll' : '➕ Add Payroll Record'}</span>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            {formError && <div className="alert alert-error">⚠️ {formError}</div>}
            {formSuccess && <div className="alert alert-success">✅ {formSuccess}</div>}
            <form onSubmit={handleSubmit}>
              {!editMode && (
                <div className="form-group">
                  <label className="form-label">Employee *</label>
                  <select name="emp_id" className="form-control" value={form.emp_id} onChange={e => setForm({ ...form, emp_id: e.target.value })} required>
                    <option value="">Select Employee</option>
                    {employees.map(e => <option key={e.emp_id} value={e.emp_id}>{e.name} ({e.emp_id})</option>)}
                  </select>
                </div>
              )}
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Basic Salary (₹) *</label>
                  <input name="basic_salary" type="number" min="0" step="0.01" className="form-control" value={form.basic_salary} onChange={e => setForm({ ...form, basic_salary: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Bonus (₹)</label>
                  <input name="bonus" type="number" min="0" step="0.01" className="form-control" value={form.bonus} onChange={e => setForm({ ...form, bonus: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Deductions (₹)</label>
                  <input name="deductions" type="number" min="0" step="0.01" className="form-control" value={form.deductions} onChange={e => setForm({ ...form, deductions: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Pay Date *</label>
                  <input name="pay_date" type="date" className="form-control" value={form.pay_date} onChange={e => setForm({ ...form, pay_date: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Month/Year (e.g. 2024-01)</label>
                  <input name="month_year" type="month" className="form-control" value={form.month_year} onChange={e => setForm({ ...form, month_year: e.target.value })} />
                </div>
              </div>
              <div className="alert alert-info" style={{ marginTop: 4 }}>
                💡 Net Salary: <strong>₹{netCalc()}</strong>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? '⏳ Saving...' : editMode ? '💾 Update' : '➕ Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="confirm-icon">🗑️</div>
            <div className="confirm-text">Delete payroll record for <strong style={{ color: 'var(--text)' }}>{deleteConfirm.name}</strong>?</div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.payroll_id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalaryPage;
