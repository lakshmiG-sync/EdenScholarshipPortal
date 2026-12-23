import React, { useState, useEffect } from 'react';
import { 
  FileText, ShieldCheck, CheckCircle2, Clock, AlertTriangle, Search, Filter, 
  Eye, X, User, Lock, Award, ChevronLeft, ChevronRight, DollarSign, ListFilter, AlertCircle
} from 'lucide-react';
import adminService from '../../../services/adminService';
import './AdminApplications.css';

const AdminApplications = () => {
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search, Filter & Pagination State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Modal State (Read-Only)
  const [selectedApp, setSelectedApp] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, listRes] = await Promise.all([
        adminService.getApplicationGovernanceStats(),
        adminService.getApplicationGovernanceList()
      ]);
      setStats(statsRes);
      setApplications(listRes || []);
    } catch (err) {
      console.error("Failed to load application governance data:", err);
      setError(err.message || "Failed to load application governance data.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetailModal = async (appId) => {
    setModalLoading(true);
    try {
      const detail = await adminService.getApplicationGovernanceDetail(appId);
      setSelectedApp(detail);
    } catch (err) {
      console.error("Failed to load application detail:", err);
      alert("Unable to load application breakdown.");
    } finally {
      setModalLoading(false);
    }
  };

  // Filter Applications
  const filteredApps = applications.filter(a => {
    const matchesSearch = 
      !searchTerm ||
      a.applicationNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.studentEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.scholarshipTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.organizationName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = 
      statusFilter === 'ALL' || 
      a.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredApps.length / itemsPerPage) || 1;
  const paginatedApps = filteredApps.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatCurrency = (amt) => {
    if (amt === null || amt === undefined) return '₹0';
    return `₹${Number(amt).toLocaleString('en-IN')}`;
  };

  return (
    <div className="app-gov-container">
      {/* Header */}
      <div className="app-gov-header">
        <div className="header-title-block">
          <div className="gov-badge"><ShieldCheck size={16} /> Super Admin Governance</div>
          <h2>Applications Governance Oversight Hub</h2>
          <p>Read-only monitoring dashboard for student scholarship applications across all programs.</p>
        </div>
      </div>

      {error && (
        <div className="gov-alert-banner">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="app-stats-grid">
        <div className="app-stat-card primary">
          <div className="stat-icon-wrapper"><FileText size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Total Applications</span>
            <span className="stat-value">{loading ? '...' : (stats?.totalApplications || applications.length || 0)}</span>
          </div>
        </div>

        <div className="app-stat-card warning">
          <div className="stat-icon-wrapper"><Clock size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Pending Review</span>
            <span className="stat-value">{loading ? '...' : (stats?.pendingReviewCount || 0)}</span>
          </div>
        </div>

        <div className="app-stat-card success">
          <div className="stat-icon-wrapper"><CheckCircle2 size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Approved Applications</span>
            <span className="stat-value">{loading ? '...' : (stats?.approvedCount || 0)}</span>
          </div>
        </div>

        <div className="app-stat-card danger">
          <div className="stat-icon-wrapper"><AlertCircle size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Rejected Applications</span>
            <span className="stat-value">{loading ? '...' : (stats?.rejectedCount || 0)}</span>
          </div>
        </div>

        <div className="app-stat-card highlight">
          <div className="stat-icon-wrapper"><DollarSign size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Total Award Amount</span>
            <span className="stat-value">{loading ? '...' : formatCurrency(stats?.totalAwardAmount)}</span>
          </div>
        </div>
      </div>

      {/* Controls Card */}
      <div className="app-controls-card">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by app number, applicant name, email, or scholarship..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>

        <div className="filter-group">
          <ListFilter size={16} />
          <span>Status:</span>
          {['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'DISBURSED'].map(st => (
            <button 
              key={st}
              className={`filter-btn ${statusFilter === st ? 'active' : ''}`}
              onClick={() => { setStatusFilter(st); setCurrentPage(1); }}
            >
              {st === 'ALL' ? 'All' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table Card */}
      <div className="app-table-card">
        <div className="table-header-info">
          <h3>Scholarship Applications Directory ({filteredApps.length})</h3>
          <span className="read-only-tag"><Lock size={12} /> Read-Only Governance Oversight</span>
        </div>

        {loading ? (
          <div className="table-loading-spinner">Loading applications directory...</div>
        ) : paginatedApps.length === 0 ? (
          <div className="no-records-box">No application records found matching selected filters.</div>
        ) : (
          <div className="table-responsive">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Applicant Name</th>
                  <th>Scholarship Program</th>
                  <th>Organization</th>
                  <th>Award Amount</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedApps.map(a => (
                  <tr key={a.id}>
                    <td><span className="app-num-code">{a.applicationNumber || `APP-${a.id}`}</span></td>
                    <td>
                      <div className="applicant-name">{a.studentName}</div>
                      <div className="applicant-email">{a.studentEmail}</div>
                    </td>
                    <td className="sch-title-cell">{a.scholarshipTitle}</td>
                    <td className="org-name-cell">{a.organizationName}</td>
                    <td className="amount-cell">{formatCurrency(a.awardAmount)}</td>
                    <td>
                      <span className={`badge-status ${a.status?.toLowerCase()}`}>
                        {a.status?.replace('_', ' ') || 'SUBMITTED'}
                      </span>
                    </td>
                    <td className="date-cell">{a.appliedAt || 'N/A'}</td>
                    <td>
                      <button 
                        className="btn-view-profile"
                        onClick={() => handleOpenDetailModal(a.id)}
                      >
                        <Eye size={14} /> View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="pagination-bar">
            <span className="pagination-info">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredApps.length)} of {filteredApps.length} records
            </span>
            <div className="pagination-buttons">
              <button 
                className="page-btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <span className="page-indicator">Page {currentPage} of {totalPages}</span>
              <button 
                className="page-btn"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Read-Only Application Detail Modal */}
      {selectedApp && (
        <div className="modal-backdrop" onClick={() => setSelectedApp(null)}>
          <div className="modal-content-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-block">
                <FileText size={20} className="modal-title-icon" />
                <div>
                  <h3>Application #{selectedApp.applicationNumber || selectedApp.id}</h3>
                  <span className="modal-subtitle">Student Scholarship Application Overview (Read-Only)</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedApp(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body-scrollable">
              <div className="read-only-banner">
                <Lock size={14} />
                <span>Super Admin Governance View: Approval and rejection actions are managed exclusively by Organization & Student Verification Admins.</span>
              </div>

              {/* Applicant & Scheme Section */}
              <div className="modal-section-card">
                <h4><User size={16} /> Applicant & Program Information</h4>
                <div className="info-grid">
                  <div className="info-item"><span className="label">Applicant Name</span><span className="value">{selectedApp.studentName}</span></div>
                  <div className="info-item"><span className="label">Applicant Email</span><span className="value">{selectedApp.studentEmail}</span></div>
                  <div className="info-item"><span className="label">Mobile Phone</span><span className="value">{selectedApp.studentPhone || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Scholarship Title</span><span className="value">{selectedApp.scholarshipTitle}</span></div>
                  <div className="info-item"><span className="label">Offering Organization</span><span className="value">{selectedApp.organizationName}</span></div>
                  <div className="info-item"><span className="label">Award Grant Amount</span><span className="value">{formatCurrency(selectedApp.awardAmount)}</span></div>
                  <div className="info-item"><span className="label">Current Status</span><span className="value">{selectedApp.status}</span></div>
                  <div className="info-item"><span className="label">Applied Date</span><span className="value">{selectedApp.appliedAt || 'N/A'}</span></div>
                </div>
              </div>

              {/* Rejection / Remarks Box */}
              {selectedApp.rejectionReason && (
                <div className="modal-section-card alert-rejection">
                  <h4><AlertCircle size={16} /> Rejection Reason</h4>
                  <p className="rejection-text">{selectedApp.rejectionReason}</p>
                </div>
              )}

              {/* AI Risk Analysis Scorecard */}
              <div className="modal-section-card">
                <h4><ShieldCheck size={16} /> AI Risk & Compliance Score</h4>
                <div className="ai-findings-box">
                  <div className="ai-score-big">
                    <span className="score-val">{selectedApp.aiRiskScore !== null && selectedApp.aiRiskScore !== undefined ? `${selectedApp.aiRiskScore}%` : 'N/A'}</span>
                    <span className="score-lbl">{selectedApp.riskLevel ? `${selectedApp.riskLevel} RISK` : 'AI Analysis'}</span>
                  </div>
                  <p className="findings-desc">{selectedApp.aiFindings || "AI Analysis Not Available"}</p>
                </div>
              </div>

              {/* Timeline View */}
              <div className="modal-section-card">
                <h4><Clock size={16} /> Application Timeline Audit History</h4>
                <div className="audit-timeline">
                  {selectedApp.timeline?.length > 0 ? (
                    selectedApp.timeline.map((item, idx) => (
                      <div key={idx} className="timeline-item">
                        <div className="timeline-badge"></div>
                        <div className="timeline-details">
                          <span className="timeline-stage">{item.eventTitle || item.stage}</span>
                          <span className={`timeline-status ${item.status?.toLowerCase()}`}>{item.status}</span>
                          <p className="timeline-remarks">{item.eventDescription || item.remarks}</p>
                          <span className="timeline-date">{item.timestamp} • By {item.actor}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-history-text">No timeline audit events recorded for this application.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-close-modal" onClick={() => setSelectedApp(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminApplications;
