import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Landmark, FileText, ShieldCheck,
  Building2, BarChart3, Settings, ScrollText, Bell, Shield
} from 'lucide-react';
import './AdminSidebar.css';

const AdminSidebar = ({ collapsed }) => {
  const location = useLocation();
  const userRole = localStorage.getItem('eden_user_role') || 'SUPER_ADMIN';

  const isStudentAdmin = userRole === 'STUDENT_ADMIN';
  const isOrgAdmin = userRole === 'ORGANIZATION_ADMIN';
  const isSuperAdmin = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';

  // Sub-path checking for active state
  const isStudentGovActive = location.pathname.includes('/governance/students') || location.pathname.includes('/student-governance');
  const isOrgGovActive = location.pathname.includes('/governance/organizations') || location.pathname.includes('/org-governance');

  return (
    <aside className={`admin-sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Brand Header */}
      <div className="admin-sidebar-brand">
        <div className="admin-logo-box">
          <Shield size={26} color="#7C6C8E" />
        </div>
        {!collapsed && (
          <div className="admin-brand-text">
            <span className="brand-title">EDEN</span>
            <span className="brand-sub">
              {isStudentAdmin ? 'STUDENT GOVERNANCE' : (isOrgAdmin ? 'ORGANIZATION GOVERNANCE' : 'ADMIN PORTAL')}
            </span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <nav className="admin-nav-menu">
        {/* STUDENT_ADMIN SIDEBAR (6 ITEMS) */}
        {isStudentAdmin && (
          <>
            <NavLink
              to="/admin/governance/students/dashboard"
              end
              className={({ isActive }) => `admin-nav-item ${isActive || location.pathname.endsWith('/students/dashboard') ? 'active' : ''}`}
            >
              <LayoutDashboard size={18} />
              {!collapsed && <span>Dashboard</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/students/students"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <Users size={18} />
              {!collapsed && <span>Students</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/students/verification"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <ShieldCheck size={18} />
              {!collapsed && <span>Verification</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/students/applications"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <FileText size={18} />
              {!collapsed && <span>Applications</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/students/reports"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <BarChart3 size={18} />
              {!collapsed && <span>Reports &amp; Analytics</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/students/notifications"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <Bell size={18} />
              {!collapsed && <span>Notifications</span>}
            </NavLink>
          </>
        )}

        {/* ORGANIZATION_ADMIN SIDEBAR (6 ITEMS) */}
        {isOrgAdmin && (
          <>
            <NavLink
              to="/admin/governance/organizations/dashboard"
              end
              className={({ isActive }) => `admin-nav-item ${isActive || location.pathname.endsWith('/organizations/dashboard') ? 'active' : ''}`}
            >
              <LayoutDashboard size={18} />
              {!collapsed && <span>Dashboard</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/organizations/organizations"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <Building2 size={18} />
              {!collapsed && <span>Organizations</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/organizations/verification"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <ShieldCheck size={18} />
              {!collapsed && <span>Verification</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/organizations/scholarships"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <Landmark size={18} />
              {!collapsed && <span>Scholarships</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/organizations/reports"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <BarChart3 size={18} />
              {!collapsed && <span>Reports &amp; Analytics</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/organizations/notifications"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <Bell size={18} />
              {!collapsed && <span>Notifications</span>}
            </NavLink>
          </>
        )}

        {/* SUPER_ADMIN SIDEBAR (9 ITEMS OVERVIEW) */}
        {isSuperAdmin && (
          <>
            <NavLink
              to="/admin/dashboard"
              end
              className={({ isActive }) => `admin-nav-item ${isActive && !isStudentGovActive && !isOrgGovActive ? 'active' : ''}`}
            >
              <LayoutDashboard size={18} />
              {!collapsed && <span>Dashboard</span>}
            </NavLink>

            <NavLink
              to="/admin/admin-management"
              className={({ isActive }) => `admin-nav-item ${location.pathname.startsWith('/admin/admin-management') ? 'active' : ''}`}
            >
              <Shield size={18} />
              {!collapsed && <span>Admin Management</span>}
            </NavLink>

            {!collapsed && <div className="nav-section-header">Governance Oversight</div>}

            <NavLink
              to="/admin/governance/students/dashboard"
              className={({ isActive }) => `admin-nav-item ${isStudentGovActive ? 'active' : ''}`}
            >
              <Users size={18} />
              {!collapsed && <span>Student Governance</span>}
            </NavLink>

            <NavLink
              to="/admin/governance/organizations/dashboard"
              className={({ isActive }) => `admin-nav-item ${isOrgGovActive ? 'active' : ''}`}
            >
              <Building2 size={18} />
              {!collapsed && <span>Organization Governance</span>}
            </NavLink>

            <NavLink
              to="/admin/reports"
              className={({ isActive }) => `admin-nav-item ${location.pathname === '/admin/reports' ? 'active' : ''}`}
            >
              <BarChart3 size={18} />
              {!collapsed && <span>Reports &amp; Analytics</span>}
            </NavLink>

            <NavLink
              to="/admin/notifications"
              className={({ isActive }) => `admin-nav-item ${location.pathname === '/admin/notifications' ? 'active' : ''}`}
            >
              <Bell size={18} />
              {!collapsed && <span>Notifications</span>}
            </NavLink>

            <NavLink
              to="/admin/audit"
              className={({ isActive }) => `admin-nav-item ${location.pathname === '/admin/audit' ? 'active' : ''}`}
            >
              <ScrollText size={18} />
              {!collapsed && <span>Audit Logs</span>}
            </NavLink>

            <NavLink
              to="/admin/settings"
              className={({ isActive }) => `admin-nav-item ${location.pathname === '/admin/settings' ? 'active' : ''}`}
            >
              <Settings size={18} />
              {!collapsed && <span>System Settings</span>}
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
};

export default AdminSidebar;
