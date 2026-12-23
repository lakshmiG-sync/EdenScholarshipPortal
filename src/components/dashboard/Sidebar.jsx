import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Landmark, Search, FileText, User,
  Settings, LogOut, ChevronDown, Bookmark, Clock, ShieldCheck
} from 'lucide-react';
import authService from '../../services/authService';
import './Sidebar.css';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [appsOpen, setAppsOpen] = useState(true);

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const isApplicationsActive = location.pathname.startsWith('/dashboard/applications');

  return (
    <aside className={`student-sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Brand Header */}
      <div className="sidebar-brand-header">
        <div className="sidebar-logo-box">
          <ShieldCheck size={26} color="#7C6C8E" />
        </div>
        {!collapsed && (
          <div className="sidebar-brand-text">
            <span className="brand-title">EDEN</span>
            <span className="brand-sub">STUDENT PORTAL</span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <nav className="sidebar-nav-menu">
        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={20} />
          {!collapsed && <span>Dashboard</span>}
        </NavLink>

        <NavLink
          to="/dashboard/organisations"
          className={({ isActive }) => `sidebar-nav-item ${isActive || location.pathname.startsWith('/dashboard/organisations') || location.pathname.startsWith('/dashboard/trusted-boards') ? 'active' : ''}`}
        >
          <Landmark size={20} />
          {!collapsed && <span>Organisations</span>}
        </NavLink>

        <NavLink
          to="/dashboard/scholarships"
          className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
        >
          <Search size={20} />
          {!collapsed && <span>Find Scholarships</span>}
        </NavLink>

        {/* Applications Accordion Dropdown */}
        <div className="sidebar-dropdown-group">
          <button
            onClick={() => setAppsOpen(!appsOpen)}
            className={`sidebar-nav-item dropdown-toggle ${isApplicationsActive ? 'active' : ''}`}
          >
            <div className="nav-item-left">
              <FileText size={20} />
              {!collapsed && <span>Applications</span>}
            </div>
            {!collapsed && (
              <ChevronDown
                size={16}
                className={`dropdown-chevron ${appsOpen ? 'open' : ''}`}
              />
            )}
          </button>

          {!collapsed && appsOpen && (
            <div className="sidebar-sub-menu animate-fade-in">
              <NavLink
                to="/dashboard/applications/active"
                className={({ isActive }) => `sidebar-sub-item ${isActive ? 'active' : ''}`}
              >
                <Clock size={16} /> Active Applications
              </NavLink>
              <NavLink
                to="/dashboard/applications/saved"
                className={({ isActive }) => `sidebar-sub-item ${isActive ? 'active' : ''}`}
              >
                <Bookmark size={16} /> Saved Scholarships
              </NavLink>
              <NavLink
                to="/dashboard/applications/history"
                className={({ isActive }) => `sidebar-sub-item ${isActive ? 'active' : ''}`}
              >
                <FileText size={16} /> Application History
              </NavLink>
            </div>
          )}
        </div>

        <NavLink
          to="/dashboard/profile"
          className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
        >
          <User size={20} />
          {!collapsed && <span>Profile</span>}
        </NavLink>

        <NavLink
          to="/dashboard/settings/profile"
          className={({ isActive }) => `sidebar-nav-item ${location.pathname.startsWith('/dashboard/settings') ? 'active' : ''}`}
        >
          <Settings size={20} />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </nav>

      {/* Logout Footer */}
      <div className="sidebar-footer">
        <button onClick={handleLogout} className="sidebar-logout-btn">
          <LogOut size={20} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
