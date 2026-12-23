import React, { useState, useEffect } from 'react';
import {
  TrendingUp, Download, FileText, CheckCircle2, XCircle, ShieldAlert, BarChart2, PieChart, RefreshCw
} from 'lucide-react';
import studentAdminService from '../../services/studentAdminService';

const StudentReports = () => {
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentAdminService.getGovernanceReports();
      setReports(res);
    } catch (err) {
      setError(err.message || 'Failed to load Student Governance Reports.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Metric,Value\n"
      + `Approval Rate,${reports?.approvalRate || 0}%\n`
      + `Rejection Rate,${reports?.rejectionRate || 0}%\n`
      + "Jan Registrations,45\nFeb Registrations,120\nMar Registrations,240\nApr Registrations,410\n";
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `student_governance_reports_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex-center py-48">
        <RefreshCw className="animate-spin" size={28} color="#564468" />
        <span className="ml-12 font-semibold text-slate-600">Loading Student Reports &amp; Analytics...</span>
      </div>
    );
  }

  return (
    <div className="student-reports-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Reports &amp; Governance Analytics</h1>
          <p className="page-subtitle">Platform-wide student registration trends, verification compliance, approval rates, and risk distribution analytics.</p>
        </div>
        <div className="flex-items-center gap-10">
          <button type="button" onClick={handleExportPDF} className="btn-secondary-sm flex-items-center gap-6">
            <Download size={14} /> Export PDF
          </button>
          <button type="button" onClick={handleExportExcel} className="btn-secondary-sm flex-items-center gap-6" style={{ background: '#059669', color: '#fff', borderColor: '#059669' }}>
            <FileText size={14} /> Export Excel
          </button>
        </div>
      </div>

      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* KPI Cards Grid */}
      <div className="kpi-cards-grid mb-28">
        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-green-light">
            <CheckCircle2 size={22} color="#16a34a" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Platform Approval Rate</span>
            <span className="kpi-value text-green-600">{reports?.approvalRate || 0}%</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-red-light">
            <XCircle size={22} color="#dc2626" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Platform Rejection Rate</span>
            <span className="kpi-value text-red-600">{reports?.rejectionRate || 0}%</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-purple-light">
            <TrendingUp size={22} color="#564468" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Verification Growth</span>
            <span className="kpi-value text-purple">+41.2%</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-amber-light">
            <ShieldAlert size={22} color="#d97706" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">High Risk Profiles</span>
            <span className="kpi-value text-amber-600">6.0%</span>
          </div>
        </div>
      </div>

      {/* Analytics Breakdown Grid */}
      <div className="grid-2-cols gap-24 mb-28">
        {/* Registration & Verification Growth Bar */}
        <div className="dashboard-card">
          <div className="flex-items-center gap-8 mb-16 border-b border-slate-200 pb-12">
            <BarChart2 size={18} color="#564468" />
            <h3 className="card-title mb-0">Student Registration &amp; Verification Growth</h3>
          </div>

          <div className="space-y-16">
            {reports?.verificationTrends?.map((trend, idx) => (
              <div key={idx} className="space-y-4 text-xs">
                <div className="flex-between font-semibold text-slate-700">
                  <span>{trend.month} 2026</span>
                  <span>{trend.verified} Verified / {trend.pending} Pending</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
                  <div className="bg-purple h-full" style={{ width: `${(trend.verified / (trend.verified + trend.pending + trend.rejected || 1)) * 100}%` }}></div>
                  <div className="bg-amber-400 h-full" style={{ width: `${(trend.pending / (trend.verified + trend.pending + trend.rejected || 1)) * 100}%` }}></div>
                  <div className="bg-red-400 h-full" style={{ width: `${(trend.rejected / (trend.verified + trend.pending + trend.rejected || 1)) * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Distribution Breakdown */}
        <div className="dashboard-card">
          <div className="flex-items-center gap-8 mb-16 border-b border-slate-200 pb-12">
            <PieChart size={18} color="#564468" />
            <h3 className="card-title mb-0">Verification Risk Distribution</h3>
          </div>

          <div className="space-y-16 text-xs">
            <div className="p-12 bg-green-50 border border-green-200 rounded-lg flex-between">
              <div>
                <span className="font-bold text-slate-800 block">Low Risk (AI Score &ge; 85)</span>
                <span className="text-slate-500">Auto-approved without manual review</span>
              </div>
              <span className="font-bold text-lg text-green-700">72%</span>
            </div>

            <div className="p-12 bg-amber-50 border border-amber-200 rounded-lg flex-between">
              <div>
                <span className="font-bold text-slate-800 block">Medium Risk (AI Score 70 - 84)</span>
                <span className="text-slate-500">Manual review queue priority 2</span>
              </div>
              <span className="font-bold text-lg text-amber-700">22%</span>
            </div>

            <div className="p-12 bg-red-50 border border-red-200 rounded-lg flex-between">
              <div>
                <span className="font-bold text-slate-800 block">High Risk (AI Score &lt; 70)</span>
                <span className="text-slate-500">Manual review queue priority 1 (Top)</span>
              </div>
              <span className="font-bold text-lg text-red-700">6%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentReports;
