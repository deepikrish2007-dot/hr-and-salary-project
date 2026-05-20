import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { getAllEmployees, addEmployee, updateEmployee, deleteEmployee } from '../../services/api';

const EMPTY_FORM = { emp_id: '', name: '', email: '', password: '', department: '', designation: '', phone: '', address: '', join_date: '' };

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [search, setSearch] = useState('');

  const fetchEmployees = async () => {
    try {
      const res = await getAllEmployees();
      setEmployees(res.data);
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEmployees(); }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setEditMode(false); setFormError(''); setFormSuccess(''); setShowModal(true); };
  const openEdit = (emp) => {
    setForm({ ...emp, password: '' });
    setEditMode(true); setFormError(''); setFormSuccess(''); setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setFormError(''); setFormSuccess(''); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setFormError(''); setFormSuccess('');
    try {
      if (editMode) {
        await updateEmployee(form.emp_id, form);
        setFormSuccess('Employee updated successfully!');
      } else {
        await addEmployee(form);
        setFormSuccess('Employee added successfully!');
      }
      fetchEmployees();
      setTimeout(closeModal, 1200);
    } catch(err) {
      setFormError(err.response?.data?.message || 'Operation failed.');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (emp_id) => {
    try {
      await deleteEmployee(emp_id);
      setDeleteConfirm(null);
      fetchEmployees();
    } catch(err) { alert(err.response?.data?.message || 'Delete failed.'); }
  };

  const filtered = employees.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.emp_id.toLowerCase().includes(search.toLowerCase()) ||
    (e.department || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app-layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <span style={{ fontSize: '1.2rem' }}>👥</span>
            <span className="topbar-title">Employee Management</span>
          </div>
          <button id="add-employee-btn" className="btn btn-primary btn-sm" onClick={openAdd}>➕ Add Employee</button>
        </div>

        <div className="page-container">
          <div className="filters-bar">
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Search Employees</label>
              <input className="form-control" placeholder="Search by name, ID or department..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div style={{ alignSelf: 'flex-end' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{filtered.length} employee(s)</span>
            </div>
          </div>

          <div className="card" style={{ padding: 0 }}>
            {loading ? (
              <div className="loading"><div className="spinner"></div></div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <h3>No Employees Found</h3>
                <p>Add your first employee to get started.</p>
                <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={openAdd}>➕ Add Employee</button>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Emp ID</th><th>Name</th><th>Email</th>
                      <th>Department</th><th>Designation</th><th>Phone</th><th>Join Date</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(emp => (
                      <tr key={emp.emp_id}>
                        <td><span className="badge badge-info">{emp.emp_id}</span></td>
                        <td><strong>{emp.name}</strong></td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{emp.email}</td>
                        <td>{emp.department || <span style={{ color: 'var(--text-dim)' }}>—</span>}</td>
                        <td>{emp.designation || <span style={{ color: 'var(--text-dim)' }}>—</span>}</td>
                        <td>{emp.phone || <span style={{ color: 'var(--text-dim)' }}>—</span>}</td>
                        <td>{emp.join_date ? new Date(emp.join_date).toLocaleDateString() : '—'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-warning btn-sm" onClick={() => openEdit(emp)}>✏️ Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(emp)}>🗑️ Delete</button>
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editMode ? '✏️ Edit Employee' : '➕ Add New Employee'}</span>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            {formError && <div className="alert alert-error">⚠️ {formError}</div>}
            {formSuccess && <div className="alert alert-success">✅ {formSuccess}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Employee ID *</label>
                  <input name="emp_id" className="form-control" value={form.emp_id} onChange={handleChange} required disabled={editMode} placeholder="e.g. EMP001" />
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input name="name" className="form-control" value={form.name} onChange={handleChange} required placeholder="Full name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input name="email" type="email" className="form-control" value={form.email} onChange={handleChange} required placeholder="email@company.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">{editMode ? 'New Password (leave blank to keep)' : 'Password *'}</label>
                  <input name="password" type="password" className="form-control" value={form.password} onChange={handleChange} required={!editMode} placeholder="Password" />
                </div>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input name="department" className="form-control" value={form.department} onChange={handleChange} placeholder="e.g. IT, HR, Finance" />
                </div>
                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <input name="designation" className="form-control" value={form.designation} onChange={handleChange} placeholder="e.g. Developer" />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input name="phone" className="form-control" value={form.phone} onChange={handleChange} placeholder="Phone number" />
                </div>
                <div className="form-group">
                  <label className="form-label">Join Date</label>
                  <input name="join_date" type="date" className="form-control" value={form.join_date ? form.join_date.split('T')[0] : ''} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input name="address" className="form-control" value={form.address} onChange={handleChange} placeholder="Full address" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? '⏳ Saving...' : editMode ? '💾 Update' : '➕ Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="confirm-icon">🗑️</div>
            <div className="confirm-text">
              <strong style={{ color: 'var(--text)' }}>Delete {deleteConfirm.name}?</strong><br />
              This will remove the employee and all associated records permanently.
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.emp_id)}>🗑️ Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;
