import React, { useState, useEffect } from 'react';
import {
  FileText, Search, Filter, RefreshCw, Eye, X, CheckCircle2, AlertCircle, Landmark, Users, DollarSign, Clock, ShieldCheck
} from 'lucide-react';
import studentAdminService from '../../services/studentAdminService';

const StudentApplicationsOversight = () => {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentAdminService.getApplicationsOversight();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch Applications Oversight data.');
    } finally {
      setLoading(false);
    }
  };

  const filteredApplications = data?.applications?.filter((a) => {
    const q = search.trim().toLowerCase();
    const student = a.studentName ? a.studentName.toLowerCase() : '';
    const sch = a.scholarshipTitle ? a.scholarshipTitle.toLowerCase() : '';
    const org = a.organizationName ? a.organizationName.toLowerCase() : '';
    const matchesSearch = !q || student.includes(q) || sch.includes(q) || org.includes(q);

    const matchesStatus = statusFilter === 'ALL' || (a.status ? String(a.status).toUpperCase() === statusFilter.toUpperCase() : false);
    return matchesSearch && matchesStatus;
  }) || [];

  return (
    <div className="student-applications-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Student Applications Oversight</h1>
          <p className="page-subtitle">Platform-wide governance oversight of all student scholarship applications across all organizations.</p>
        </div>
        <button onClick={fetchApplications} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh Oversight Data
        </button>
      </div>

      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* KPI Cards Grid (5 Cards) */}
      <div className="kpi-cards-grid mb-28">
        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-purple-light">
            <FileText size={22} color="#564468" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Applications</span>
            <span className="kpi-value">{data?.totalApplications || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-amber-light">
            <AlertCircle size={22} color="#d97706" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Pending Review</span>
            <span className="kpi-value text-amber-600">{data?.pendingApplications || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-green-light">
            <CheckCircle2 size={22} color="#16a34a" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Approved Applications</span>
            <span className="kpi-value text-green-600">{data?.approvedApplications || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-red-light">
            <AlertCircle size={22} color="#dc2626" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Rejected Applications</span>
            <span className="kpi-value text-red-600">{data?.rejectedApplications || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-blue-light">
            <DollarSign size={22} color="#2563eb" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Award Amount</span>
            <span className="kpi-value text-blue">₹{(data?.totalAwardAmount || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="dashboard-card mb-24">
        <div className="flex-between flex-wrap gap-16">
          <div className="input-field-wrapper flex-1" style={{ maxWidth: '400px' }}>
            <Search className="input-field-icon" size={18} />
            <input
              type="text"
              placeholder="Search student, scholarship, organization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field-control"
            />
          </div>

          <div className="flex-items-center gap-8">
            <Filter size={16} color="#64748b" />
            <span className="text-xs font-semibold text-slate-600">Status:</span>
            {['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`range-btn ${statusFilter === filter ? 'active' : ''}`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="dashboard-card">
        {loading ? (
          <div className="flex-center py-36">
            <RefreshCw className="animate-spin" size={24} color="#564468" />
            <span className="ml-10 font-semibold text-slate-600">Loading Applications Oversight...</span>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Student Name</th>
                  <th>Scholarship Scheme</th>
                  <th>Organization</th>
                  <th>Award Amount</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                  <th>Governance View</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-24 text-slate-500">
                      No student applications found matching filters.
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((a) => (
                    <tr key={a.id}>
                      <td className="text-slate-600 text-xs font-mono">{a.applicationIdCode}</td>
                      <td className="font-semibold text-slate-800">{a.studentName}</td>
                      <td className="text-slate-700 font-medium">{a.scholarshipTitle}</td>
                      <td className="text-slate-600">{a.organizationName}</td>
                      <td className="font-bold text-slate-800">₹{a.awardAmount ? Number(a.awardAmount).toLocaleString('en-IN') : '0'}</td>
                      <td>
                        <span className={`status-pill ${a.status === 'APPROVED' ? 'approved' : (a.status === 'REJECTED' ? 'rejected' : 'pending')}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="text-slate-500 text-xs">{a.appliedDate}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedApp(a)}
                          className="btn-table-action flex-items-center gap-4"
                        >
                          <Eye size={14} /> View Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Read-Only Details Modal */}
      {selectedApp && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '580px', width: '90%' }}>
            <div className="dev-otp-header flex-between mb-16">
              <div className="flex-items-center gap-8 text-purple">
                <FileText size={20} color="#564468" />
                <h3 className="card-sub-title mb-0" style={{ fontSize: '1.1rem' }}>Application Governance Record</h3>
              </div>
              <button type="button" onClick={() => setSelectedApp(null)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>

            <div className="p-16 bg-slate-50 border border-slate-200 rounded-lg mb-16 space-y-8">
              <div className="flex-between">
                <span className="font-mono text-slate-500 font-bold text-xs">{selectedApp.applicationIdCode}</span>
                <span className={`status-pill ${selectedApp.status === 'APPROVED' ? 'approved' : (selectedApp.status === 'REJECTED' ? 'rejected' : 'pending')}`}>
                  {selectedApp.status}
                </span>
              </div>
              <h4 className="font-bold text-slate-800 text-base">{selectedApp.scholarshipTitle}</h4>
              <p className="text-xs text-slate-600">Student: <strong>{selectedApp.studentName}</strong></p>
              <p className="text-xs text-slate-500">Publishing Org: <strong>{selectedApp.organizationName}</strong></p>
            </div>

            <div className="grid-2-cols gap-12 text-xs mb-16">
              <div className="p-12 border border-slate-200 rounded-lg bg-white">
                <span className="text-slate-500 font-semibold block mb-4">Grant Award Amount</span>
                <span className="text-lg font-bold text-slate-800">₹{selectedApp.awardAmount ? Number(selectedApp.awardAmount).toLocaleString('en-IN') : '0'}</span>
              </div>
              <div className="p-12 border border-slate-200 rounded-lg bg-white">
                <span className="text-slate-500 font-semibold block mb-4">Application Date</span>
                <span className="text-sm font-bold text-indigo-600">{selectedApp.appliedDate}</span>
              </div>
            </div>

            <div className="flex-end">
              <button type="button" onClick={() => setSelectedApp(null)} className="btn-secondary-sm">
                Close Oversight Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentApplicationsOversight;
