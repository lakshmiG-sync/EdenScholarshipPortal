import React, { useState, useEffect } from 'react';
import { 
  Landmark, ShieldCheck, CheckCircle2, Clock, AlertTriangle, Search, Filter, 
  Eye, X, FileText, Lock, Award, ChevronLeft, ChevronRight, DollarSign, ListFilter, Building2, Users
} from 'lucide-react';
import adminService from '../../../services/adminService';
import './AdminScholarships.css';

const AdminScholarships = () => {
  const [stats, setStats] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search, Filter & Pagination State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Modal State (Read-Only)
  const [selectedSch, setSelectedSch] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, listRes] = await Promise.all([
        adminService.getScholarshipGovernanceStats(),
        adminService.getScholarshipGovernanceList()
      ]);
      setStats(statsRes);
      setScholarships(listRes || []);
    } catch (err) {
      console.error("Failed to load scholarship governance data:", err);
      setError(err.message || "Failed to load scholarship governance data.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetailModal = async (schId) => {
    setModalLoading(true);
    try {
      const detail = await adminService.getScholarshipGovernanceDetail(schId);
      setSelectedSch(detail);
    } catch (err) {
      console.error("Failed to load scholarship detail:", err);
      alert("Unable to load scholarship breakdown.");
    } finally {
      setModalLoading(false);
    }
  };

  // Filter Scholarships
  const filteredSchs = scholarships.filter(s => {
    const matchesSearch = 
      !searchTerm ||
      s.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.organizationName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.organizationType?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = 
      statusFilter === 'ALL' || 
      s.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredSchs.length / itemsPerPage) || 1;
  const paginatedSchs = filteredSchs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatCurrency = (amt) => {
    if (amt === null || amt === undefined) return '₹0';
    return `₹${Number(amt).toLocaleString('en-IN')}`;
  };

  return (
    <div className="sch-gov-container">
      {/* Header */}
      <div className="sch-gov-header">
        <div className="header-title-block">
          <div className="gov-badge"><ShieldCheck size={16} /> Super Admin Governance</div>
          <h2>Scholarship Governance Oversight Hub</h2>
          <p>Read-only governance dashboard monitoring all scholarship schemes and fund allocations.</p>
        </div>
      </div>

      {error && (
        <div className="gov-alert-banner">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="sch-stats-grid">
        <div className="sch-stat-card primary">
          <div className="stat-icon-wrapper"><Landmark size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Total Scholarships</span>
            <span className="stat-value">{loading ? '...' : (stats?.totalScholarships || scholarships.length || 0)}</span>
          </div>
        </div>

        <div className="sch-stat-card highlight">
          <div className="stat-icon-wrapper"><DollarSign size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Total Scholarship Allocation</span>
            <span className="stat-value">{loading ? '...' : formatCurrency(stats?.totalScholarshipAmount)}</span>
          </div>
        </div>

        <div className="sch-stat-card info">
          <div className="stat-icon-wrapper"><Award size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Avg Grant Amount</span>
            <span className="stat-value">{loading ? '...' : formatCurrency(stats?.averageScholarshipAmount)}</span>
          </div>
        </div>

        <div className="sch-stat-card success">
          <div className="stat-icon-wrapper"><CheckCircle2 size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Active Schemes</span>
            <span className="stat-value">{loading ? '...' : (stats?.activeScholarshipsCount || 0)}</span>
          </div>
        </div>

        <div className="sch-stat-card warning">
          <div className="stat-icon-wrapper"><Clock size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Closed Schemes</span>
            <span className="stat-value">{loading ? '...' : (stats?.closedScholarshipsCount || 0)}</span>
          </div>
        </div>
      </div>

      {/* Controls Card */}
      <div className="sch-controls-card">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by scholarship title, organization name, or type..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>

        <div className="filter-group">
          <ListFilter size={16} />
          <span>Status:</span>
          {['ALL', 'PUBLISHED', 'APPROVED', 'DRAFT', 'CLOSED', 'REJECTED'].map(st => (
            <button 
              key={st}
              className={`filter-btn ${statusFilter === st ? 'active' : ''}`}
              onClick={() => { setStatusFilter(st); setCurrentPage(1); }}
            >
              {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table Card */}
      <div className="sch-table-card">
        <div className="table-header-info">
          <h3>Master Scholarship Schemes Directory ({filteredSchs.length})</h3>
          <span className="read-only-tag"><Lock size={12} /> Read-Only Governance Oversight</span>
        </div>

        {loading ? (
          <div className="table-loading-spinner">Loading scholarships directory...</div>
        ) : paginatedSchs.length === 0 ? (
          <div className="no-records-box">No scholarship records found matching selected filters.</div>
        ) : (
          <div className="table-responsive">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Scholarship Scheme Title</th>
                  <th>Organization</th>
                  <th>Award / Student</th>
                  <th>Total Budget</th>
                  <th>Status</th>
                  <th>Applicants</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedSchs.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div className="sch-title-bold">{s.title}</div>
                      <div className="sch-awards-count">{s.numberOfAwards} Total Awards</div>
                    </td>
                    <td>
                      <div className="org-title">{s.organizationName}</div>
                      <div className="org-type-sub">{s.organizationType || 'N/A'}</div>
                    </td>
                    <td className="amount-grant">{formatCurrency(s.awardAmount)}</td>
                    <td className="amount-total">{formatCurrency(s.totalAmount)}</td>
                    <td>
                      <span className={`badge-status ${s.status?.toLowerCase()}`}>
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <span className="applicants-badge">
                        <Users size={12} /> {s.applicantCount || 0} Applicants
                      </span>
                    </td>
                    <td className="date-cell">{s.createdDate || 'N/A'}</td>
                    <td>
                      <button 
                        className="btn-view-profile"
                        onClick={() => handleOpenDetailModal(s.id)}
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
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredSchs.length)} of {filteredSchs.length} schemes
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

      {/* Read-Only Scholarship Detail Modal */}
      {selectedSch && (
        <div className="modal-backdrop" onClick={() => setSelectedSch(null)}>
          <div className="modal-content-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-block">
                <Landmark size={20} className="modal-title-icon" />
                <div>
                  <h3>{selectedSch.title}</h3>
                  <span className="modal-subtitle">Scholarship Scheme Details & Application Governance</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedSch(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body-scrollable">
              <div className="read-only-banner">
                <Lock size={14} />
                <span>Super Admin Governance View: Scheme creation, editing, and publishing are managed by Organization Owners & Admins.</span>
              </div>

              {/* Scheme Overview */}
              <div className="modal-section-card">
                <h4><Landmark size={16} /> Scholarship Scheme Overview</h4>
                <div className="info-grid">
                  <div className="info-item"><span className="label">Scholarship Title</span><span className="value">{selectedSch.title}</span></div>
                  <div className="info-item"><span className="label">Offering Organization</span><span className="value">{selectedSch.organizationName}</span></div>
                  <div className="info-item"><span className="label">Organization Type</span><span className="value">{selectedSch.organizationType || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Grant / Student</span><span className="value">{formatCurrency(selectedSch.awardAmount)}</span></div>
                  <div className="info-item"><span className="label">Number of Awards</span><span className="value">{selectedSch.numberOfAwards} Awards</span></div>
                  <div className="info-item"><span className="label">Total Fund Allocation</span><span className="value">{formatCurrency(selectedSch.totalAmount)}</span></div>
                  <div className="info-item"><span className="label">Scheme Status</span><span className="value">{selectedSch.status}</span></div>
                  <div className="info-item"><span className="label">Application Start</span><span className="value">{selectedSch.startDate || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Application Deadline</span><span className="value">{selectedSch.endDate || 'N/A'}</span></div>
                </div>
              </div>

              {/* Application Statistics Section */}
              <div className="modal-section-card">
                <h4><Users size={16} /> Application Statistics</h4>
                <div className="stats-mini-row">
                  <div className="mini-stat-item">
                    <span className="stat-num">{selectedSch.applicantCount || 0}</span>
                    <span className="stat-desc">Total Applications Filed</span>
                  </div>
                  <div className="mini-stat-item success">
                    <span className="stat-num">{selectedSch.approvedApplicantCount || 0}</span>
                    <span className="stat-desc">Approved Awards Granted</span>
                  </div>
                </div>
              </div>

              {/* AI Risk Scorecard */}
              <div className="modal-section-card">
                <h4><ShieldCheck size={16} /> AI Risk & Compliance Score</h4>
                <div className="ai-findings-box">
                  <div className="ai-score-big">
                    <span className="score-val">{selectedSch.aiRiskScore !== null && selectedSch.aiRiskScore !== undefined ? `${selectedSch.aiRiskScore}%` : 'N/A'}</span>
                    <span className="score-lbl">{selectedSch.riskLevel ? `${selectedSch.riskLevel} RISK` : 'AI Analysis'}</span>
                  </div>
                  <p className="findings-desc">{selectedSch.aiFindings || "AI Analysis Not Available"}</p>
                </div>
              </div>

              {/* Uploaded Scheme Documents */}
              <div className="modal-section-card">
                <h4><FileText size={16} /> Scheme Guidelines & Policy Documents</h4>
                <div className="docs-list">
                  {selectedSch.documents?.length > 0 ? (
                    selectedSch.documents.map((doc, idx) => (
                      <div key={idx} className="doc-row-item">
                        <FileText size={16} className="doc-icon" />
                        <div className="doc-info">
                          <span className="doc-name">{doc.documentName}</span>
                          <span className="doc-meta">Type: {doc.documentType} • Uploaded: {doc.uploadDate}</span>
                        </div>
                        <span className="doc-status-badge">{doc.status}</span>
                      </div>
                    ))
                  ) : (
                    <div className="no-history-text">No scheme document attachments on file.</div>
                  )}
                </div>
              </div>

              {/* Timeline Audit History */}
              <div className="modal-section-card">
                <h4><Clock size={16} /> Scheme Audit History</h4>
                <div className="audit-timeline">
                  {selectedSch.timeline?.length > 0 ? (
                    selectedSch.timeline.map((item, idx) => (
                      <div key={idx} className="timeline-item">
                        <div className="timeline-badge"></div>
                        <div className="timeline-details">
                          <span className="timeline-stage">{item.eventTitle || item.stage}</span>
                          <span className="timeline-status verified">{item.status}</span>
                          <p className="timeline-remarks">{item.eventDescription || item.remarks}</p>
                          <span className="timeline-date">{item.timestamp} • By {item.actor}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-history-text">No prior audit timeline events recorded for this scheme.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-close-modal" onClick={() => setSelectedSch(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminScholarships;
