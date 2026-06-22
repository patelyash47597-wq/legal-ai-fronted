// src/components/Sidebar.js
import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        ⚖️ <span>LegalAI</span>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          📊 <span>Dashboard</span>
        </NavLink>
        <NavLink to="/analyze" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          📄 <span>Analyze</span>
        </NavLink>
        <NavLink to="/history" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          🕓 <span>History</span>
        </NavLink>
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-version">v1.0.0</div>
        <div className="sidebar-status">
          <span className="status-dot" />
          API Connected
        </div>
      </div>
    </aside>
  );
}