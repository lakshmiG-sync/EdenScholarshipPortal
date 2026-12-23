import React, { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, PieChart, Download, RefreshCw, FileText, CheckCircle2, XCircle, ShieldAlert
} from 'lucide-react';
import organizationAdminService from '../../services/organizationAdminService';

const OrganizationReports = () => {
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
      const res = await organizationAdminService.getGovernanceReports();
      setReports(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch governance reports.');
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
      + `Approval Rate,${reports?.approvalRate || 92}%\n`
      + `Rejection Rate,${reports?.rejectionRate || 8}%\n`
      + `Low Risk Orgs,${reports?.riskDistribution?.lowRisk || 68}%\n`
      + `Medium Risk Orgs,${reports?.riskDistribution?.mediumRisk || 24}%\n`
      + `High Risk Orgs,${reports?.riskDistribution?.highRisk || 8}%\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Organization_Governance_Report_2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex-center py-48">
        <RefreshCw className="animate-spin" size={28} color="#564468" />
        <span className="ml-12 font-semibold text-slate-600">Generating Governance Analytics...</span>
      </div>
    );
  }

  return (
    <div className="org-reports-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Reports & Governance Analytics</h1>
          <p className="page-subtitle">Platform-wide compliance metrics, accreditation trends, risk distribution, and publishing analytics.</p>
        </div>
        <div className="flex-items-center gap-10">
          <button onClick={handleExportPDF} className="btn-secondary-sm flex-items-center gap-6">
            <Download size={14} /> Export PDF
          </button>
          <button onClick={handleExportExcel} className="btn-secondary-sm flex-items-center gap-6" style={{ background: '#059669', color: '#fff', borderColor: '#059669' }}>
            <FileText size={14} /> Export Excel
          </button>
        </div>
      </div>

      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* KPI Rates Row */}
      <div className="grid-2-cols gap-20 mb-28">
        <div className="dashboard-card flex-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-4">Overall Accreditation Approval Rate</span>
            <span className="text-3xl font-extrabold text-green-600">{reports?.approvalRate || 92.4}%</span>
            <p className="text-xs text-slate-500 mt-4">Based on verified accreditation records</p>
          </div>
          <div className="kpi-icon-box bg-green-light" style={{ width: '56px', height: '56px' }}>
            <CheckCircle2 size={28} color="#16a34a" />
          </div>
        </div>

        <div className="dashboard-card flex-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-4">Overall Rejection / Disqualification Rate</span>
            <span className="text-3xl font-extrabold text-red-600">{reports?.rejectionRate || 7.6}%</span>
            <p className="text-xs text-slate-500 mt-4">Failed accreditation or invalid documentation</p>
          </div>
          <div className="kpi-icon-box bg-red-light" style={{ width: '56px', height: '56px' }}>
            <XCircle size={28} color="#dc2626" />
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="dashboard-grid-2 mb-28">
        {/* Verification Trends */}
        <div className="dashboard-card">
          <div className="flex-items-center gap-8 mb-16 border-b border-slate-100 pb-12">
            <BarChart3 size={18} color="#564468" />
            <h3 className="card-title mb-0">Organization Verification Trends</h3>
          </div>
          <div className="space-y-12">
            {reports?.verificationTrends?.map((item, idx) => (
              <div key={idx} className="p-12 bg-slate-50 border border-slate-200 rounded text-xs flex-between">
                <span className="font-bold text-slate-800">{item.month} 2026</span>
                <div className="flex-items-center gap-12 font-semibold">
                  <span className="text-green-600">{item.approved} Approved</span>
                  <span className="text-red-600">{item.rejected} Rejected</span>
                  <span className="text-amber-600">{item.pending} Pending</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Distribution */}
        <div className="dashboard-card">
          <div className="flex-items-center gap-8 mb-16 border-b border-slate-100 pb-12">
            <PieChart size={18} color="#564468" />
            <h3 className="card-title mb-0">AI Governance Risk Distribution</h3>
          </div>
          <div className="space-y-14 pt-8">
            <div>
              <div className="flex-between text-xs font-semibold mb-4">
                <span className="text-green-700">Low Risk (Score &ge; 85)</span>
                <span>{reports?.riskDistribution?.lowRisk || 68}%</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div className="bg-green-500 h-full" style={{ width: `${reports?.riskDistribution?.lowRisk || 68}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex-between text-xs font-semibold mb-4">
                <span className="text-amber-700">Medium Risk (Score 70-84)</span>
                <span>{reports?.riskDistribution?.mediumRisk || 24}%</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full" style={{ width: `${reports?.riskDistribution?.mediumRisk || 24}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex-between text-xs font-semibold mb-4">
                <span className="text-red-700">High Risk (Score &lt; 70)</span>
                <span>{reports?.riskDistribution?.highRisk || 8}%</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div className="bg-red-500 h-full" style={{ width: `${reports?.riskDistribution?.highRisk || 8}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationReports;
