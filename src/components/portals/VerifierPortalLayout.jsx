import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, FileText, FolderCheck, Bell,
  User, Settings, LogOut, ShieldCheck, Menu, X
} from 'lucide-react';
import authService from '../../services/authService';
import verifierService from '../../services/verifierService';
import './PortalSidebar.css';
import './PortalHeader.css';
import './PortalLayout.css';

const VerifierPortalLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    verifierService.getProfile()
      .then(data => {
        if (data) setProfile(data);
      })
      .catch(() => null);
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const displayName = profile?.firstName
    ? `${profile.firstName} ${profile.lastName || ''}`.trim()
    : currentUser?.email?.split('@')[0] || 'Verifier Officer';

  const rawRole = currentUser?.role || 'VERIFIER';
  const roleDisplay = profile?.designation || (rawRole === 'ORGANIZATION_OWNER' ? 'Chairperson' : 'Verifier');

  return (
    <div className="portal-root-layout" style={{ backgroundColor: 'var(--bg-main, #FAF6F0)', minHeight: '100vh' }}>
      {/* VERIFIER SIDEBAR */}
      <aside className={`portal-sidebar ${collapsed ? 'collapsed' : ''}`} style={{ backgroundColor: '#4B3B5B' }}>
        <div className="portal-sidebar-brand" style={{ padding: '16px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="portal-logo-box" style={{ backgroundColor: 'rgba(255,255,255,0.15)', width: '34px', height: '34px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldCheck size={20} color="#FFFFFF" />
          </div>
          {!collapsed && (
            <div className="portal-brand-text" style={{ marginLeft: '8px' }}>
              <span className="brand-title" style={{ fontSize: '1.1rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.5px' }}>EDEN</span>
              <span className="brand-sub" style={{ fontSize: '0.62rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.8px' }}>VERIFIER PORTAL</span>
            </div>
          )}
        </div>

        <nav className="portal-nav-menu" style={{ padding: '12px 8px' }}>
          <NavLink
            to="/verifier/dashboard"
            end
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={18} />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>

          <NavLink
            to="/verifier/verification-queue"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <CheckSquare size={18} />
            {!collapsed && <span>Verification Queue</span>}
          </NavLink>

          <NavLink
            to="/verifier/applications"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <FileText size={18} />
            {!collapsed && <span>Applications</span>}
          </NavLink>

          <NavLink
            to="/verifier/documents"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <FolderCheck size={18} />
            {!collapsed && <span>Documents</span>}
          </NavLink>

          <NavLink
            to="/verifier/notifications"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <Bell size={18} />
            {!collapsed && <span>Notifications</span>}
          </NavLink>

          <NavLink
            to="/verifier/profile"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <User size={18} />
            {!collapsed && <span>Profile</span>}
          </NavLink>

          <NavLink
            to="/verifier/settings"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <Settings size={18} />
            {!collapsed && <span>Settings</span>}
          </NavLink>
        </nav>

        <div className="portal-sidebar-footer" style={{ padding: '12px 8px', borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: 'auto' }}>
          <button onClick={handleLogout} className="portal-logout-btn" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.85)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>
            <LogOut size={18} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* MAIN WRAPPER */}
      <div className="portal-main-wrapper" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header className="portal-header" style={{ backgroundColor: 'var(--bg-main, #FAF6F0)', borderBottom: '1px solid var(--border-color, #E6DFD5)', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="toggle-sidebar-btn"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--bg-dark-purple, #564468)' }}
              title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {collapsed ? <Menu size={20} /> : <X size={20} />}
            </button>
            <div className="role-indicator">
              <span className="badge-role verifier" style={{ backgroundColor: 'var(--bg-purple-light, #F4EEF8)', color: 'var(--bg-dark-purple, #564468)', fontWeight: 700, padding: '5px 14px', borderRadius: '20px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '6px', border: '1px solid var(--border-purple, #D5C9DE)' }}>
                <ShieldCheck size={14} color="var(--primary-purple, #7C6C8E)" /> {roleDisplay}
              </span>
            </div>
          </div>

          <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="user-profile-badge" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#FFFFFF', padding: '5px 12px', borderRadius: '10px', border: '1px solid var(--border-color, #E6DFD5)', boxShadow: 'var(--shadow-sm, 0 2px 8px rgba(86,68,104,0.05))' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #7C6C8E 0%, #4B3B5B 100%)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>
                {displayName[0]?.toUpperCase() || 'V'}
              </div>
              <div style={{ textTransform: 'none' }}>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--bg-dark-purple, #564468)', fontWeight: 700, lineHeight: 1.2 }}>{displayName}</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--primary-purple, #7C6C8E)', display: 'block', fontWeight: 600 }}>{roleDisplay}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="portal-content-body" style={{ flex: 1, padding: '24px', backgroundColor: 'var(--bg-main, #FAF6F0)' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default VerifierPortalLayout;
