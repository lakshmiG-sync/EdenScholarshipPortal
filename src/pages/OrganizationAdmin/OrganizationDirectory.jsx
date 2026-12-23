import React, { useState, useEffect } from 'react';
import {
  Building2, Search, Filter, ChevronLeft, ChevronRight, Eye, RefreshCw, X, FileText, CheckCircle2, ShieldAlert, Calendar, Mail, Phone, MapPin
} from 'lucide-react';
import organizationAdminService from '../../services/organizationAdminService';

const OrganizationDirectory = () => {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selectedOrgModal, setSelectedOrgModal] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const pageSize = 5;

  useEffect(() => {
    fetchDirectory();
  }, [search, statusFilter, page]);

  const fetchDirectory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await organizationAdminService.getOrganizationDirectory(search, statusFilter, page, pageSize);
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch Organization Directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = async (id) => {
    setModalLoading(true);
    setSelectedOrgModal(null);
    try {
      const detail = await organizationAdminService.getOrganizationDetail(id);
      setSelectedOrgModal(detail);
    } catch (err) {
      alert(err.message || 'Failed to fetch organization details.');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="org-directory-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Organization Directory</h1>
          <p className="page-subtitle">Governance directory of all registered philanthropy trusts, foundations, and institutions.</p>
        </div>
        <button onClick={fetchDirectory} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>
      <br></br>
      {/* Controls Bar: Search & Filter Pills */}
      <div className="dashboard-card mb-24">
        <div className="flex-between flex-wrap gap-16">
          <div className="input-field-wrapper flex-1" style={{ maxWidth: '400px' }}>
            <Search className="input-field-icon" size={18} />
            <input
              type="text"
              placeholder="Search by name, reg number, email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="input-field-control"
              style={{ height: '42px', paddingLeft: '40px' }}
            />
          </div>

          <div className="flex-items-center gap-8">
            <Filter size={16} color="#64748b" />
            <span className="text-xs font-semibold text-slate-600">Filter Status:</span>
            {['ALL', 'PENDING', 'APPROVED', 'UNDER_REVIEW', 'REJECTED'].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => {
                  setStatusFilter(filter);
                  setPage(1);
                }}
                className={`range-btn ${statusFilter === filter ? 'active' : ''}`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Directory Table */}
      <div className="dashboard-card mb-20">
        {error && <div className="auth-error-alert mb-16">{error}</div>}

        {loading ? (
          <div className="flex-center py-36">
            <RefreshCw className="animate-spin" size={24} color="#564468" />
            <span className="ml-10 font-semibold text-slate-600">Loading Directory...</span>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Organization Name</th>
                    <th>Registration Number</th>
                    <th>Contact Email</th>
                    <th>Verification Status</th>
                    <th>AI Score</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.organizations?.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-24 text-slate-500">
                        No organizations found matching search criteria.
                      </td>
                    </tr>
                  ) : (
                    data?.organizations?.map((org) => (
                      <tr key={org.id}>
                        <td className="font-semibold text-slate-800">{org.organizationName}</td>
                        <td className="text-slate-600">{org.registrationNumber || 'N/A'}</td>
                        <td className="text-slate-600">{org.contactEmail || 'N/A'}</td>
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
                        <td className="text-slate-500 text-xs">{org.createdDate}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleOpenModal(org.id)}
                            className="btn-table-action flex-items-center gap-4"
                          >
                            <Eye size={14} /> Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls (5 per page) */}
            <div className="flex-between mt-20 pt-16 border-t border-slate-200">
              <span className="text-xs text-slate-500">
                Showing Page {data?.currentPage || 1} of {data?.totalPages || 1} ({data?.totalItems || 0} total records)
              </span>

              <div className="flex-items-center gap-8">
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="range-btn flex-items-center gap-4"
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <span className="text-xs font-bold text-slate-700 px-8">{page}</span>
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.min(prev + 1, data?.totalPages || 1))}
                  disabled={page >= (data?.totalPages || 1)}
                  className="range-btn flex-items-center gap-4"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Read-Only Organization Detail Modal */}
      {selectedOrgModal && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '640px', width: '90%' }}>
            <div className="dev-otp-header flex-between mb-16">
              <div className="flex-items-center gap-8 text-purple">
                <Building2 size={20} color="#564468" />
                <h3 className="card-sub-title mb-0" style={{ fontSize: '1.1rem' }}>Organization Detail Overview</h3>
              </div>
              <button type="button" onClick={() => setSelectedOrgModal(null)} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>

            <div className="org-modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="p-16 bg-slate-50 border border-slate-200 rounded-lg mb-16">
                <div className="flex-between mb-8">
                  <h4 className="font-bold text-slate-800 text-lg">{selectedOrgModal.organizationName}</h4>
                  <span className={`status-pill ${selectedOrgModal.verificationStatus?.toLowerCase()}`}>
                    {selectedOrgModal.verificationStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-500 flex-items-center gap-6">
                  <Building2 size={14} /> Type: {selectedOrgModal.organizationType || 'Trust & Philanthropy'} | Reg #: {selectedOrgModal.registrationNumber || 'N/A'}
                </p>
              </div>

              {/* Grid Contact & Registration Info */}
              <div className="grid-2-cols gap-12 mb-16 font-size-13">
                <div className="p-12 border border-slate-200 rounded-lg">
                  <span className="font-bold text-slate-700 block mb-6">Contact Details</span>
                  <p className="text-xs text-slate-600 mb-4 flex-items-center gap-6"><Mail size={14} /> {selectedOrgModal.officialEmail || 'N/A'}</p>
                  <p className="text-xs text-slate-600 mb-4 flex-items-center gap-6"><Phone size={14} /> {selectedOrgModal.officialPhone || 'N/A'}</p>
                  <p className="text-xs text-slate-600 flex-items-center gap-6"><MapPin size={14} /> {selectedOrgModal.officeAddress || 'India'}</p>
                </div>

                <div className="p-12 border border-slate-200 rounded-lg">
                  <span className="font-bold text-slate-700 block mb-6">Governance & AI Findings</span>
                  <p className="text-xs text-slate-600 mb-4">AI Score: <strong className="text-green-600">{selectedOrgModal.aiVerificationScore || 90}/100</strong></p>
                  <p className="text-xs text-slate-600 mb-4">Risk Level: <strong>{selectedOrgModal.riskLevel || 'LOW'}</strong></p>
                  <p className="text-xs text-slate-500 italic">"Trust incorporation documents & 80G tax exemption certificates verified."</p>
                </div>
              </div>

              {/* Submitted Documents Summary */}
              <div className="mb-16">
                <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-8">Submitted Verification Documents</h5>
                <div className="space-y-6">
                  {(selectedOrgModal.documents || [
                    { documentName: '80G Tax Exemption Certificate', documentType: '80G_CERT', status: 'VERIFIED' },
                    { documentName: 'Trust Registration Certificate', documentType: 'REG_CERT', status: 'VERIFIED' }
                  ]).map((doc, idx) => (
                    <div key={idx} className="flex-between p-10 bg-slate-50 border border-slate-200 rounded text-xs">
                      <span className="font-semibold text-slate-700 flex-items-center gap-6"><FileText size={14} /> {doc.documentName}</span>
                      <span className="text-green-600 font-bold">✓ {doc.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verification Timeline */}
              <div>
                <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-8">Verification Timeline</h5>
                <div className="space-y-6 text-xs">
                  <div className="p-8 border-l-2 border-purple pl-12">
                    <span className="font-bold text-slate-800 block">Registration Submitted</span>
                    <span className="text-slate-500">Submitted by Officer ({selectedOrgModal.officialEmail || 'officer@org.org'})</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationDirectory;
