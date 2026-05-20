import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { getMyProfile } from '../../services/api';

const EmployeeProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyProfile()
      .then(res => setProfile(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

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
            <span style={{ fontSize: '1.2rem' }}>👤</span>
            <span className="topbar-title">My Profile</span>
          </div>
        </div>

        <div className="page-container">
          {profile && (
            <>
              <div className="profile-header">
                <div className="profile-avatar">
                  {profile.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="profile-name">{profile.name}</div>
                  <div className="profile-meta">
                    <span className="profile-meta-item">🏢 {profile.department || 'N/A'}</span>
                    <span className="profile-meta-item">💼 {profile.designation || 'N/A'}</span>
                    <span className="profile-meta-item">🪪 {profile.emp_id}</span>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <span className="badge badge-success">✅ Active Employee</span>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-title">📋 Personal Information</div>
                <div className="profile-fields-grid">
                  {[
                    { label: 'Employee ID', value: profile.emp_id, icon: '🪪' },
                    { label: 'Full Name', value: profile.name, icon: '👤' },
                    { label: 'Email Address', value: profile.email, icon: '📧' },
                    { label: 'Phone Number', value: profile.phone || 'N/A', icon: '📱' },
                    { label: 'Department', value: profile.department || 'N/A', icon: '🏢' },
                    { label: 'Designation', value: profile.designation || 'N/A', icon: '💼' },
                    { label: 'Join Date', value: profile.join_date ? new Date(profile.join_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A', icon: '📅' },
                    { label: 'Role', value: 'Employee', icon: '🔖' },
                  ].map(field => (
                    <div className="profile-field" key={field.label}
                      style={{ padding: '14px', background: 'var(--bg-input)', borderRadius: 8 }}>
                      <label>{field.icon} {field.label}</label>
                      <p>{field.value}</p>
                    </div>
                  ))}
                </div>
                {profile.address && (
                  <div className="profile-field" style={{ marginTop: 16, padding: '14px', background: 'var(--bg-input)', borderRadius: 8 }}>
                    <label>📍 Address</label>
                    <p>{profile.address}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfile;
