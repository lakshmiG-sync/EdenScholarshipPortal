import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import OrgAdminSidebar from './OrgAdminSidebar';
import { Menu, Bell, Shield, User } from 'lucide-react';
import './OrgAdminLayout.css';

const OrgAdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const userRole = localStorage.getItem('eden_user_role') || 'ORGANIZATION_ADMIN';
  const userEmail = localStorage.getItem('eden_user_email') || 'orgadmin@eden.gov';

  return (
    <div className="org-layout-wrapper">
      <OrgAdminSidebar collapsed={collapsed} />

      <div className={`org-main-content ${collapsed ? 'expanded' : ''}`}>
        {/* Top Navbar Header */}
        <header className="org-top-navbar">
          <div className="flex-items-center gap-16">
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="icon-action-btn"
              aria-label="Toggle Navigation"
            >
              <Menu size={20} />
            </button>
            <span className="org-portal-badge">Organization Admin Portal</span>
          </div>

          <div className="flex-items-center gap-20">
            <div className="org-user-pill flex-items-center gap-10">
              <div className="user-avatar-circle">
                <User size={16} color="#ffffff" />
              </div>
              <div className="user-info-text hidden-sm">
                <span className="user-email-text">{userEmail}</span>
                <span className="user-role-badge">{userRole}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Outlet Page Content */}
        <main className="org-page-body animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default OrgAdminLayout;
