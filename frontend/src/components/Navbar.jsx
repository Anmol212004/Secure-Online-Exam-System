import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path) ? 'active' : '';

  return (
    <nav className="navbar" id="main-navbar">
      <Link to="/" className="navbar-brand">⚡ ExamPro</Link>

      <ul className="navbar-links">
        {user.role === 'admin' ? (
          <>
            <li><Link to="/admin" className={isActive('/admin') && !location.pathname.includes('/exams') && !location.pathname.includes('/analytics') ? 'active' : ''}>Dashboard</Link></li>
            <li><Link to="/admin/exams" className={location.pathname.includes('/exams') ? 'active' : ''}>Exams</Link></li>
          </>
        ) : (
          <>
            <li><Link to="/student" className={isActive('/student') && !location.pathname.includes('/exam/') && !location.pathname.includes('/result/') ? 'active' : ''}>Dashboard</Link></li>
          </>
        )}
      </ul>

      <div className="navbar-user">
        <span className="user-name">{user.name}</span>
        <span className="role-badge">{user.role}</span>
        <button className="btn btn-ghost btn-sm" onClick={logout} id="logout-btn">Logout</button>
      </div>
    </nav>
  );
}
