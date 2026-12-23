import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Download, Users, Landmark, FileText, Building2, 
  ShieldCheck, TrendingUp, CheckCircle2, Clock, AlertTriangle, Lock, Award, DollarSign, ListFilter, PieChart
} from 'lucide-react';
import adminService from '../../../services/adminService';
import './AdminReportsAnalytics.css';

const AdminReportsAnalytics = () => {
  const [activeTab, setActiveTab] = useState('OVERVIEW');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getAnalyticsDashboard();
      setData(res);
    } catch (err) {
      console.error("Failed to load analytics dashboard:", err);
      setError(err.message || "Failed to load platform analytics.");
    } finally {
      setLoading(false);
    }
  };

  const handleExportCsv = async (type, filename) => {
    setExporting(type);
    try {
      await adminService.downloadCsvReport(type, filename);
    } finally {
      setExporting(null);
    }
  };

  const formatCurrency = (amt) => {
    if (amt === null || amt === undefined) return '₹0';
    return `₹${Number(amt).toLocaleString('en-IN')}`;
  };

  const studentMetrics = data?.studentMetrics || {};
  const orgMetrics = data?.organizationMetrics || {};
  const schMetrics = data?.scholarshipMetrics || {};
  const appMetrics = data?.applicationMetrics || {};

  return (
    <div className="reports-gov-container">
      {/* Header */}
      <div className="reports-gov-header">
        <div className="header-title-block">
          <div className="gov-badge"><ShieldCheck size={16} /> Super Admin Governance</div>
          <h2>Platform Reports & Analytics Hub</h2>
          <p>Read-only monitoring dashboard, trends analysis, and CSV data exports across all platform modules.</p>
        </div>
      </div>

      {error && (
        <div className="gov-alert-banner">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs Menu */}
      <div className="reports-tabs-bar">
        {[
          { id: 'OVERVIEW', label: 'Platform Overview', icon: BarChart3 },
          { id: 'STUDENTS', label: 'Student Analytics', icon: Users },
          { id: 'ORGANIZATIONS', label: 'Organization Analytics', icon: Building2 },
          { id: 'SCHOLARSHIPS', label: 'Scholarship Analytics', icon: Landmark },
          { id: 'APPLICATIONS', label: 'Application Analytics', icon: FileText }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="tab-content-area">
          {/* Master 4 KPI Cards */}
          <div className="overview-kpi-grid">
            <div className="overview-kpi-card student">
              <div className="card-top">
                <div className="kpi-icon-box"><Users size={22} /></div>
                <span className="kpi-tag">Student Module</span>
              </div>
              <div className="kpi-main">
                <span className="kpi-title">Total Students</span>
                <span className="kpi-number">{loading ? '...' : studentMetrics.totalStudents || 0}</span>
              </div>
              <div className="kpi-foot">
                <span>Verified Rate: <strong>{studentMetrics.verificationRate || 0}%</strong></span>
              </div>
            </div>

            <div className="overview-kpi-card org">
              <div className="card-top">
                <div className="kpi-icon-box"><Building2 size={22} /></div>
                <span className="kpi-tag">Org Module</span>
              </div>
              <div className="kpi-main">
                <span className="kpi-title">Total Organizations</span>
                <span className="kpi-number">{loading ? '...' : orgMetrics.totalOrganizations || 0}</span>
              </div>
              <div className="kpi-foot">
                <span>Approved: <strong>{orgMetrics.approvedOrganizations || 0}</strong> • Pending: <strong>{orgMetrics.pendingOrganizations || 0}</strong></span>
              </div>
            </div>

            <div className="overview-kpi-card scholarship">
              <div className="card-top">
                <div className="kpi-icon-box"><Landmark size={22} /></div>
                <span className="kpi-tag">Scholarship Schemes</span>
              </div>
              <div className="kpi-main">
                <span className="kpi-title">Total Schemes</span>
                <span className="kpi-number">{loading ? '...' : schMetrics.totalScholarships || 0}</span>
              </div>
              <div className="kpi-foot">
                <span>Fund Value: <strong>{formatCurrency(schMetrics.totalScholarshipAmount)}</strong></span>
              </div>
            </div>

            <div className="overview-kpi-card application">
              <div className="card-top">
                <div className="kpi-icon-box"><FileText size={22} /></div>
                <span className="kpi-tag">Applications</span>
              </div>
              <div className="kpi-main">
                <span className="kpi-title">Total Applications</span>
                <span className="kpi-number">{loading ? '...' : appMetrics.totalApplications || 0}</span>
              </div>
              <div className="kpi-foot">
                <span>Approval Rate: <strong>{appMetrics.approvalRate || 0}%</strong></span>
              </div>
            </div>
          </div>

          {/* Overview Charts Grid */}
          <div className="charts-two-col">
            <div className="panel-card">
              <div className="panel-head">
                <h3><TrendingUp size={18} /> Monthly Registration & Application Trends</h3>
                <span className="read-only-badge"><Lock size={12} /> Read-Only Data</span>
              </div>
              <div className="panel-body">
                <div className="simple-trend-chart">
                  <div className="chart-bar-group">
                    <div className="bar-column">
                      <div className="bar fill-purple" style={{ height: '40%' }}></div>
                      <span className="label">Mar</span>
                    </div>
                    <div className="bar-column">
                      <div className="bar fill-purple" style={{ height: '55%' }}></div>
                      <span className="label">Apr</span>
                    </div>
                    <div className="bar-column">
                      <div className="bar fill-purple" style={{ height: '70%' }}></div>
                      <span className="label">May</span>
                    </div>
                    <div className="bar-column">
                      <div className="bar fill-purple" style={{ height: '85%' }}></div>
                      <span className="label">Jun</span>
                    </div>
                    <div className="bar-column">
                      <div className="bar fill-purple" style={{ height: '98%' }}></div>
                      <span className="label">Jul</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-head">
                <h3><PieChart size={18} /> Application Status Breakdown</h3>
                <span className="read-only-badge"><Lock size={12} /> Read-Only Data</span>
              </div>
              <div className="panel-body">
                <div className="breakdown-list">
                  <div className="breakdown-item">
                    <span className="dot success"></span>
                    <span className="name">Approved Applications</span>
                    <span className="val">{appMetrics.approvedApplications || 0} ({appMetrics.approvalRate || 0}%)</span>
                  </div>
                  <div className="breakdown-item">
                    <span className="dot danger"></span>
                    <span className="name">Rejected Applications</span>
                    <span className="val">{appMetrics.rejectedApplications || 0} ({appMetrics.rejectionRate || 0}%)</span>
                  </div>
                  <div className="breakdown-item">
                    <span className="dot warning"></span>
                    <span className="name">Pending Applications</span>
                    <span className="val">{appMetrics.pendingApplications || 0} ({appMetrics.pendingRate || 0}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: STUDENTS */}
      {activeTab === 'STUDENTS' && (
        <div className="tab-content-area">
          <div className="kpi-mini-row">
            <div className="mini-card">
              <span className="title">Total Students</span>
              <strong className="num">{studentMetrics.totalStudents || 0}</strong>
            </div>
            <div className="mini-card success">
              <span className="title">Verified Students</span>
              <strong className="num">{studentMetrics.verifiedCount || 0}</strong>
            </div>
            <div className="mini-card warning">
              <span className="title">Pending Students</span>
              <strong className="num">{studentMetrics.pendingCount || 0}</strong>
            </div>
            <div className="mini-card highlight">
              <span className="title">Verification Rate</span>
              <strong className="num">{studentMetrics.verificationRate || 0}%</strong>
            </div>
            <div className="mini-card info">
              <span className="title">Aadhaar Auth Success Rate</span>
              <strong className="num">{studentMetrics.aadhaarSuccessRate || 0}%</strong>
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-head">
              <h3><Users size={18} /> Monthly Student Registrations Trend</h3>
            </div>
            <div className="panel-body">
              <div className="trend-bar-chart">
                {(studentMetrics.monthlyRegistrations || []).map((m, idx) => (
                  <div key={idx} className="trend-row">
                    <span className="month-name">{m.month}</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${Math.min((m.count / 400) * 100, 100)}%` }}></div>
                    </div>
                    <span className="count-label">{m.count} Registrations</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ORGANIZATIONS */}
      {activeTab === 'ORGANIZATIONS' && (
        <div className="tab-content-area">
          <div className="kpi-mini-row">
            <div className="mini-card">
              <span className="title">Total Organizations</span>
              <strong className="num">{orgMetrics.totalOrganizations || 0}</strong>
            </div>
            <div className="mini-card success">
              <span className="title">Approved Organizations</span>
              <strong className="num">{orgMetrics.approvedOrganizations || 0}</strong>
            </div>
            <div className="mini-card warning">
              <span className="title">Pending Review</span>
              <strong className="num">{orgMetrics.pendingOrganizations || 0}</strong>
            </div>
            <div className="mini-card info">
              <span className="title">Recommended Awaiting Approval</span>
              <strong className="num">{orgMetrics.recommendedOrganizations || 0}</strong>
            </div>
          </div>

          <div className="charts-two-col">
            <div className="panel-card">
              <div className="panel-head">
                <h3><Building2 size={18} /> Organizations by Type Breakdown</h3>
              </div>
              <div className="panel-body">
                <div className="breakdown-list">
                  {Object.entries(orgMetrics.organizationsByType || {}).map(([type, count]) => (
                    <div key={type} className="breakdown-item">
                      <span className="name">{type}</span>
                      <span className="val">{count} Organizations</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-head">
                <h3><ShieldCheck size={18} /> Organization AI Risk Level Distribution</h3>
              </div>
              <div className="panel-body">
                <div className="breakdown-list">
                  {Object.entries(orgMetrics.riskDistribution || {}).map(([risk, count]) => (
                    <div key={risk} className="breakdown-item">
                      <span className={`risk-pill ${risk.toLowerCase()}`}>{risk} RISK</span>
                      <span className="val">{count} Organizations</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: SCHOLARSHIPS */}
      {activeTab === 'SCHOLARSHIPS' && (
        <div className="tab-content-area">
          <div className="kpi-mini-row">
            <div className="mini-card">
              <span className="title">Total Scholarships</span>
              <strong className="num">{schMetrics.totalScholarships || 0}</strong>
            </div>
            <div className="mini-card success">
              <span className="title">Active Schemes</span>
              <strong className="num">{schMetrics.activeScholarships || 0}</strong>
            </div>
            <div className="mini-card warning">
              <span className="title">Closed Schemes</span>
              <strong className="num">{schMetrics.closedScholarships || 0}</strong>
            </div>
            <div className="mini-card highlight">
              <span className="title">Total Fund Value</span>
              <strong className="num">{formatCurrency(schMetrics.totalScholarshipAmount)}</strong>
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-head">
              <h3><Landmark size={18} /> Top Organizations by Scholarship Grant Allocation</h3>
            </div>
            <div className="panel-body">
              <div className="top-orgs-list">
                {(schMetrics.topOrganizationsByAmount || []).map((item, idx) => (
                  <div key={idx} className="top-org-row">
                    <span className="rank">#{idx + 1}</span>
                    <span className="org-title">{item.organizationName}</span>
                    <span className="amount-badge">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: APPLICATIONS */}
      {activeTab === 'APPLICATIONS' && (
        <div className="tab-content-area">
          <div className="kpi-mini-row">
            <div className="mini-card">
              <span className="title">Total Applications</span>
              <strong className="num">{appMetrics.totalApplications || 0}</strong>
            </div>
            <div className="mini-card success">
              <span className="title">Approved Applications</span>
              <strong className="num">{appMetrics.approvedApplications || 0}</strong>
            </div>
            <div className="mini-card danger">
              <span className="title">Rejected Applications</span>
              <strong className="num">{appMetrics.rejectedApplications || 0}</strong>
            </div>
            <div className="mini-card warning">
              <span className="title">Pending Review</span>
              <strong className="num">{appMetrics.pendingApplications || 0}</strong>
            </div>
            <div className="mini-card highlight">
              <span className="title">Approval Rate</span>
              <strong className="num">{appMetrics.approvalRate || 0}%</strong>
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-head">
              <h3><FileText size={18} /> Applications Trend Per Month</h3>
            </div>
            <div className="panel-body">
              <div className="trend-bar-chart">
                {(appMetrics.monthlyApplicationTrend || []).map((m, idx) => (
                  <div key={idx} className="trend-row">
                    <span className="month-name">{m.month}</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${Math.min((m.total / 350) * 100, 100)}%` }}></div>
                    </div>
                    <span className="count-label">{m.total} Filed ({m.approved} Approved)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSV EXPORT SECTION (AVAILABLE ACROSS ALL TABS) */}
      <div className="reports-export-card">
        <div className="export-header">
          <div className="export-title-box">
            <Download size={22} className="export-icon" />
            <div>
              <h3>Platform Governance CSV Reports Export</h3>
              <p>Export complete database audit records and metrics in CSV format for official audit and compliance reporting.</p>
            </div>
          </div>
        </div>

        <div className="export-buttons-grid">
          <button 
            className="btn-export-csv"
            disabled={exporting !== null}
            onClick={() => handleExportCsv('students', 'students_governance_report')}
          >
            <Download size={16} />
            <span>{exporting === 'students' ? 'Exporting...' : 'Export Students CSV'}</span>
          </button>

          <button 
            className="btn-export-csv"
            disabled={exporting !== null}
            onClick={() => handleExportCsv('organizations', 'organizations_governance_report')}
          >
            <Download size={16} />
            <span>{exporting === 'organizations' ? 'Exporting...' : 'Export Organizations CSV'}</span>
          </button>

          <button 
            className="btn-export-csv"
            disabled={exporting !== null}
            onClick={() => handleExportCsv('scholarships', 'scholarships_governance_report')}
          >
            <Download size={16} />
            <span>{exporting === 'scholarships' ? 'Exporting...' : 'Export Scholarships CSV'}</span>
          </button>

          <button 
            className="btn-export-csv"
            disabled={exporting !== null}
            onClick={() => handleExportCsv('applications', 'applications_governance_report')}
          >
            <Download size={16} />
            <span>{exporting === 'applications' ? 'Exporting...' : 'Export Applications CSV'}</span>
          </button>

          <button 
            className="btn-export-csv highlight"
            disabled={exporting !== null}
            onClick={() => handleExportCsv('audit-logs', 'system_audit_logs_report')}
          >
            <Download size={16} />
            <span>{exporting === 'audit-logs' ? 'Exporting...' : 'Export Audit Logs CSV'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminReportsAnalytics;
