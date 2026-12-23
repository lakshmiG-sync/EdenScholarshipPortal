import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Landmark, FileText, Users, Activity,
  Building2, LogOut, ShieldCheck, User, Menu, ChevronDown,
  CheckCircle2, CreditCard, BarChart3, Bell, Award
} from 'lucide-react';
import authService from '../../services/authService';
import organizationService from '../../services/organizationService';
import './PortalSidebar.css';
import './PortalHeader.css';
import './PortalLayout.css';

// Organization Owner Portal Layout Component
const OwnerPortalLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [profile, setProfile] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    organizationService.getProfile()
      .then(res => {
        if (res) setProfile(res);
      })
      .catch(err => {
        console.error('Failed to load owner profile in layout:', err);
      });
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const ownerName = (profile?.firstName && profile?.lastName)
    ? `${profile.firstName} ${profile.lastName}`.trim()
    : (profile?.firstName || profile?.name || currentUser?.name || currentUser?.email?.split('@')[0] || 'Organization Owner');

  const orgName = profile?.organizationName || ''; // populated from /organizations/me

  const getInitials = (nameStr) => {
    if (!nameStr) return 'OO';
    const parts = nameStr.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return nameStr.slice(0, 2).toUpperCase();
  };

  const initials = getInitials(ownerName);

  return (
    <div className="portal-root-layout">
      {/* OWNER SIDEBAR */}
      <aside className={`portal-sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="portal-sidebar-brand">
          <div className="portal-logo-box">
            <ShieldCheck size={26} color="#7C6C8E" />
          </div>
          {!collapsed && (
            <div className="portal-brand-text">
              <span className="brand-title" style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', display: 'block' }}>EDEN</span>
              <span className="brand-sub" style={{ fontSize: '0.68rem', color: '#B39DDB', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>ORGANIZATION OWNER</span>
            </div>
          )}
        </div>

        <nav className="portal-nav-menu">
          {/* MAIN */}
          {!collapsed && <div className="sidebar-section-label">MAIN</div>}
          <NavLink
            to="/owner/dashboard"
            end
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
            title="Dashboard"
          >
            <LayoutDashboard size={18} />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>

          <NavLink
            to="/owner/scholarships"
            className={({ isActive }) => `portal-nav-item ${location.pathname.startsWith('/owner/scholarships') ? 'active' : ''}`}
            title="Scholarships"
          >
            <Award size={18} />
            {!collapsed && <span>Scholarships</span>}
          </NavLink>

          <NavLink
            to="/owner/applications"
            className={({ isActive }) => `portal-nav-item ${location.pathname.startsWith('/owner/applications') ? 'active' : ''}`}
            title="Applications"
          >
            <FileText size={18} />
            {!collapsed && <span>Applications</span>}
          </NavLink>

          {/* OPERATIONS OVERSIGHT */}
          {!collapsed && <div className="sidebar-section-label" style={{ marginTop: '10px' }}>OPERATIONS OVERSIGHT</div>}
          <NavLink
            to="/owner/verification-oversight"
            className={({ isActive }) => `portal-nav-item ${location.pathname === '/owner/verification-oversight' ? 'active' : ''}`}
            title="Verification Oversight"
          >
            <ShieldCheck size={18} />
            {!collapsed && <span>Verification Oversight</span>}
          </NavLink>

          <NavLink
            to="/owner/transaction-oversight"
            className={({ isActive }) => `portal-nav-item ${location.pathname === '/owner/transaction-oversight' ? 'active' : ''}`}
            title="Transaction Oversight"
          >
            <CreditCard size={18} />
            {!collapsed && <span>Transaction Oversight</span>}
          </NavLink>

          {/* ORGANIZATION */}
          {!collapsed && <div className="sidebar-section-label" style={{ marginTop: '10px' }}>ORGANIZATION</div>}
          <NavLink
            to="/owner/members"
            className={({ isActive }) => `portal-nav-item ${location.pathname.startsWith('/owner/members') ? 'active' : ''}`}
            title="Member Management"
          >
            <Users size={18} />
            {!collapsed && <span>Member Management</span>}
          </NavLink>

          <NavLink
            to="/owner/organization"
            className={({ isActive }) => `portal-nav-item ${location.pathname === '/owner/organization' ? 'active' : ''}`}
            title="Organization Profile"
          >
            <Building2 size={18} />
            {!collapsed && <span>Organization Profile</span>}
          </NavLink>

          {/* INSIGHTS & GOVERNANCE */}
          {!collapsed && <div className="sidebar-section-label" style={{ marginTop: '10px' }}>INSIGHTS & GOVERNANCE</div>}
          <NavLink
            to="/owner/reports"
            className={({ isActive }) => `portal-nav-item ${location.pathname === '/owner/reports' ? 'active' : ''}`}
            title="Reports & Analytics"
          >
            <BarChart3 size={18} />
            {!collapsed && <span>Reports & Analytics</span>}
          </NavLink>

          <NavLink
            to="/owner/notifications"
            className={({ isActive }) => `portal-nav-item ${location.pathname === '/owner/notifications' ? 'active' : ''}`}
            title="Notifications"
          >
            <Bell size={18} />
            {!collapsed && <span>Notifications</span>}
          </NavLink>

          <NavLink
            to="/owner/activity"
            className={({ isActive }) => `portal-nav-item ${location.pathname === '/owner/activity' ? 'active' : ''}`}
            title="Activity Logs"
          >
            <Activity size={18} />
            {!collapsed && <span>Activity Logs</span>}
          </NavLink>
        </nav>

        <div className="portal-sidebar-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '10px 8px' }}>
          {!collapsed && (
            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.72rem', marginBottom: '8px', paddingLeft: '6px' }}>
              <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ownerName}</div>
              <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{orgName}</div>
            </div>
          )}
          <button onClick={handleLogout} className="portal-logout-btn" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LogOut size={18} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* MAIN WRAPPER */}
      <div className="portal-main-wrapper">
        <header className="portal-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', height: '64px', background: '#FAF6F0', borderBottom: '1px solid var(--border-color)' }}>
          <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="toggle-sidebar-btn"
              title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--bg-dark-purple)'
              }}
            >
              <Menu size={20} />
            </button>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>
                Organization Owner Portal
              </span>
            </div>
          </div>

          {/* HEADER RIGHT: PROFILE BLOCK & DROPDOWN */}
          <div className="header-right" ref={dropdownRef} style={{ position: 'relative' }}>
            <div
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="owner-profile-block"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '4px 10px 4px 6px',
                borderRadius: '10px',
                background: '#FFFFFF',
                border: '1px solid rgba(124, 108, 142, 0.22)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: dropdownOpen ? '0 4px 12px rgba(74, 62, 86, 0.1)' : '0 1px 4px rgba(0, 0, 0, 0.04)'
              }}
            >
              <div
                className="profile-avatar-container"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #7C6C8E 0%, #4A3E56 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  flexShrink: 0,
                  boxShadow: '0 2px 6px rgba(124, 108, 142, 0.3)',
                  border: '2px solid #FFFFFF'
                }}
              >
                <span>{initials}</span>
              </div>

              <div className="profile-info-hierarchy" style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: '1.25' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--bg-dark-purple)', letterSpacing: '-0.2px' }}>
                  {ownerName}
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#7C6C8E', marginTop: '1px' }}>
                  Organization Owner
                </span>
              </div>

              <ChevronDown size={18} color="#7C6C8E" style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease', marginLeft: '4px' }} />
            </div>

            {/* DROPDOWN MENU */}
            {dropdownOpen && (
              <div
                className="owner-profile-dropdown"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: '240px',
                  background: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid rgba(124, 108, 142, 0.2)',
                  boxShadow: '0 12px 32px rgba(74, 62, 86, 0.16)',
                  zIndex: 100,
                  overflow: 'hidden'
                }}
              >
                <div style={{ padding: '14px 16px', background: 'rgba(250, 246, 240, 0.65)', borderBottom: '1px solid rgba(124, 108, 142, 0.12)' }}>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>{ownerName}</div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#7C6C8E', marginTop: '2px' }}>Organization Owner</div>
                </div>

                <div style={{ padding: '6px 0' }}>
                  <button
                    onClick={() => { setDropdownOpen(false); navigate('/owner/organization'); }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 16px',
                      border: 'none',
                      background: 'transparent',
                      color: 'var(--bg-dark-purple)',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <Building2 size={16} color="#7C6C8E" />
                    <span>Organization Profile</span>
                  </button>

                  <div style={{ height: '1px', background: 'rgba(124, 108, 142, 0.1)', margin: '4px 0' }} />

                  <button
                    onClick={() => { setDropdownOpen(false); handleLogout(); }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 16px',
                      border: 'none',
                      background: 'transparent',
                      color: '#DC2626',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <LogOut size={16} color="#DC2626" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="portal-content-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default OwnerPortalLayout;
