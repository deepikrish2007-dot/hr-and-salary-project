import { NavLink, useNavigate } from 'react-router-dom';

const Sidebar = ({ role }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: '📊' },
    { to: '/admin/employees', label: 'Employees', icon: '👥' },
    { to: '/admin/salary', label: 'Payroll', icon: '💰' },
    { to: '/admin/attendance', label: 'Attendance', icon: '📅' },
    { to: '/admin/leaves', label: 'Leave Requests', icon: '📝' },
  ];

  const employeeLinks = [
    { to: '/employee', label: 'Dashboard', icon: '🏠' },
    { to: '/employee/profile', label: 'My Profile', icon: '👤' },
    { to: '/employee/attendance', label: 'Attendance', icon: '📅' },
    { to: '/employee/leave', label: 'Apply Leave', icon: '📝' },
    { to: '/employee/leave-status', label: 'Leave Status', icon: '🔔' },
    { to: '/employee/salary', label: 'My Salary', icon: '💰' },
  ];

  const links = role === 'admin' ? adminLinks : employeeLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">🏢</div>
        <h1>HR Management</h1>
        <p>{role === 'admin' ? 'Admin Portal' : 'Employee Portal'}</p>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Navigation</div>
        <ul className="sidebar-nav">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/admin' || link.to === '/employee'}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                <span className="nav-icon">{link.icon}</span>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-bottom">
        <div className="topbar-user" style={{ marginBottom: 12 }}>
          <div className="user-avatar">
            {(user.name || user.username || 'U')[0].toUpperCase()}
          </div>
          <div className="user-info">
            <span className="user-name">{user.name || user.username}</span>
            <span className="user-role">{role === 'admin' ? 'HR Admin' : 'Employee'}</span>
          </div>
        </div>
        <button className="btn btn-danger btn-block btn-sm" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
