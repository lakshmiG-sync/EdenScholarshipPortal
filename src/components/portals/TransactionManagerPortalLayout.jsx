import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CreditCard, Layers, DollarSign,
  FileBarChart, History, User, Settings, LogOut, Menu, X, ShieldCheck
} from 'lucide-react';
import authService from '../../services/authService';
import organizationService from '../../services/organizationService';
import './PortalSidebar.css';
import './PortalHeader.css';
import './PortalLayout.css';

const TransactionManagerPortalLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    organizationService.getProfile()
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
    : currentUser?.email?.split('@')[0] || 'Transaction Manager';

  const roleDisplay = profile?.designation || 'Transaction Manager';

  return (
    <div className="portal-root-layout" style={{ backgroundColor: 'var(--bg-main, #FAF6F0)', minHeight: '100vh' }}>
      {/* TRANSACTION MANAGER SIDEBAR */}
      <aside className={`portal-sidebar ${collapsed ? 'collapsed' : ''}`} style={{ backgroundColor: '#2D1557' }}>
        
        {/* BRAND HEADER */}
        <div className="portal-sidebar-brand" style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          {!collapsed ? (
            <div>
              <span className="brand-title" style={{ fontSize: '1.25rem', fontWeight: 900, color: '#FFFFFF', letterSpacing: '0.8px', display: 'block' }}>
                EDEN
              </span>
              <span className="brand-sub" style={{ fontSize: '0.62rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.8px', marginTop: '2px' }}>
                TRANSACTION MANAGER
              </span>
            </div>
          ) : (
            <span style={{ fontSize: '1rem', fontWeight: 900, color: '#FFFFFF' }}>ED</span>
          )}
        </div>

        {/* SIDEBAR NAVIGATION MENU */}
        <nav className="portal-nav-menu" style={{ padding: '16px 8px' }}>
          <NavLink
            to="/transaction/dashboard"
            end
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={18} />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>

          <NavLink
            to="/transaction/payment-queue"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <CreditCard size={18} />
            {!collapsed && <span>Payment Queue</span>}
          </NavLink>

          <NavLink
            to="/disbursement/batches"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <Layers size={18} />
            {!collapsed && <span>Batch Disbursements</span>}
          </NavLink>

          <NavLink
            to="/transaction/transactions"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <DollarSign size={18} />
            {!collapsed && <span>Transactions</span>}
          </NavLink>

          <NavLink
            to="/disbursement/reports"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <FileBarChart size={18} />
            {!collapsed && <span>Reports</span>}
          </NavLink>

          <NavLink
            to="/disbursement/audit"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <History size={18} />
            {!collapsed && <span>Audit Logs</span>}
          </NavLink>

          <div style={{ margin: '16px 12px 8px', borderTop: '1px solid rgba(255,255,255,0.08)' }} />

          <NavLink
            to="/disbursement/profile"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <User size={18} />
            {!collapsed && <span>Profile</span>}
          </NavLink>

          <NavLink
            to="/disbursement/settings"
            className={({ isActive }) => `portal-nav-item ${isActive ? 'active' : ''}`}
          >
            <Settings size={18} />
            {!collapsed && <span>Settings</span>}
          </NavLink>
        </nav>

        {/* USER PROFILE FOOTER */}
        <div className="portal-sidebar-footer" style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          {!collapsed && (
            <div style={{ marginBottom: '12px', fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)' }}>
              <div style={{ fontWeight: 700, color: '#FFFFFF' }}>{displayName}</div>
              <div style={{ fontSize: '0.7rem', color: '#E9D5FF' }}>{roleDisplay}</div>
            </div>
          )}
          <button onClick={handleLogout} className="portal-logout-btn" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.85)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="portal-main-wrapper" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header className="portal-header" style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid var(--border-color, #E6DFD5)', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="toggle-sidebar-btn"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2D1557' }}
              title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {collapsed ? <Menu size={20} /> : <X size={20} />}
            </button>
            <span style={{ backgroundColor: '#F3E8FF', color: '#2D1557', fontWeight: 700, padding: '4px 12px', borderRadius: '16px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '6px', border: '1px solid #E9D5FF' }}>
              <DollarSign size={14} /> Transaction Manager
            </span>
          </div>

          <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ textAlign: 'right' }}>
              <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1F2937' }}>{displayName}</span>
              <span style={{ display: 'block', fontSize: '0.72rem', color: '#6B7280' }}>{currentUser?.email}</span>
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

export default TransactionManagerPortalLayout;
