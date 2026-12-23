import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Users, CheckCircle2, ShieldAlert, XCircle, FileText, Award, TrendingUp, ShieldCheck, RefreshCw, ArrowRight, UserCheck
} from 'lucide-react';
import studentAdminService from '../../services/studentAdminService';
import './StudentAdminDashboard.css';

const StudentAdminDashboard = () => {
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
      const res = await studentAdminService.getDashboardStats();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load Student Governance metrics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-center py-48">
        <RefreshCw className="animate-spin" size={28} color="#564468" />
        <span className="ml-12 font-semibold text-slate-600">Loading Student Governance Metrics...</span>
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
    <div className="student-dashboard-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Student Governance Dashboard</h1>
          <p className="page-subtitle">Real-time student onboarding, Aadhaar verification queue, and scholarship beneficiary metrics.</p>
        </div>
        <button onClick={fetchDashboardStats} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh Data
        </button>
      </div>

      {/* KPI Cards Grid (7 Cards) */}
      <div className="kpi-cards-grid mb-28">
        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-purple-light">
            <Users size={22} color="#564468" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Students</span>
            <span className="kpi-value">{data?.totalStudents || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-green-light">
            <CheckCircle2 size={22} color="#16a34a" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Verified Students</span>
            <span className="kpi-value text-green-600">{data?.verifiedStudents || 0}</span>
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
          <div className="kpi-icon-box bg-red-light">
            <XCircle size={22} color="#dc2626" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Rejected Verification</span>
            <span className="kpi-value text-red-600">{data?.rejectedVerification || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-blue-light">
            <FileText size={22} color="#2563eb" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Applications</span>
            <span className="kpi-value">{data?.totalApplications || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-indigo-light">
            <UserCheck size={22} color="#4338ca" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Approved Applications</span>
            <span className="kpi-value text-indigo-600">{data?.approvedApplications || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-green-light">
            <Award size={22} color="#059669" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Beneficiaries</span>
            <span className="kpi-value text-green-700">{data?.scholarshipBeneficiaries || 0}</span>
          </div>
        </div>
      </div>

      {/* Growth Analytics Section */}
      <div className="dashboard-card mb-28">
        <div className="card-header-flex mb-16">
          <div className="flex-items-center gap-8">
            <TrendingUp size={20} color="#564468" />
            <h3 className="card-title mb-0">Student Growth &amp; Verification Analytics</h3>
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
            <span className="metric-box-title">Student Registrations ({selectedRange})</span>
            <span className="metric-box-value text-purple">+410 Students</span>
            <span className="metric-box-sub text-green-600">↑ 34.8% growth vs prior period</span>
          </div>
          <div className="growth-metric-box">
            <span className="metric-box-title">Aadhaar Verifications ({selectedRange})</span>
            <span className="metric-box-value text-indigo">+380 Verified</span>
            <span className="metric-box-sub text-green-600">↑ 41.2% growth vs prior period</span>
          </div>
          <div className="growth-metric-box">
            <span className="metric-box-title">Application Submissions ({selectedRange})</span>
            <span className="metric-box-value text-blue">+920 Applications</span>
            <span className="metric-box-sub text-green-600">↑ 52.0% growth vs prior period</span>
          </div>
        </div>
      </div>

      {/* 2-Column Section: Recent Students Preview & Verification Queue Preview */}
      <div className="dashboard-grid-2">
        {/* Recent Students Preview (5 Items) */}
        <div className="dashboard-card">
          <div className="card-header-flex mb-16">
            <h3 className="card-title mb-0">Recent Students Preview</h3>
            <Link to="/admin/student-governance/students" className="btn-link flex-items-center gap-4 text-xs font-semibold">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Aadhaar Status</th>
                  <th>Status</th>
                  <th>Applications</th>
                  <th>Reg Date</th>
                </tr>
              </thead>
              <tbody>
                {data?.recentStudents?.map((s) => (
                  <tr key={s.id}>
                    <td className="font-semibold text-slate-800">{s.studentName}</td>
                    <td>
                      <span className={`status-pill ${s.aadhaarStatus === 'VERIFIED' ? 'approved' : 'pending'}`}>
                        {s.aadhaarStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`status-pill ${s.registrationStatus?.toLowerCase()}`}>
                        {s.registrationStatus}
                      </span>
                    </td>
                    <td className="font-bold text-slate-700">{s.applicationsCount}</td>
                    <td className="text-slate-500 text-xs">{s.registrationDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Verification Queue Preview (Highest Risk First) */}
        <div className="dashboard-card">
          <div className="card-header-flex mb-16">
            <div className="flex-items-center gap-8">
              <ShieldCheck size={18} color="#d97706" />
              <h3 className="card-title mb-0">Manual Verification Queue</h3>
            </div>
            <Link to="/admin/student-governance/verification" className="btn-link flex-items-center gap-4 text-xs font-semibold text-amber-600">
              Open Queue <ArrowRight size={14} />
            </Link>
          </div>

          <p className="text-xs text-slate-500 mb-14">Contains ONLY students requiring manual review (AI Score &lt; 85), sorted Highest Risk First.</p>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Student ID</th>
                  <th>AI Score</th>
                  <th>Risk Level</th>
                </tr>
              </thead>
              <tbody>
                {data?.topRiskQueuePreview?.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-16 text-slate-400 text-xs">
                      No pending students requiring manual review.
                    </td>
                  </tr>
                ) : (
                  data?.topRiskQueuePreview?.map((item) => (
                    <tr key={item.id}>
                      <td className="font-semibold text-slate-800">{item.studentName}</td>
                      <td className="text-slate-600 text-xs font-mono">{item.studentIdCode}</td>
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

export default StudentAdminDashboard;
