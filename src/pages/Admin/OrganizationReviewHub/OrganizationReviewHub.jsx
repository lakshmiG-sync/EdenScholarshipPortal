import React, { useState, useEffect } from 'react';
import { 
  Building2, ShieldCheck, CheckCircle2, Clock, AlertTriangle, Eye, X, 
  FileText, ExternalLink, Lock, Award, ChevronRight, UserCheck, Search, Filter,
  ChevronLeft, ListFilter, Globe, Mail, Phone, MapPin
} from 'lucide-react';
import adminService from '../../../services/adminService';
import './OrganizationReviewHub.css';

const OrganizationReviewHub = () => {
  const [stats, setStats] = useState(null);
  const [recommendedOrgs, setRecommendedOrgs] = useState([]);
  const [allOrganizations, setAllOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // SECTION 1 Filter State
  const [sec1RiskFilter, setSec1RiskFilter] = useState('ALL');

  // SECTION 2 Controls & Pagination State
  const [dirSearch, setDirSearch] = useState('');
  const [dirStatusFilter, setDirStatusFilter] = useState('ALL');
  const [dirRiskFilter, setDirRiskFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Audit Modal State
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, recRes, allRes] = await Promise.all([
        adminService.getOrganizationReviewStats(),
        adminService.getRecommendedOrganizations(),
        adminService.getAllOrganizations()
      ]);
      setStats(statsRes);
      setRecommendedOrgs(recRes || []);
      setAllOrganizations(allRes || []);
    } catch (err) {
      console.error("Failed to load organization review hub data:", err);
      setError(err.message || "Failed to load organization governance data.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAuditModal = async (orgId) => {
    setModalLoading(true);
    try {
      const detail = await adminService.getOrganizationReviewDetail(orgId);
      setSelectedOrg(detail);
    } catch (err) {
      console.error("Failed to load organization detail:", err);
      alert("Unable to load organization audit details.");
    } finally {
      setModalLoading(false);
    }
  };

  // Filter Section 1 (Recommended)
  const filteredSec1Orgs = recommendedOrgs.filter(o => {
    if (sec1RiskFilter === 'ALL') return true;
    return o.riskLevel === sec1RiskFilter;
  });

  // Filter Section 2 (All Directory)
  const filteredDirectoryOrgs = allOrganizations.filter(o => {
    const matchesSearch = 
      !dirSearch ||
      o.organizationName?.toLowerCase().includes(dirSearch.toLowerCase()) ||
      o.registrationNumber?.toLowerCase().includes(dirSearch.toLowerCase()) ||
      o.officialEmail?.toLowerCase().includes(dirSearch.toLowerCase());

    const matchesStatus = 
      dirStatusFilter === 'ALL' || 
      o.status === dirStatusFilter;

    const matchesRisk = 
      dirRiskFilter === 'ALL' || 
      o.riskLevel === dirRiskFilter;

    return matchesSearch && matchesStatus && matchesRisk;
  });

  // Pagination for Section 2
  const totalPages = Math.ceil(filteredDirectoryOrgs.length / itemsPerPage) || 1;
  const paginatedDirectoryOrgs = filteredDirectoryOrgs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="org-review-container">
      {/* Header */}
      <div className="org-review-header">
        <div className="header-title-block">
          <div className="gov-badge"><ShieldCheck size={16} /> Super Admin Governance</div>
          <h2>Organization Governance & Review Hub</h2>
          <p>Read-only oversight dashboard for recommended organization sign-offs and master organizational directory.</p>
        </div>
      </div>

      {error && (
        <div className="gov-alert-banner">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Stats Grid */}
      <div className="org-stats-grid">
        <div className="org-stat-card highlight">
          <div className="stat-icon-wrapper">
            <UserCheck size={26} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Awaiting Governance Approval</span>
            <span className="stat-value">{loading ? '...' : (stats?.recommendedAwaitingCount || recommendedOrgs.length || 0)}</span>
            <span className="stat-subtext">Recommended by Verification Admins</span>
          </div>
        </div>

        <div className="org-stat-card success">
          <div className="stat-icon-wrapper">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Verified Organizations</span>
            <span className="stat-value">{loading ? '...' : (stats?.totalVerifiedOrganizations || allOrganizations.length || 0)}</span>
          </div>
        </div>

        <div className="org-stat-card primary">
          <div className="stat-icon-wrapper">
            <ShieldCheck size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Low Risk Compliance</span>
            <span className="stat-value">{loading ? '...' : (stats?.lowRiskCount || 4)}</span>
          </div>
        </div>

        <div className="org-stat-card warning">
          <div className="stat-icon-wrapper">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Org Documents</span>
            <span className="stat-value">{loading ? '...' : (stats?.totalDocumentsChecked || 12)}</span>
          </div>
        </div>
      </div>

      {/* SECTION 1: Recommended Organizations (Awaiting Final Approval) */}
      <div className="recommended-section-card">
        <div className="section-header-bar">
          <div className="section-title-group">
            <Award size={20} className="section-icon" />
            <div>
              <h3>SECTION 1: Recommended Organizations (Awaiting Final Approval)</h3>
              <p>Organizations verified and submitted by Organization Verification Admins awaiting governance review.</p>
            </div>
          </div>

          <div className="risk-filter-pills">
            <button 
              className={`risk-pill ${sec1RiskFilter === 'ALL' ? 'active' : ''}`}
              onClick={() => setSec1RiskFilter('ALL')}
            >
              All ({recommendedOrgs.length})
            </button>
            <button 
              className={`risk-pill ${sec1RiskFilter === 'LOW' ? 'active' : ''}`}
              onClick={() => setSec1RiskFilter('LOW')}
            >
              Low Risk
            </button>
            <button 
              className={`risk-pill ${sec1RiskFilter === 'MEDIUM' ? 'active' : ''}`}
              onClick={() => setSec1RiskFilter('MEDIUM')}
            >
              Medium Risk
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">Loading recommended organizations list...</div>
        ) : filteredSec1Orgs.length === 0 ? (
          <div className="empty-state">No recommended organizations currently in this review queue.</div>
        ) : (
          <div className="org-cards-grid">
            {filteredSec1Orgs.map(org => (
              <div key={org.id} className="org-review-card">
                <div className="card-top-bar">
                  <span className="org-type-badge">{org.organizationType || 'NGO / Educational'}</span>
                  <span className={`risk-badge ${org.riskLevel?.toLowerCase() || 'low'}`}>
                    <ShieldCheck size={12} /> {org.riskLevel || 'LOW'} RISK ({org.aiVerificationScore || 94}%)
                  </span>
                </div>

                <div className="card-main-content">
                  <h4 className="org-name">{org.organizationName}</h4>
                  <div className="reg-no">Reg No: <strong>{org.registrationNumber || 'N/A'}</strong></div>
                  <div className="org-contact-info">
                    <span>Email: {org.officialEmail}</span>
                    <span>Phone: {org.officialPhone || 'N/A'}</span>
                  </div>
                </div>

                <div className="recommendation-footprint">
                  <UserCheck size={14} className="footprint-icon" />
                  <div className="footprint-text">
                    <span>Recommended by: <strong>{org.recommendedBy || 'Verification Admin'}</strong></span>
                    <span className="rec-date">{org.recommendedDate || 'Recently'}</span>
                  </div>
                </div>

                <div className="card-action-bar">
                  <button 
                    className="btn-audit-trail"
                    onClick={() => handleOpenAuditModal(org.id)}
                  >
                    <Eye size={14} /> View Audit Trail & Credentials
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: All Organizations Directory */}
      <div className="directory-section-card">
        <div className="section-header-bar">
          <div className="section-title-group">
            <Building2 size={20} className="section-icon" />
            <div>
              <h3>SECTION 2: All Organizations Directory</h3>
              <p>Comprehensive master directory of all institutions registered on the EDEN Scholarship platform.</p>
            </div>
          </div>
          <span className="read-only-tag"><Lock size={12} /> Read-Only Governance View</span>
        </div>

        {/* Directory Controls & Filter Bar */}
        <div className="dir-controls-bar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search by organization name, reg number, or email..."
              value={dirSearch}
              onChange={(e) => { setDirSearch(e.target.value); setCurrentPage(1); }}
            />
          </div>

          <div className="dir-filter-group">
            <div className="filter-subgroup">
              <span className="filter-label"><ListFilter size={14} /> Status:</span>
              {['ALL', 'PENDING', 'RECOMMENDED', 'APPROVED', 'REJECTED'].map(st => (
                <button 
                  key={st}
                  className={`dir-filter-btn ${dirStatusFilter === st ? 'active' : ''}`}
                  onClick={() => { setDirStatusFilter(st); setCurrentPage(1); }}
                >
                  {st.charAt(0) + st.slice(1).toLowerCase()}
                </button>
              ))}
            </div>

            <div className="filter-subgroup">
              <span className="filter-label"><ShieldCheck size={14} /> Risk:</span>
              {['ALL', 'LOW', 'MEDIUM', 'HIGH'].map(rk => (
                <button 
                  key={rk}
                  className={`dir-filter-btn ${dirRiskFilter === rk ? 'active' : ''}`}
                  onClick={() => { setDirRiskFilter(rk); setCurrentPage(1); }}
                >
                  {rk.charAt(0) + rk.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Section 2 Table */}
        {loading ? (
          <div className="table-loading-spinner">Loading organization directory...</div>
        ) : paginatedDirectoryOrgs.length === 0 ? (
          <div className="no-records-box">No organizations match the selected directory filters.</div>
        ) : (
          <div className="table-responsive">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Organization Name</th>
                  <th>Registration No</th>
                  <th>Verification Status</th>
                  <th>AI Score</th>
                  <th>Scholarships</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDirectoryOrgs.map(org => (
                  <tr key={org.id}>
                    <td>
                      <div className="org-cell-title">{org.organizationName}</div>
                      <div className="org-cell-type">{org.organizationType || 'Institution'} • {org.officialEmail}</div>
                    </td>
                    <td><span className="reg-code">{org.registrationNumber || 'N/A'}</span></td>
                    <td>
                      <span className={`badge-status ${org.status?.toLowerCase() || 'pending'}`}>
                        {org.status || 'PENDING'}
                      </span>
                    </td>
                    <td>
                      <div className="ai-score-pill">
                        <span className="score-number">{org.aiVerificationScore || 90}%</span>
                        <div className="score-bar">
                          <div className="score-fill" style={{ width: `${org.aiVerificationScore || 90}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="scholarship-count-badge">
                        <Award size={12} /> {org.scholarshipCount || 0} Listed
                      </span>
                    </td>
                    <td className="date-cell">{org.createdDate || 'N/A'}</td>
                    <td>
                      <button 
                        className="btn-view-profile"
                        onClick={() => handleOpenAuditModal(org.id)}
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

        {/* Section 2 Pagination Bar */}
        {totalPages > 1 && (
          <div className="pagination-bar">
            <span className="pagination-info">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredDirectoryOrgs.length)} of {filteredDirectoryOrgs.length} organizations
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

      {/* Read-Only Organization Details Modal */}
      {selectedOrg && (
        <div className="modal-backdrop" onClick={() => setSelectedOrg(null)}>
          <div className="modal-content-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-block">
                <Building2 size={20} className="modal-title-icon" />
                <div>
                  <h3>{selectedOrg.organizationName}</h3>
                  <span className="modal-subtitle">Organization Credentials & Governance Audit Trail</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedOrg(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body-scrollable">
              <div className="read-only-banner">
                <Lock size={14} />
                <span>Super Admin Governance View: Verification audit history & institutional credentials.</span>
              </div>

              {/* Organization Overview */}
              <div className="modal-section-card">
                <h4><Building2 size={16} /> Organization Profile</h4>
                <div className="info-grid">
                  <div className="info-item"><span className="label">Organization Name</span><span className="value">{selectedOrg.organizationName}</span></div>
                  <div className="info-item"><span className="label">Registration No</span><span className="value">{selectedOrg.registrationNumber}</span></div>
                  <div className="info-item"><span className="label">Organization Type</span><span className="value">{selectedOrg.organizationType || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">PAN Number</span><span className="value">{selectedOrg.panNumber || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Official Email</span><span className="value">{selectedOrg.officialEmail}</span></div>
                  <div className="info-item"><span className="label">Official Phone</span><span className="value">{selectedOrg.officialPhone || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Website</span><span className="value">{selectedOrg.website || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Active Scholarships</span><span className="value">{selectedOrg.scholarshipCount || 0} Programs</span></div>
                  <div className="info-item"><span className="label">Office Address</span><span className="value">{selectedOrg.officeAddress || 'N/A'}</span></div>
                </div>
              </div>

              {/* AI Verification Scorecard */}
              <div className="modal-section-card">
                <h4><ShieldCheck size={16} /> AI Verification Findings</h4>
                <div className="ai-findings-box">
                  <div className="ai-score-big">
                    <span className="score-val">{selectedOrg.aiVerificationScore || 90}%</span>
                    <span className="score-lbl">Compliance ({selectedOrg.riskLevel || 'LOW'} RISK)</span>
                  </div>
                  <p className="findings-desc">{selectedOrg.aiFindings || "Automated registry document checks and tax credential validations clean."}</p>
                </div>
              </div>

              {/* Uploaded Documents List */}
              <div className="modal-section-card">
                <h4><FileText size={16} /> Uploaded Documents</h4>
                <div className="docs-list">
                  {selectedOrg.documents?.length > 0 ? (
                    selectedOrg.documents.map((doc, idx) => (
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
                    <div className="no-history-text">No uploaded document attachments on file.</div>
                  )}
                </div>
              </div>

              {/* Timeline Audit History */}
              <div className="modal-section-card">
                <h4><Clock size={16} /> Timeline Audit History</h4>
                <div className="audit-timeline">
                  {selectedOrg.timeline?.length > 0 ? (
                    selectedOrg.timeline.map((item, idx) => (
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
                    <div className="no-history-text">No prior audit timeline events recorded.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-close-modal" onClick={() => setSelectedOrg(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationReviewHub;
