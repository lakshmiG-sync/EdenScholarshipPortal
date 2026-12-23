import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Calendar, ChevronDown, User, Settings, LogOut, Shield } from 'lucide-react';
import './AdminHeader.css';

const AdminHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('eden_auth_token');
    localStorage.removeItem('eden_user_role');
    localStorage.removeItem('eden_user_id');
    localStorage.removeItem('eden_user_name');
    localStorage.removeItem('eden_user_email');
    navigate('/admin/login');
  };

  const currentDateStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const userRole = localStorage.getItem('eden_user_role') || 'SUPER_ADMIN';
  const rawEmail = localStorage.getItem('eden_user_email') || '';

  // 1. Role Display — Strict Authenticated Identity (Never derived from route)
  let roleDisplay = 'SUPER ADMIN';
  if (userRole === 'STUDENT_ADMIN') {
    roleDisplay = 'STUDENT ADMIN';
  } else if (userRole === 'ORGANIZATION_ADMIN') {
    roleDisplay = 'ORGANIZATION ADMIN';
  }

  // 2. Governance Context Badge — Derived exclusively from route path
  let contextBadge = 'Platform Governance';
  let notifRoute = '/admin/notifications';

  if (location.pathname.includes('/governance/students') || location.pathname.includes('/student-governance')) {
    contextBadge = 'Student Governance';
    notifRoute = '/admin/governance/students/notifications';
  } else if (location.pathname.includes('/governance/organizations') || location.pathname.includes('/org-governance')) {
    contextBadge = 'Organization Governance';
    notifRoute = '/admin/governance/organizations/notifications';
  }

  // 3. Profile Link — Derived strictly from authenticated role
  let profileRoute = '/admin/profile';
  if (userRole === 'STUDENT_ADMIN') {
    profileRoute = '/admin/governance/students/profile';
  } else if (userRole === 'ORGANIZATION_ADMIN') {
    profileRoute = '/admin/governance/organizations/profile';
  }

  const userName = localStorage.getItem('eden_user_name') || (rawEmail ? rawEmail.split('@')[0].toUpperCase() : (userRole === 'STUDENT_ADMIN' ? 'Student Governance Admin' : (userRole === 'ORGANIZATION_ADMIN' ? 'Organization Governance Admin' : 'Platform Administrator')));

  return (
    <header className="admin-top-header">
      <div className="admin-header-left flex-items-center gap-12">
        <h2 className="admin-brand-title mb-0" style={{ fontSize: '1.1rem', color: '#564468', fontWeight: '700' }}>
          EDEN Platform Administration
        </h2>

        {/* Governance Context Badge */}
        <span className="context-badge-pill" style={{
          background: '#f1ecf7',
          color: '#564468',
          border: '1px solid #d5c9de',
          fontSize: '11px',
          fontWeight: '700',
          padding: '4px 10px',
          borderRadius: '12px'
        }}>
          Context: {contextBadge}
        </span>
      </div>

      <div className="admin-header-right">
        {/* Notification Bell */}
        <button
          onClick={() => navigate(notifRoute)}
          className="header-icon-btn"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        {/* Date Selector Pill */}
        <div className="admin-date-picker-pill">
          <Calendar size={16} color="#564468" />
          <span>{currentDateStr}</span>
        </div>

        {/* Admin Profile Dropdown Menu */}
        <div className="admin-user-menu">
          <button
            className="user-profile-trigger"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className="admin-header-avatar-circle">
              <Shield size={18} color="#FFFFFF" />
            </div>
            <div className="user-text-col">
              <span className="user-name-text">{userName}</span>
              <span className="user-role-text">{roleDisplay}</span>
            </div>
            <ChevronDown size={16} />
          </button>

          {dropdownOpen && (
            <div className="user-dropdown-menu animate-fade-in">
              <button onClick={() => { setDropdownOpen(false); navigate(profileRoute); }} className="dropdown-item">
                <User size={16} /> My Governance Profile
              </button>
              <div className="dropdown-divider"></div>
              <button onClick={() => { setDropdownOpen(false); handleLogout(); }} className="dropdown-item danger">
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
