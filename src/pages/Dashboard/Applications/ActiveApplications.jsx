import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Clock, CheckCircle2, AlertCircle, Search, Filter, ArrowRight, FileText, RefreshCw, Send, ShieldCheck, ExternalLink } from 'lucide-react';
import studentService from '../../../services/studentService';
import './Applications.css';

const ActiveApplications = () => {
  const navigate = useNavigate();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadActiveApplications = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getActiveApplications();
      setApps(data || []);
    } catch (err) {
      console.error('Failed to load active applications:', err);
      setError(err.message || 'Failed to fetch active applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActiveApplications();
  }, []);

  const filteredApps = apps.filter(app => {
    const query = searchQuery.toLowerCase();
    const title = (app.scholarshipTitle || app.scholarshipName || '').toLowerCase();
    const org = (app.organizationName || app.provider || '').toLowerCase();
    const num = (app.applicationNumber || '').toLowerCase();
    return title.includes(query) || org.includes(query) || num.includes(query);
  });

  const getStatusBadge = (status) => {
    const st = (status || '').toUpperCase();
    switch (st) {
      case 'SUBMITTED':
        return <span className="status-pill submitted"><Send size={13} /> Submitted</span>;
      case 'UNDER_REVIEW':
      case 'IN_REVIEW':
        return <span className="status-pill under-review"><Clock size={13} /> Under Review</span>;
      case 'PENDING_REVIEW':
        return <span className="status-pill pending"><Clock size={13} /> Pending Review</span>;
      case 'DOCUMENTS_REQUESTED':
        return <span className="status-pill action-required"><AlertCircle size={13} /> Documents Requested</span>;
      default:
        return <span className="status-pill submitted">{status}</span>;
    }
  };

  const getProgressInfo = (status) => {
    const st = (status || '').toUpperCase();
    switch (st) {
      case 'SUBMITTED':
        return { pct: 33, step: 'Application Submitted • Awaiting Review' };
      case 'UNDER_REVIEW':
      case 'IN_REVIEW':
        return { pct: 66, step: 'Verification Review in Progress' };
      case 'PENDING_REVIEW':
        return { pct: 50, step: 'Verification Queue' };
      case 'DOCUMENTS_REQUESTED':
        return { pct: 40, step: 'Additional Documents Required' };
      default:
        return { pct: 25, step: 'Processing' };
    }
  };

  return (
    <div className="applications-subpage animate-fade-in">
      <div className="breadcrumb-trail">
        <span>Applications</span>
        <span>›</span>
        <strong>Active Applications</strong>
      </div>

      <div className="subpage-header-flex">
        <div>
          <h1 className="subpage-title">Active Applications</h1>
          <p className="subpage-subtitle">Track all your ongoing scholarship applications in real time</p>
        </div>
        <button onClick={() => navigate('/dashboard/applications/history')} className="btn-header-secondary">
          View Application History →
        </button>
      </div>

      {/* Real Stats Bar */}
      <div className="apps-stats-grid">
        <div className="app-stat-box">
          <span className="app-stat-num">{apps.length}</span>
          <span className="app-stat-lbl">Active Applications</span>
        </div>
        <div className="app-stat-box">
          <span className="app-stat-num">
            {apps.filter(a => ['UNDER_REVIEW', 'IN_REVIEW'].includes((a.status || '').toUpperCase())).length}
          </span>
          <span className="app-stat-lbl">Under Review</span>
        </div>
        <div className="app-stat-box">
          <span className="app-stat-num">
            {apps.filter(a => (a.status || '').toUpperCase() === 'SUBMITTED').length}
          </span>
          <span className="app-stat-lbl">Submitted</span>
        </div>
        <div className="app-stat-box">
          <span className="app-stat-num">
            {apps.filter(a => (a.status || '').toUpperCase() === 'DOCUMENTS_REQUESTED').length}
          </span>
          <span className="app-stat-lbl">Action Required</span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="apps-search-filter-row">
        <div className="mini-search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search by scholarship title, application number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading && (
        <div className="sch-loading-state mt-24">
          <div className="spinner"></div>
          <p>Fetching active applications...</p>
        </div>
      )}

      {error && !loading && (
        <div className="sch-error-card mt-24">
          <AlertCircle size={28} color="#D32F2F" />
          <div>
            <h3>Unable to load active applications</h3>
            <p>{error}</p>
          </div>
          <button onClick={loadActiveApplications} className="btn-retry-sch">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {!loading && !error && apps.length === 0 && (
        <div className="sch-empty-card mt-24">
          <FileText size={48} color="#7C6C8E" />
          <h3>No active applications found</h3>
          <p>You have not submitted any active scholarship applications yet. Browse eligible schemes and submit an application to track it here.</p>
          <button onClick={() => navigate('/dashboard/scholarships')} className="btn-clear-filters-cta">
            Explore Available Scholarships
          </button>
        </div>
      )}

      {/* Active Applications Cards */}
      {!loading && !error && apps.length > 0 && (
        <div className="active-apps-list">
          {filteredApps.map((app) => {
            const { pct, step } = getProgressInfo(app.status);
            const formattedDate = app.appliedAt
              ? new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
              : 'N/A';
            const amountText = app.awardAmount ? `₹${Number(app.awardAmount).toLocaleString('en-IN')}` : 'Grant';

            return (
              <div key={app.id} className="active-app-card">
                <div className="app-col-info">
                  <span className="app-num-tag">App #{app.applicationNumber}</span>
                  <h3 className="app-name">{app.scholarshipTitle}</h3>
                  <span className="app-provider">Provider: {app.organizationName || 'Verified Organization'}</span>
                  <span className="app-date">Submitted on {formattedDate}</span>
                </div>

                <div className="app-col-status">
                  <span className="current-status-lbl">Status</span>
                  {getStatusBadge(app.status)}
                  {app.remarks && <p className="status-msg">{app.remarks}</p>}
                </div>

                <div className="app-col-progress">
                  <div className="progress-bar-header">
                    <span>Evaluation Stage</span>
                    <strong>{pct}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }}></div>
                  </div>
                  <span className="step-count">{step}</span>
                </div>

                <div className="app-col-deadline">
                  <span>Award Amount</span>
                  <strong className="amount-highlight">{amountText}</strong>
                </div>

                <button
                  onClick={() => navigate(`/dashboard/applications/${app.id}`)}
                  className="btn-app-details"
                >
                  View Details
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActiveApplications;
