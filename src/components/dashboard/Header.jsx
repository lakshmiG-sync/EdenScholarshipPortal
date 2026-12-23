import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, ChevronDown, User, LogOut, Settings } from 'lucide-react';
import authService from '../../services/authService';
import './Header.css';

const Header = ({ user }) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const userName = user?.name || 'Student';
  const userAvatar = user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

  const handleSignout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <header className="dashboard-top-header">
      <div className="header-greeting-col">
        <h2 className="header-greeting-title">Welcome back,</h2>
        <span className="header-greeting-name">{userName}</span>
      </div>

      <div className="header-search-bar">
        <Search size={18} className="header-search-icon" />
        <input
          type="text"
          placeholder="Search anything..."
          className="header-search-input"
        />
      </div>

      <div className="header-actions">
        {/* Notification Bell */}
        <div className="notification-bell-wrapper">
          <button
            className="header-icon-btn"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>

          {notificationsOpen && (
            <div className="notifications-dropdown animate-fade-in">
              <div className="notifications-header">
                <h4>Notifications</h4>
                <span className="badge-new">3 New</span>
              </div>
              <ul className="notifications-list">
                <li className="notification-item unread">
                  <p><strong>Shortlisted!</strong> You were shortlisted for MIT Scholarship 2026.</p>
                  <span>10 mins ago</span>
                </li>
                <li className="notification-item unread">
                  <p><strong>Application Update:</strong> Merit Scholarship 2026 documents verified.</p>
                  <span>2 hours ago</span>
                </li>
                <li className="notification-item">
                  <p><strong>Deadline Alert:</strong> Stanford Fellowship deadline is in 10 days.</p>
                  <span>1 day ago</span>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* User Profile Pill */}
        <div className="user-profile-menu">
          <button
            className="user-profile-trigger"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <img src={userAvatar} alt={userName} className="user-avatar-img" />
            <span className="user-name-text">{userName}</span>
            <ChevronDown size={16} />
          </button>

          {dropdownOpen && (
            <div className="user-dropdown-menu animate-fade-in">
              <button onClick={() => { setDropdownOpen(false); navigate('/dashboard/profile'); }} className="dropdown-item">
                <User size={16} /> My Profile
              </button>
              <button onClick={() => { setDropdownOpen(false); navigate('/dashboard/settings/account'); }} className="dropdown-item">
                <Settings size={16} /> Account Settings
              </button>
              <div className="dropdown-divider"></div>
              <button onClick={handleSignout} className="dropdown-item danger">
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
