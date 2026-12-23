import React, { useState, useEffect } from 'react';
import { 
  Bell, Send, ShieldCheck, CheckCircle2, Clock, AlertTriangle, Search, Filter, 
  Eye, X, FileText, Lock, Users, Radio, ChevronLeft, ChevronRight, PlusCircle, AlertCircle, RefreshCw
} from 'lucide-react';
import adminService from '../../../services/adminService';
import './NotificationsManagement.css';

const NotificationsManagement = () => {
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [audienceFilter, setAudienceFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Modals
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showComposer, setShowComposer] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    audience: 'ALL_USERS',
    priority: 'MEDIUM'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, listRes] = await Promise.all([
        adminService.getNotificationStats(),
        adminService.getNotifications()
      ]);
      setStats(statsRes);
      setNotifications(listRes || []);
    } catch (err) {
      console.error("Failed to load notifications data:", err);
      setError(err.message || "Failed to load notifications dashboard.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetailModal = async (id) => {
    try {
      const detail = await adminService.getNotificationById(id);
      setSelectedNotification(detail);
    } catch (err) {
      console.error("Failed to load notification detail:", err);
      alert("Unable to load notification detail.");
    }
  };

  const handleSendAnnouncement = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.message.trim()) {
      alert("Please fill in both title and announcement message.");
      return;
    }

    setSubmitting(true);
    try {
      await adminService.createAnnouncement(formData);
      setShowComposer(false);
      setFormData({ title: '', message: '', audience: 'ALL_USERS', priority: 'MEDIUM' });
      await fetchData();
      alert("Broadcast announcement successfully sent and logged to audit trail!");
    } catch (err) {
      console.error("Failed to send announcement:", err);
      alert(err.message || "Failed to dispatch broadcast announcement.");
    } finally {
      setSubmitting(false);
    }
  };

  // Filter Notifications
  const filteredNotifications = notifications.filter(n => {
    const matchesSearch = 
      !searchTerm ||
      n.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.sentBy?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = typeFilter === 'ALL' || n.type === typeFilter;
    const matchesAudience = audienceFilter === 'ALL' || n.audience === audienceFilter;

    return matchesSearch && matchesType && matchesAudience;
  });

  // Pagination
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage) || 1;
  const paginatedNotifications = filteredNotifications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="notif-gov-container">
      {/* Header */}
      <div className="notif-gov-header">
        <div className="header-title-block">
          <div className="gov-badge"><ShieldCheck size={16} /> Super Admin Governance</div>
          <h2>Platform Notifications & Broadcast Governance Hub</h2>
          <p>Send platform-wide announcements, review broadcast logs, and monitor delivery statistics.</p>
        </div>
        <button 
          className="btn-create-announcement"
          onClick={() => setShowComposer(true)}
        >
          <PlusCircle size={18} /> Compose Announcement
        </button>
      </div>

      {error && (
        <div className="gov-alert-banner">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Stats Row */}
      <div className="notif-stats-grid">
        <div className="notif-stat-card primary">
          <div className="stat-icon-wrapper"><Bell size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Total Sent</span>
            <span className="stat-value">{loading ? '...' : (stats?.totalNotifications || notifications.length || 0)}</span>
          </div>
        </div>

        <div className="notif-stat-card success">
          <div className="stat-icon-wrapper"><CheckCircle2 size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Delivered Messages</span>
            <span className="stat-value">{loading ? '...' : (stats?.deliveredCount || 0)}</span>
          </div>
        </div>

        <div className="notif-stat-card danger">
          <div className="stat-icon-wrapper"><AlertCircle size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Failed Delivery</span>
            <span className="stat-value">{loading ? '...' : (stats?.failedCount || 0)}</span>
          </div>
        </div>

        <div className="notif-stat-card warning">
          <div className="stat-icon-wrapper"><Clock size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Pending Delivery</span>
            <span className="stat-value">{loading ? '...' : (stats?.pendingCount || 0)}</span>
          </div>
        </div>

        <div className="notif-stat-card highlight">
          <div className="stat-icon-wrapper"><Radio size={24} /></div>
          <div className="stat-content">
            <span className="stat-label">Announcements & Broadcasts</span>
            <span className="stat-value">{loading ? '...' : ((stats?.totalAnnouncements || 0) + (stats?.totalBroadcasts || 0))}</span>
          </div>
        </div>
      </div>

      {/* Controls Card */}
      <div className="notif-controls-card">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search notifications by title, message, or sender..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>

        <div className="filters-row">
          <div className="filter-item">
            <Filter size={16} />
            <span>Audience:</span>
            <select value={audienceFilter} onChange={(e) => { setAudienceFilter(e.target.value); setCurrentPage(1); }}>
              <option value="ALL">All Audiences</option>
              <option value="ALL_USERS">All Users</option>
              <option value="STUDENTS">Students</option>
              <option value="ORGANIZATION_ADMINS">Organization Admins</option>
              <option value="ORGANIZATION_MEMBERS">Organization Members</option>
              <option value="ADMINS">Admins</option>
            </select>
          </div>

          <div className="filter-item">
            <span>Type:</span>
            <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}>
              <option value="ALL">All Types</option>
              <option value="ANNOUNCEMENT">Announcement</option>
              <option value="BROADCAST">Broadcast</option>
              <option value="SYSTEM">System</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Directory Table */}
      <div className="notif-table-card">
        <div className="table-header-info">
          <h3>Notification Governance Directory ({filteredNotifications.length})</h3>
          <span className="read-only-tag"><Lock size={12} /> Audited Communication Log</span>
        </div>

        {loading ? (
          <div className="table-loading-spinner">Loading notification logs...</div>
        ) : paginatedNotifications.length === 0 ? (
          <div className="no-records-box">No notification records found matching selected filters.</div>
        ) : (
          <div className="table-responsive">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Title & Subject</th>
                  <th>Type</th>
                  <th>Target Audience</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Delivery Ratio</th>
                  <th>Sent By</th>
                  <th>Timestamp</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedNotifications.map(n => (
                  <tr key={n.id}>
                    <td>
                      <div className="notif-title-bold">{n.title}</div>
                      <div className="notif-msg-sub">{n.message?.slice(0, 60)}...</div>
                    </td>
                    <td><span className="badge-type">{n.type}</span></td>
                    <td>
                      <span className="badge-audience">
                        <Users size={12} /> {n.audience?.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <span className={`priority-tag ${n.priority?.toLowerCase()}`}>
                        {n.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`badge-status ${n.status?.toLowerCase()}`}>
                        {n.status}
                      </span>
                    </td>
                    <td className="ratio-cell">
                      <strong>{n.deliveryCount || 0}</strong> / {(n.deliveryCount || 0) + (n.failureCount || 0)} Recipients
                    </td>
                    <td className="sender-cell">{n.sentBy || 'Super Admin'}</td>
                    <td className="date-cell">{n.createdAt || 'N/A'}</td>
                    <td>
                      <button 
                        className="btn-view-profile"
                        onClick={() => handleOpenDetailModal(n.id)}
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
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredNotifications.length)} of {filteredNotifications.length} notifications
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

      {/* Announcement Composer Modal */}
      {showComposer && (
        <div className="modal-backdrop" onClick={() => setShowComposer(false)}>
          <div className="modal-content-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-block">
                <Send size={20} className="modal-title-icon" />
                <div>
                  <h3>Compose Platform Announcement</h3>
                  <span className="modal-subtitle">Broadcast announcement messages across platform roles</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowComposer(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSendAnnouncement}>
              <div className="modal-body-scrollable">
                <div className="form-group">
                  <label className="form-label">Announcement Title / Subject *</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="e.g., Mandatory Platform Security Update"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-row-2col">
                  <div className="form-group">
                    <label className="form-label">Target Audience *</label>
                    <select 
                      className="form-control"
                      value={formData.audience}
                      onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                    >
                      <option value="ALL_USERS">All Users (Platform-Wide)</option>
                      <option value="STUDENTS">Students Only</option>
                      <option value="ORGANIZATION_ADMINS">Organization Admins Only</option>
                      <option value="ORGANIZATION_MEMBERS">Organization Members Only</option>
                      <option value="ADMINS">Admins Only</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Priority Level *</label>
                    <select 
                      className="form-control"
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    >
                      <option value="HIGH">High Priority</option>
                      <option value="MEDIUM">Medium Priority</option>
                      <option value="LOW">Low Priority</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Announcement Message Body *</label>
                  <textarea 
                    className="form-control text-area"
                    rows="5"
                    placeholder="Type the detailed broadcast message here..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                  ></textarea>
                </div>

                <div className="audit-warning-note">
                  <Lock size={14} />
                  <span>Every broadcast announcement automatically logs an immutable audit trail entry and dispatches emails to target users.</span>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-close-modal" onClick={() => setShowComposer(false)}>Cancel</button>
                <button type="submit" className="btn-submit-action" disabled={submitting}>
                  <Send size={16} /> {submitting ? 'Dispatching Broadcast...' : 'Dispatch Broadcast Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Read-Only Notification Detail Modal */}
      {selectedNotification && (
        <div className="modal-backdrop" onClick={() => setSelectedNotification(null)}>
          <div className="modal-content-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-block">
                <Bell size={20} className="modal-title-icon" />
                <div>
                  <h3>Notification Breakdown #{selectedNotification.id}</h3>
                  <span className="modal-subtitle">Delivery details & recipient delivery audit log</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedNotification(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body-scrollable">
              <div className="modal-section-card">
                <h4><Bell size={16} /> Message Overview</h4>
                <div className="info-grid">
                  <div className="info-item"><span className="label">Title</span><span className="value">{selectedNotification.title}</span></div>
                  <div className="info-item"><span className="label">Type</span><span className="value">{selectedNotification.type}</span></div>
                  <div className="info-item"><span className="label">Audience</span><span className="value">{selectedNotification.audience}</span></div>
                  <div className="info-item"><span className="label">Priority</span><span className="value">{selectedNotification.priority}</span></div>
                  <div className="info-item"><span className="label">Status</span><span className="value">{selectedNotification.status}</span></div>
                  <div className="info-item"><span className="label">Dispatched By</span><span className="value">{selectedNotification.sentBy}</span></div>
                  <div className="info-item"><span className="label">Created At</span><span className="value">{selectedNotification.createdAt}</span></div>
                  <div className="info-item"><span className="label">Delivery Count</span><span className="value">{selectedNotification.deliveryCount} Recipients</span></div>
                </div>
                <div className="msg-body-box">
                  <span className="label">Full Message Body:</span>
                  <p className="msg-text">{selectedNotification.message}</p>
                </div>
              </div>

              {/* Delivery History Audit Table */}
              <div className="modal-section-card">
                <h4><Clock size={16} /> Recipient Delivery Audit Log</h4>
                <div className="table-responsive">
                  <table className="gov-table text-sm">
                    <thead>
                      <tr>
                        <th>Recipient Email</th>
                        <th>Delivery Status</th>
                        <th>Delivered Timestamp</th>
                        <th>Failure Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedNotification.deliveryHistory?.length > 0 ? (
                        selectedNotification.deliveryHistory.map((item, idx) => (
                          <tr key={idx}>
                            <td className="recipient-email">{item.recipient}</td>
                            <td>
                              <span className={`badge-status ${item.deliveryStatus?.toLowerCase()}`}>
                                {item.deliveryStatus}
                              </span>
                            </td>
                            <td className="date-cell">{item.deliveredAt || 'N/A'}</td>
                            <td className="reason-cell">{item.failureReason || 'None'}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="no-history-text">No granular recipient delivery logs recorded.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-close-modal" onClick={() => setSelectedNotification(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsManagement;
