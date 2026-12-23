import React, { useState, useEffect } from 'react';
import {
  Landmark, Search, Filter, RefreshCw, Eye, X, CheckCircle2, AlertCircle, FileText, Users, DollarSign
} from 'lucide-react';
import organizationAdminService from '../../services/organizationAdminService';

const OrganizationScholarships = () => {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selectedScholarship, setSelectedScholarship] = useState(null);

  useEffect(() => {
    fetchScholarships();
  }, []);

  const fetchScholarships = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await organizationAdminService.getScholarshipsOverview();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch scholarships overview.');
    } finally {
      setLoading(false);
    }
  };

  const filteredScholarships = data?.scholarships?.filter((s) => {
    const q = search.trim().toLowerCase();
    const name = s.scholarshipName ? s.scholarshipName.toLowerCase() : '';
    const org = s.organizationName ? s.organizationName.toLowerCase() : '';
    const matchesSearch = !q || name.includes(q) || org.includes(q);

    const matchesStatus = statusFilter === 'ALL' || (s.status ? String(s.status).toUpperCase() === statusFilter.toUpperCase() : false);
    return matchesSearch && matchesStatus;
  }) || [];

  return (
    <div className="org-scholarships-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Organization Scholarships Governance</h1>
          <p className="page-subtitle">Governance overview of all scholarship schemes published by verified philanthropy organizations.</p>
        </div>
        <button onClick={fetchScholarships} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh Data
        </button>
      </div>
      <br></br>
      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* KPI Cards Grid */}
      <div className="kpi-cards-grid mb-28">
        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-blue-light">
            <Landmark size={22} color="#2563eb" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Scholarships</span>
            <span className="kpi-value">{data?.totalScholarships || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-green-light">
            <CheckCircle2 size={22} color="#16a34a" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Active Schemes</span>
            <span className="kpi-value text-green-600">{data?.activeScholarships || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-amber-light">
            <AlertCircle size={22} color="#d97706" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Closed Schemes</span>
            <span className="kpi-value text-amber-600">{data?.closedScholarships || 0}</span>
          </div>
        </div>

        <div className="org-kpi-card">
          <div className="kpi-icon-box bg-purple-light">
            <DollarSign size={22} color="#7c3aed" />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Total Scholarship Amount</span>
            <span className="kpi-value text-purple">₹{(data?.totalScholarshipAmount || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    <br></br>
      {/* Search & Filter Bar */}
      <div className="dashboard-card mb-24">
        <div className="flex-between flex-wrap gap-16">
          <div className="input-field-wrapper flex-1" style={{ maxWidth: '400px' }}>
            <Search className="input-field-icon" size={18} />
            <input
              type="text"
              placeholder="Search by scholarship title, org name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field-control"
              style={{ height: '42px', paddingLeft: '40px' }}
            />
          </div>

          <div className="flex-items-center gap-8">
            <Filter size={16} color="#64748b" />
            <span className="text-xs font-semibold text-slate-600">Status:</span>
            {['ALL', 'ACTIVE', 'CLOSED'].map((filter) => (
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
            <span className="ml-10 font-semibold text-slate-600">Loading Scholarships...</span>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Scholarship Name</th>
                  <th>Publishing Organization</th>
                  <th>Award Amount</th>
                  <th>Status</th>
                  <th>Applicant Count</th>
                  <th>Created Date</th>
                  <th>Governance View</th>
                </tr>
              </thead>
              <tbody>
                {filteredScholarships.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-24 text-slate-500">
                      No scholarship schemes found matching filters.
                    </td>
                  </tr>
                ) : (
                  filteredScholarships.map((s) => (
                    <tr key={s.id}>
                      <td className="font-semibold text-slate-800">{s.scholarshipName}</td>
                      <td className="text-slate-600 font-medium">{s.organizationName}</td>
                      <td className="font-bold text-slate-800">₹{s.amount ? Number(s.amount).toLocaleString('en-IN') : '0'}</td>
                      <td>
                        <span className={`status-pill ${s.status === 'ACTIVE' ? 'approved' : 'pending'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="text-slate-700 font-bold flex-items-center gap-4">
                        <Users size={14} color="#64748b" /> {s.applicantCount} Applicants
                      </td>
                      <td className="text-slate-500 text-xs">{s.createdDate}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedScholarship(s)}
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
      {selectedScholarship && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '580px', width: '90%' }}>
            <div className="dev-otp-header flex-between mb-16">
              <div className="flex-items-center gap-8 text-purple">
                <Landmark size={20} color="#564468" />
                <h3 className="card-sub-title mb-0" style={{ fontSize: '1.1rem' }}>Scholarship Scheme Details</h3>
              </div>
              <button type="button" onClick={() => setSelectedScholarship(null)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>

            <div className="p-16 bg-slate-50 border border-slate-200 rounded-lg mb-16">
              <div className="flex-between mb-8">
                <h4 className="font-bold text-slate-800 text-lg">{selectedScholarship.scholarshipName}</h4>
                <span className={`status-pill ${selectedScholarship.status === 'ACTIVE' ? 'approved' : 'pending'}`}>
                  {selectedScholarship.status}
                </span>
              </div>
              <p className="text-xs text-slate-600 mb-6">Published by: <strong>{selectedScholarship.organizationName}</strong></p>
              <p className="text-xs text-slate-500">{selectedScholarship.description || 'Philanthropic educational grant scheme for meritorious students.'}</p>
            </div>

            <div className="grid-2-cols gap-12 text-xs mb-16">
              <div className="p-12 border border-slate-200 rounded-lg bg-white">
                <span className="text-slate-500 font-semibold block mb-4">Financial Award</span>
                <span className="text-lg font-bold text-slate-800">₹{selectedScholarship.amount ? Number(selectedScholarship.amount).toLocaleString('en-IN') : '0'}</span>
              </div>
              <div className="p-12 border border-slate-200 rounded-lg bg-white">
                <span className="text-slate-500 font-semibold block mb-4">Student Submissions</span>
                <span className="text-lg font-bold text-indigo-600">{selectedScholarship.applicantCount} Applications</span>
              </div>
            </div>

            <div className="flex-end">
              <button type="button" onClick={() => setSelectedScholarship(null)} className="btn-secondary-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationScholarships;
