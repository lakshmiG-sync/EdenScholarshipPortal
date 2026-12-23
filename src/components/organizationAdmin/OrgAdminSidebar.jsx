import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Building2, ShieldCheck, MessageSquare, ScrollText, User, LogOut, Shield
} from 'lucide-react';
import authService from '../../services/authService';
import './OrgAdminSidebar.css';

const OrgAdminSidebar = ({ collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    authService.logout();
    navigate('/admin/login');
  };

  return (
    <aside className={`org-admin-sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Brand Header */}
      <div className="org-sidebar-brand">
        <div className="org-logo-box">
          <Shield size={24} color="#7C6C8E" />
        </div>
        {!collapsed && (
          <div className="org-brand-text">
            <span className="brand-title">EDEN</span>
            <span className="brand-sub">ORGANIZATION GOVERNANCE</span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <nav className="org-nav-menu">
        <NavLink
          to="/organization-admin/dashboard"
          className={({ isActive }) => `org-nav-item ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={18} />
          {!collapsed && <span>Dashboard</span>}
        </NavLink>

        <NavLink
          to="/organization-admin/organizations"
          className={({ isActive }) => `org-nav-item ${isActive || location.pathname.startsWith('/organization-admin/organizations/') ? 'active' : ''}`}
        >
          <Building2 size={18} />
          {!collapsed && <span>Organizations</span>}
        </NavLink>

        <NavLink
          to="/organization-admin/verification"
          className={({ isActive }) => `org-nav-item ${isActive ? 'active' : ''}`}
        >
          <ShieldCheck size={18} />
          {!collapsed && <span>Verification Center</span>}
        </NavLink>

        <NavLink
          to="/organization-admin/communications"
          className={({ isActive }) => `org-nav-item ${isActive ? 'active' : ''}`}
        >
          <MessageSquare size={18} />
          {!collapsed && <span>Communications Center</span>}
        </NavLink>

        <NavLink
          to="/organization-admin/audit"
          className={({ isActive }) => `org-nav-item ${isActive ? 'active' : ''}`}
        >
          <ScrollText size={18} />
          {!collapsed && <span>Audit Logs</span>}
        </NavLink>

        <NavLink
          to="/organization-admin/profile"
          className={({ isActive }) => `org-nav-item ${isActive ? 'active' : ''}`}
        >
          <User size={18} />
          {!collapsed && <span>Profile</span>}
        </NavLink>
      </nav>

      {/* Footer Logout */}
      <div className="org-sidebar-footer">
        <button type="button" onClick={handleLogout} className="org-btn-logout">
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default OrgAdminSidebar;
