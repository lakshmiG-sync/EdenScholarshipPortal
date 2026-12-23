import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, Users, FileText, Clock, AlertCircle, RefreshCw, ArrowRight, Eye, User, TrendingUp
} from 'lucide-react';
import adminService from '../../services/adminService';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getDashboardSummary();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard statistics from backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="admin-layout-container flex-column flex-center py-40">
        <RefreshCw className="animate-spin mb-16" size={32} color="#564468" />
        <p className="text-muted font-medium">Loading Super Admin Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-layout-container py-40">
        <div className="dashboard-error-card info-block-card text-center py-40 my-20">
          <AlertCircle size={40} color="#DC2626" className="mb-12" />
          <h3 className="text-danger mb-8">Unable to load dashboard data</h3>
          <p className="text-muted mb-20">{error}</p>
          <button onClick={fetchDashboardData} className="btn-create-sch">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  const {
    totalOrganisations = 0,
    totalOrganizationsCount = 0,
    totalApplicants = 0,
    totalStudents = 0,
    totalApplications = 0,
    annualUsers = 0,
    applicationTrend = [],
    topOrganizations = [],
    recentStudents = []
  } = data || {};

  const orgCount = totalOrganisations || totalOrganizationsCount;
  const applicantCount = totalApplicants || totalStudents;

  const totalTrendVolume = applicationTrend.reduce((sum, item) => sum + (item.count || 0), 0);
  const hasTrendData = totalApplications > 0 && applicationTrend.length > 0 && totalTrendVolume > 0;
  const maxTrendCount = Math.max(...applicationTrend.map(t => t.count || 0), 1);

  const fallbackMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];

  return (
    <div className="admin-dashboard-page animate-fade-in">
      {/* Header Banner */}
      <div className="admin-dashboard-welcome">
        <div>
          <h1 className="admin-welcome-title">Super Admin Platform Overview</h1>
          <p className="admin-welcome-subtitle">Real-time governance, scholarship applications, and candidate registration statistics.</p>
        </div>
        <button onClick={fetchDashboardData} className="top-sch-row flex-items-center gap-8 border-none cursor-pointer">
          <RefreshCw size={14} /> Refresh Data
        </button>
      </div>

      {/* SECTION 1: 4 KPI SUMMARY CARDS */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Total Organisations</span>
            <div className="stat-icon-bg"><Building2 size={18} color="#2563EB" /></div>
          </div>
          <div className="stat-card-val-row mt-8">
            <strong className="stat-big-num">{orgCount}</strong>
          </div>
          <span className="text-muted text-xs">Registered organizations</span>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Total Applicants</span>
            <div className="stat-icon-bg"><Users size={18} color="#6B46C1" /></div>
          </div>
          <div className="stat-card-val-row mt-8">
            <strong className="stat-big-num">{applicantCount}</strong>
          </div>
          <span className="text-muted text-xs">Registered candidates</span>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Total Applications</span>
            <div className="stat-icon-bg"><FileText size={18} color="#D97706" /></div>
          </div>
          <div className="stat-card-val-row mt-8">
            <strong className="stat-big-num">{totalApplications}</strong>
          </div>
          <span className="text-muted text-xs">Submitted requests</span>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-header flex-between">
            <span className="stat-card-title">Annual Users</span>
            <div className="stat-icon-bg"><Clock size={18} color="#10B981" /></div>
          </div>
          <div className="stat-card-val-row mt-8">
            <strong className="stat-big-num text-success">{annualUsers || applicantCount}</strong>
          </div>
          <span className="text-muted text-xs">Created past 365 days</span>
        </div>
      </div>

      {/* SECTION 2: APPLICATION TREND GRAPH */}
      <div className="comm-panel-card">
        <div className="panel-header-flex flex-between mb-16">
          <div>
            <h3 className="panel-title flex-items-center gap-8">
              <TrendingUp size={18} color="#564468" /> Applications Activity Trend
            </h3>
            <p className="text-muted text-xs mt-4">Monthly application creation activity based on database timestamps</p>
          </div>
        </div>

        {!hasTrendData ? (
          <div className="line-chart-wrapper">
            <div className="flex-column flex-center py-28 text-center" style={{ minHeight: '140px', borderBottom: '1px dashed var(--border-color)' }}>
              <TrendingUp size={28} color="#94A3B8" className="mb-8" />
              <h4 className="font-bold text-main m-0" style={{ fontSize: '0.95rem' }}>No application activity yet</h4>
              <p className="text-muted text-xs mt-4" style={{ maxWidth: '380px' }}>
                Application trends will appear here once applications are submitted.
              </p>
            </div>
            <div className="chart-months-labels mt-12 flex-between text-muted" style={{ fontSize: '0.8rem' }}>
              {(applicationTrend.length > 0 ? applicationTrend.map(t => t.month) : fallbackMonths).map((m, idx) => (
                <span key={idx} style={{ flex: 1, textAlign: 'center' }}><strong>{m}</strong></span>
              ))}
            </div>
          </div>
        ) : (
          <div className="line-chart-wrapper">
            <div className="flex-between gap-12 py-12" style={{ alignItems: 'flex-end', height: '180px', borderBottom: '1px solid var(--border-color)' }}>
              {applicationTrend.map((t, idx) => {
                const heightPct = Math.max(Math.round(((t.count || 0) / maxTrendCount) * 100), 12);
                return (
                  <div key={idx} className="flex-column flex-center gap-8" style={{ flex: 1 }}>
                    <span className="text-xs font-bold text-main">{t.count || 0}</span>
                    <div
                      style={{
                        width: '70%',
                        maxHeight: '130px',
                        height: `${heightPct}%`,
                        background: 'linear-gradient(180deg, #6B46C1 0%, #9F7AEA 100%)',
                        borderRadius: '6px 6px 0 0',
                        transition: 'height 0.4s ease'
                      }}
                      title={`${t.month}: ${t.count} applications`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="chart-months-labels mt-12 flex-between text-muted" style={{ fontSize: '0.8rem' }}>
              {applicationTrend.map((t, idx) => (
                <span key={idx} style={{ flex: 1, textAlign: 'center' }}><strong>{t.month}</strong></span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3 & 4: TOP ORGANISATIONS & RECENT STUDENTS */}
      <div className="admin-middle-grid">
        {/* SECTION 3: TOP ORGANISATIONS */}
        <div className="comm-panel-card">
          <div className="panel-header-flex flex-between mb-16">
            <div>
              <h3 className="panel-title flex-items-center gap-8"><Building2 size={18} color="#2563EB" /> Top Organisations</h3>
              <p className="text-muted text-xs mt-4">Top 5 organisations ranked by total applications received</p>
            </div>
          </div>

          <div className="table-card-wrapper">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Organisation</th>
                  <th>Type</th>
                  <th>Applications</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {topOrganizations.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-20 text-muted">No organisations found.</td>
                  </tr>
                ) : (
                  topOrganizations.map((o) => (
                    <tr key={o.id}>
                      <td><strong>{o.organizationName}</strong></td>
                      <td>{o.organizationType || 'Institution'}</td>
                      <td><strong className="text-purple-700">{o.docsSubmittedCount || o.applicationsCount || 0}</strong></td>
                      <td>
                        <span className={`status-pill ${o.verificationStatus ? o.verificationStatus.toLowerCase() : 'pending'}`}>
                          {o.verificationStatus || 'PENDING'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 4: RECENT STUDENTS */}
        <div className="comm-panel-card">
          <div className="panel-header-flex flex-between mb-16">
            <div>
              <h3 className="panel-title flex-items-center gap-8"><Users size={18} color="#6B46C1" /> Recent Students</h3>
              <p className="text-muted text-xs mt-4">Latest 10 registered candidate profiles</p>
            </div>
          </div>

          <div className="table-card-wrapper">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-20 text-muted">No student candidates recorded.</td>
                  </tr>
                ) : (
                  recentStudents.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div className="flex-items-center gap-8">
                          <User size={14} color="#564468" />
                          <span>{s.name}</span>
                        </div>
                      </td>
                      <td>{s.email}</td>
                      <td>
                        <span className={`status-pill ${s.status ? s.status.toLowerCase() : 'draft'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>{s.joinedDate}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
