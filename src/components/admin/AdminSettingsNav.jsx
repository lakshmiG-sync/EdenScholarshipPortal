import React from 'react';
import { NavLink } from 'react-router-dom';
import { Sliders, Mail, Shield, Bell, CreditCard, FileText, Server } from 'lucide-react';
import '../dashboard/SettingsNav.css';

const AdminSettingsNav = () => {
  return (
    <nav className="settings-sub-sidebar">
      <NavLink
        to="/admin/settings"
        end
        className={({ isActive }) => `settings-nav-item ${isActive ? 'active' : ''}`}
      >
        <div className="nav-icon-circle"><Sliders size={18} /></div>
        <div className="nav-text">
          <strong>General Settings</strong>
          <span>Platform name, email & timezone</span>
        </div>
      </NavLink>

      <NavLink
        to="/admin/settings/email"
        className={({ isActive }) => `settings-nav-item ${isActive ? 'active' : ''}`}
      >
        <div className="nav-icon-circle"><Mail size={18} /></div>
        <div className="nav-text">
          <strong>Email Templates</strong>
          <span>Manage verification & alert emails</span>
        </div>
      </NavLink>

      <NavLink
        to="/admin/settings/security"
        className={({ isActive }) => `settings-nav-item ${isActive ? 'active' : ''}`}
      >
        <div className="nav-icon-circle"><Shield size={18} /></div>
        <div className="nav-text">
          <strong>Security Policies</strong>
          <span>Password policies & 2FA rules</span>
        </div>
      </NavLink>

      <NavLink
        to="/admin/settings/notifications"
        className={({ isActive }) => `settings-nav-item ${isActive ? 'active' : ''}`}
      >
        <div className="nav-icon-circle"><Bell size={18} /></div>
        <div className="nav-text">
          <strong>Notification Rules</strong>
          <span>Trigger rules & channels</span>
        </div>
      </NavLink>
    </nav>
  );
};

export default AdminSettingsNav;
