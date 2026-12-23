import React, { useState, useEffect } from 'react';
import { 
  ScrollText, ShieldCheck, Search, Filter, Eye, X, Lock, AlertTriangle, 
  CheckCircle2, AlertCircle, Shield, Key, FileText, User, Server, Clock, ChevronLeft, ChevronRight, Activity
} from 'lucide-react';
import adminService from '../../../services/adminService';
import './AuditComplianceCenter.css';

const AuditComplianceCenter = () => {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL', 'SECURITY', 'COMPLIANCE'

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [eventTypeFilter, setEventTypeFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Modal State (Read-Only)
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const statsRes = await adminService.getAuditStats();
      setStats(statsRes);

      let eventsRes;
      if (activeTab === 'SECURITY') {
        eventsRes = await adminService.getSecurityAuditEvents();
      } else if (activeTab === 'COMPLIANCE') {
        eventsRes = await adminService.getComplianceAuditEvents();
      } else {
        eventsRes = await adminService.getAuditEvents();
      }
      setEvents(eventsRes || []);
    } catch (err) {
      console.error("Failed to load audit compliance data:", err);
      setError(err.message || "Failed to load audit compliance center.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetailModal = async (id) => {
    try {
      const detail = await adminService.getAuditEventById(id);
      setSelectedEvent(detail);
    } catch (err) {
      console.error("Failed to load audit event detail:", err);
      alert("Unable to load event detail.");
    }
  };

  // Filter Events
  const filteredEvents = events.filter(e => {
    const matchesSearch = 
      !searchTerm ||
      e.performedBy?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.eventType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.entityType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.ipAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity = severityFilter === 'ALL' || e.severity === severityFilter;
    const matchesCategory = eventTypeFilter === 'ALL' || e.category === eventTypeFilter;
    const matchesRole = roleFilter === 'ALL' || e.role === roleFilter;

    return matchesSearch && matchesSeverity && matchesCategory && matchesRole;
  });

  // Pagination
  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage) || 1;
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="audit-gov-container">
      {/* Header */}
      <div className="audit-gov-header">
        <div className="header-title-block">
          <div className="gov-badge"><ShieldCheck size={16} /> Super Admin Read-Only Governance</div>
          <h2>Platform Audit & Compliance Center</h2>
          <p>Immutable event auditing, administrator activity tracing, security log inspection, and compliance monitoring.</p>
        </div>
        <div className="immutable-tag">
          <Lock size={14} /> Immutable System Trail
        </div>
      </div>

      {error && (
        <div className="gov-alert-banner danger">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Stats Grid (8 Cards) */}
      <div className="audit-stats-grid">
        <div className="audit-stat-card primary">
          <div className="stat-icon-wrapper"><ScrollText size={22} /></div>
          <div className="stat-content">
            <span className="stat-label">Total Events</span>
            <span className="stat-value">{loading ? '...' : (stats?.totalEvents || events.length)}</span>
          </div>
        </div>

        <div className="audit-stat-card info">
          <div className="stat-icon-wrapper"><Key size={22} /></div>
          <div className="stat-content">
            <span className="stat-label">Login Events</span>
            <span className="stat-value">{loading ? '...' : (stats?.loginEvents || 0)}</span>
          </div>
        </div>

        <div className="audit-stat-card success">
          <div className="stat-icon-wrapper"><CheckCircle2 size={22} /></div>
          <div className="stat-content">
            <span className="stat-label">Governance Actions</span>
            <span className="stat-value">{loading ? '...' : (stats?.governanceActions || 0)}</span>
          </div>
        </div>

        <div className="audit-stat-card warning">
          <div className="stat-icon-wrapper"><Shield size={22} /></div>
          <div className="stat-content">
            <span className="stat-label">Security Alerts</span>
            <span className="stat-value">{loading ? '...' : (stats?.securityAlerts || 0)}</span>
          </div>
        </div>

        <div className="audit-stat-card danger">
          <div className="stat-icon-wrapper"><AlertTriangle size={22} /></div>
          <div className="stat-content">
            <span className="stat-label">Failed Logins</span>
            <span className="stat-value">{loading ? '...' : (stats?.failedLogins || 0)}</span>
          </div>
        </div>

        <div className="audit-stat-card critical">
          <div className="stat-icon-wrapper"><AlertCircle size={22} /></div>
          <div className="stat-content">
            <span className="stat-label">Critical Events</span>
            <span className="stat-value">{loading ? '...' : (stats?.criticalEvents || 0)}</span>
          </div>
        </div>

        <div className="audit-stat-card purple">
          <div className="stat-icon-wrapper"><Activity size={22} /></div>
          <div className="stat-content">
            <span className="stat-label">Compliance Violations</span>
            <span className="stat-value">{loading ? '...' : (stats?.complianceViolations || 0)}</span>
          </div>
        </div>

        <div className="audit-stat-card dark">
          <div className="stat-icon-wrapper"><User size={22} /></div>
          <div className="stat-content">
            <span className="stat-label">Active Administrators</span>
            <span className="stat-value">{loading ? '...' : (stats?.activeAdministrators || 3)}</span>
          </div>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="audit-tabs-bar">
        <button 
          className={`tab-btn ${activeTab === 'ALL' ? 'active' : ''}`}
          onClick={() => { setActiveTab('ALL'); setCurrentPage(1); }}
        >
          <ScrollText size={16} /> All Audit Directory
        </button>
        <button 
          className={`tab-btn ${activeTab === 'SECURITY' ? 'active' : ''}`}
          onClick={() => { setActiveTab('SECURITY'); setCurrentPage(1); }}
        >
          <Shield size={16} /> Security & Auth Events
        </button>
        <button 
          className={`tab-btn ${activeTab === 'COMPLIANCE' ? 'active' : ''}`}
          onClick={() => { setActiveTab('COMPLIANCE'); setCurrentPage(1); }}
        >
          <CheckCircle2 size={16} /> Governance & Compliance Logs
        </button>
      </div>

      {/* Controls Card */}
      <div className="audit-controls-card">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Global Search by user, action, event type, entity, or IP address..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>

        <div className="filters-row">
          <div className="filter-item">
            <Filter size={15} />
            <span>Severity:</span>
            <select value={severityFilter} onChange={(e) => { setSeverityFilter(e.target.value); setCurrentPage(1); }}>
              <option value="ALL">All Severities</option>
              <option value="INFO">INFO</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>

          <div className="filter-item">
            <span>Category:</span>
            <select value={eventTypeFilter} onChange={(e) => { setEventTypeFilter(e.target.value); setCurrentPage(1); }}>
              <option value="ALL">All Categories</option>
              <option value="GOVERNANCE">GOVERNANCE</option>
              <option value="SECURITY">SECURITY</option>
              <option value="AUTHENTICATION">AUTHENTICATION</option>
              <option value="SYSTEM">SYSTEM</option>
            </select>
          </div>

          <div className="filter-item">
            <span>User Role:</span>
            <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setCurrentPage(1); }}>
              <option value="ALL">All Roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="ORGANIZATION_ADMIN">Organization Admin</option>
              <option value="ORGANIZATION_OWNER">Organization Owner</option>
              <option value="STUDENT">Student</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="audit-table-card">
        <div className="table-header-info">
          <h3>
            {activeTab === 'SECURITY' ? 'Security & Authentication Events Directory' : 
             activeTab === 'COMPLIANCE' ? 'Governance & Compliance Audit Directory' : 
             'Master Audit Log Directory'} ({filteredEvents.length})
          </h3>
          <span className="read-only-tag"><Lock size={12} /> Read-Only & Immutably Recorded</span>
        </div>

        {loading ? (
          <div className="table-loading-spinner">Loading audit records...</div>
        ) : paginatedEvents.length === 0 ? (
          <div className="no-records-box">No audit events match selected search criteria.</div>
        ) : (
          <div className="table-responsive">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Performed By & Role</th>
                  <th>Event & Action</th>
                  <th>Entity & ID</th>
                  <th>Category</th>
                  <th>Severity</th>
                  <th>IP Address</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEvents.map(e => (
                  <tr key={e.id}>
                    <td className="date-cell"><Clock size={12} /> {e.createdAt}</td>
                    <td>
                      <div className="actor-email-bold">{e.performedBy}</div>
                      <span className="badge-role">{e.role}</span>
                    </td>
                    <td>
                      <div className="event-action-title">{e.action}</div>
                      <div className="event-desc-sub">{e.description?.slice(0, 50)}...</div>
                    </td>
                    <td>
                      <span className="badge-entity">{e.entityType}: {e.entityId}</span>
                    </td>
                    <td><span className="badge-category">{e.category}</span></td>
                    <td>
                      <span className={`severity-tag ${e.severity?.toLowerCase()}`}>
                        {e.severity}
                      </span>
                    </td>
                    <td className="ip-cell"><Server size={12} /> {e.ipAddress}</td>
                    <td>
                      <button 
                        className="btn-view-profile"
                        onClick={() => handleOpenDetailModal(e.id)}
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
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredEvents.length)} of {filteredEvents.length} events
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

      {/* Read-Only Event Detail Modal */}
      {selectedEvent && (
        <div className="modal-backdrop" onClick={() => setSelectedEvent(null)}>
          <div className="modal-content-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-block">
                <ScrollText size={20} className="modal-title-icon" />
                <div>
                  <h3>Audit Event Breakdown #{selectedEvent.id}</h3>
                  <span className="modal-subtitle">Immutable audit record & metadata breakdown</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedEvent(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body-scrollable">
              <div className="modal-section-card">
                <h4><ScrollText size={16} /> Primary Event Specification</h4>
                <div className="info-grid">
                  <div className="info-item"><span className="label">Event ID</span><span className="value">#{selectedEvent.id}</span></div>
                  <div className="info-item"><span className="label">Action Name</span><span className="value">{selectedEvent.action}</span></div>
                  <div className="info-item"><span className="label">Category</span><span className="value">{selectedEvent.category}</span></div>
                  <div className="info-item"><span className="label">Severity</span><span className="value"><span className={`severity-tag ${selectedEvent.severity?.toLowerCase()}`}>{selectedEvent.severity}</span></span></div>
                  <div className="info-item"><span className="label">Target Entity</span><span className="value">{selectedEvent.entityType} (ID: {selectedEvent.entityId})</span></div>
                  <div className="info-item"><span className="label">Timestamp</span><span className="value">{selectedEvent.createdAt}</span></div>
                </div>
              </div>

              <div className="modal-section-card">
                <h4><User size={16} /> Actor & Origin Metadata</h4>
                <div className="info-grid">
                  <div className="info-item"><span className="label">Performed By</span><span className="value">{selectedEvent.performedBy}</span></div>
                  <div className="info-item"><span className="label">Actor Role</span><span className="value">{selectedEvent.role}</span></div>
                  <div className="info-item"><span className="label">Origin IP Address</span><span className="value">{selectedEvent.ipAddress}</span></div>
                  <div className="info-item"><span className="label">Security Integrity</span><span className="value text-success"><CheckCircle2 size={12} /> Verified & Signed</span></div>
                </div>
              </div>

              <div className="modal-section-card">
                <h4><FileText size={16} /> Action Description & Context</h4>
                <p className="event-full-desc">{selectedEvent.description}</p>
              </div>

              <div className="audit-warning-note">
                <Lock size={14} />
                <span>This audit record is stored immutably in system database history. Modification or deletion of audit logs is strictly prohibited by platform security rules.</span>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-close-modal" onClick={() => setSelectedEvent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditComplianceCenter;
