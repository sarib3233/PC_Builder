import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="icon">⚡</span>
          <span>PC Builder</span>
        </Link>
        <div className="navbar-links">
          <Link to="/builder" className={isActive('/builder')}>Builder</Link>
          {user ? (
            <>
              <Link to="/builds" className={isActive('/builds')}>My Builds</Link>
              <Link to="/compare" className={isActive('/compare')}>Compare</Link>
              <span style={{ color: 'var(--text-muted)', padding: '0.5rem', fontSize: '0.8125rem' }}>
                {user.username}
              </span>
              <button onClick={logout} className="btn-ghost" style={{ borderRadius: 'var(--radius-sm)' }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={isActive('/login')}>Login</Link>
              <Link to="/register" className={`btn btn-primary btn-sm ${isActive('/register')}`}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
