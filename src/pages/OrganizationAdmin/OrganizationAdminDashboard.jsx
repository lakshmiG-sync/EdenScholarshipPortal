import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Building2, ShieldAlert, CheckCircle2, XCircle, Landmark, FileText, ArrowRight, TrendingUp, AlertTriangle, ShieldCheck, RefreshCw, HelpCircle
} from 'lucide-react';
import organizationAdminService from '../../services/organizationAdminService';
import './OrganizationAdminDashboard.css';

const OrganizationAdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selectedRange, setSelectedRange] = useState('30 Days');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await organizationAdminService.getDashboardStats();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load Organization Governance Dashboard stats.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-center py-48">
        <RefreshCw className="animate-spin" size={28} color="#564468" />
        <span className="ml-12 font-semibold text-slate-600">Loading Organization Governance Metrics...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="auth-error-alert my-24">
        <span>{error}</span>
        <button onClick={fetchDashboardStats} className="btn-link ml-12">Retry</button>
      </div>
    );
  }

  return (
    <div className="org-dashboard-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Organization Governance Dashboard</h1>
          <p className="page-subtitle">Real-time organization onboarding, verification queue, and compliance metrics.</p>
        </div>
        <button onClick={fetchDashboardStats} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh Data
        </button>
      </div>
      <br></br>
      {/* KPI Cards Grid (7 Cards) */}
      <div className="kpi-cards-grid mb-28">
        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-purple-light">
            <Building2 size={22} color="#564468" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Organizations</span>
            <span className="kpi-value">{data?.totalOrganizations || 0}</span>
          </div>
        </div>
        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-green-light">
            <CheckCircle2 size={22} color="#16a34a" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Verified Organizations</span>
            <span className="kpi-value text-green-600">{data?.verifiedOrganizations || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-amber-light">
            <ShieldAlert size={22} color="#d97706" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Pending Verification</span>
            <span className="kpi-value text-amber-600">{data?.pendingVerification || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-indigo-light">
            <HelpCircle size={22} color="#4338ca" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Under Review</span>
            <span className="kpi-value text-indigo-600">{data?.underReviewOrganizations || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-red-light">
            <XCircle size={22} color="#dc2626" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Rejected Organizations</span>
            <span className="kpi-value text-red-600">{data?.rejectedOrganizations || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-blue-light">
            <Landmark size={22} color="#2563eb" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Active Scholarships</span>
            <span className="kpi-value">{data?.totalScholarships || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-indigo-light">
            <FileText size={22} color="#4f46e5" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Applications</span>
            <span className="kpi-value">{data?.totalApplications || 0}</span>
          </div>
        </div>
      </div>
      <br></br>
      {/* Growth Analytics Section */}
      <div className="dashboard-card mb-28">
        <div className="card-header-flex mb-16">
          <div className="flex-items-center gap-8">
            <TrendingUp size={20} color="#564468" />
            <h3 className="card-title mb-0">Platform Growth Analytics</h3>
          </div>
          <div className="range-filter-buttons">
            {['7 Days', '30 Days', '90 Days', '12 Months'].map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setSelectedRange(range)}
                className={`range-btn ${selectedRange === range ? 'active' : ''}`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        <div className="growth-metrics-grid">
          <div className="growth-metric-box">
            <span className="metric-box-title">Organization Registrations ({selectedRange})</span>
            <span className="metric-box-value text-purple">+12 Orgs</span>
            <span className="metric-box-sub text-green-600">↑ 18.5% growth vs prior period</span>
          </div>
          <div className="growth-metric-box">
            <span className="metric-box-title">Scholarship Creation ({selectedRange})</span>
            <span className="metric-box-value text-indigo">+18 Schemes</span>
            <span className="metric-box-sub text-green-600">↑ 24.2% growth vs prior period</span>
          </div>
          <div className="growth-metric-box">
            <span className="metric-box-title">Student Applications ({selectedRange})</span>
            <span className="metric-box-value text-blue">+190 Submissions</span>
            <span className="metric-box-sub text-green-600">↑ 31.0% growth vs prior period</span>
          </div>
        </div>
      </div>
      <br></br>

      {/* 2-Column Section: Recent Organizations & Verification Queue Preview */}
      <div className="dashboard-grid-2">
        {/* Recent Organizations */}
        <div className="dashboard-card">
          <div className="card-header-flex mb-16">
            <h3 className="card-title mb-0">Recent Organizations</h3>
            <Link to="/admin/org-governance/organizations" className="btn-link flex-items-center gap-4 text-xs font-semibold">
              View Directory <ArrowRight size={14} />
            </Link>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>Reg Number</th>
                  <th>Status</th>
                  <th>AI Score</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data?.recentOrganizations?.map((org) => (
                  <tr key={org.id}>
                    <td className="font-semibold text-slate-800">{org.organizationName}</td>
                    <td className="text-slate-600">{org.registrationNumber || 'N/A'}</td>
                    <td>
                      <span className={`status-pill ${org.verificationStatus?.toLowerCase()}`}>
                        {org.verificationStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`ai-score-pill ${org.aiVerificationScore >= 85 ? 'high' : 'medium'}`}>
                        {org.aiVerificationScore}/100
                      </span>
                    </td>
                    <td>
                      <Link to="/admin/org-governance/organizations" className="btn-table-action">
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Manual Verification Queue Preview (Highest Risk First) */}
        <div className="dashboard-card">
          <div className="card-header-flex mb-16">
            <div className="flex-items-center gap-8">
              <ShieldCheck size={18} color="#d97706" />
              <h3 className="card-title mb-0">Manual Verification Queue</h3>
            </div>
            <Link to="/admin/org-governance/verification" className="btn-link flex-items-center gap-4 text-xs font-semibold text-amber-600">
              Open Queue <ArrowRight size={14} />
            </Link>
          </div>

          <p className="text-xs text-slate-500 mb-14">Contains ONLY organizations requiring manual review (AI Score &lt; 85), sorted Highest Risk First.</p>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>AI Score</th>
                  <th>Risk Level</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.topRiskQueuePreview?.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-16 text-slate-400 text-xs">
                      No pending organizations requiring manual review.
                    </td>
                  </tr>
                ) : (
                  data?.topRiskQueuePreview?.map((item) => (
                    <tr key={item.id}>
                      <td className="font-semibold text-slate-800">{item.organizationName}</td>
                      <td>
                        <span className={`ai-score-pill ${item.aiVerificationScore < 70 ? 'low' : (item.aiVerificationScore < 85 ? 'medium' : 'high')}`}>
                          {item.aiVerificationScore}/100
                        </span>
                      </td>
                      <td>
                        <span className={`risk-pill ${item.riskLevel?.toLowerCase()}`}>
                          {item.riskLevel} Risk
                        </span>
                      </td>
                      <td>
                        <span className="status-pill pending">
                          MANUAL REVIEW
                        </span>
                      </td>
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

export default OrganizationAdminDashboard;
