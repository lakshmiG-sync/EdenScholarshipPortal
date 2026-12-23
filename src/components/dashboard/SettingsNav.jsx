import React from 'react';
import { NavLink } from 'react-router-dom';
import { User, Settings, Bell, Shield, KeyRound, Link2 } from 'lucide-react';
import './SettingsNav.css';

const SettingsNav = () => {
  return (
    <nav className="settings-sub-sidebar">
      <NavLink
        to="/dashboard/settings/profile"
        className={({ isActive }) => `settings-nav-item ${isActive ? 'active' : ''}`}
      >
        <div className="nav-icon-circle"><User size={18} /></div>
        <div className="nav-text">
          <strong>Profile Settings</strong>
          <span>Manage your personal information</span>
        </div>
      </NavLink>

      <NavLink
        to="/dashboard/settings/account"
        className={({ isActive }) => `settings-nav-item ${isActive ? 'active' : ''}`}
      >
        <div className="nav-icon-circle"><Settings size={18} /></div>
        <div className="nav-text">
          <strong>Account Settings</strong>
          <span>Manage your account preferences</span>
        </div>
      </NavLink>

      <NavLink
        to="/dashboard/settings/notifications"
        className={({ isActive }) => `settings-nav-item ${isActive ? 'active' : ''}`}
      >
        <div className="nav-icon-circle"><Bell size={18} /></div>
        <div className="nav-text">
          <strong>Notification Settings</strong>
          <span>Manage how you receive updates</span>
        </div>
      </NavLink>

      <NavLink
        to="/dashboard/settings/security"
        className={({ isActive }) => `settings-nav-item ${isActive ? 'active' : ''}`}
      >
        <div className="nav-icon-circle"><KeyRound size={18} /></div>
        <div className="nav-text">
          <strong>Security Settings</strong>
          <span>Manage password and security</span>
        </div>
      </NavLink>

      <NavLink
        to="/dashboard/settings/linked-accounts"
        className={({ isActive }) => `settings-nav-item ${isActive ? 'active' : ''}`}
      >
        <div className="nav-icon-circle"><Link2 size={18} /></div>
        <div className="nav-text">
          <strong>Linked Accounts</strong>
          <span>Manage your linked accounts</span>
        </div>
      </NavLink>
    </nav>
  );
};

export default SettingsNav;
