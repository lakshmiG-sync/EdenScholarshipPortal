import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Search, Filter, Eye } from 'lucide-react';
import organizationService from '../../../services/organizationService';
import './OwnerApplications.css';

const OwnerApplications = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    organizationService.getOwnerApplications()
      .then(res => { if (!cancelled) setApplications(Array.isArray(res) ? res : []); })
      .catch(err => { if (!cancelled) setError(err.message || 'Failed to load applications.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const statusCounts = applications.reduce((acc, app) => {
    const s = (app.status || 'UNKNOWN').toUpperCase();
    acc[s] = (acc[s] || 0) + 1;
    acc.total = (acc.total || 0) + 1;
    return acc;
  }, {});

  const filterTabs = [
    { label: 'All', count: statusCounts.total || 0 },
    { label: 'PENDING', count: statusCounts.PENDING || 0 },
    { label: 'UNDER_REVIEW', count: statusCounts.UNDER_REVIEW || 0 },
    { label: 'APPROVED', count: statusCounts.APPROVED || 0 },
    { label: 'REJECTED', count: statusCounts.REJECTED || 0 }
  ];

  const filteredApps = applications.filter(app => {
    const appStatus = (app.status || '').toUpperCase();
    const matchesFilter = activeFilter === 'All' || appStatus === activeFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (app.studentName || '').toLowerCase().includes(q) ||
      (app.applicationNumber || String(app.id || '')).toLowerCase().includes(q) ||
      (app.scholarshipTitle || '').toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const formatStatus = (s) => (s || 'UNKNOWN').replace(/_/g, ' ');

  return (
    <div className="portal-applications-page animate-fade-in">
      <div className="comm-subpage-header">
        <div>
          <h1 className="comm-subpage-title">Applications Management</h1>
          <p className="comm-subpage-subtitle">Review and manage student applications across your organization's scholarship programs.</p>
        </div>
        <div className="header-actions-group">
          <button className="btn-export-data" disabled>
            <Download size={16} /> Export Data
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="comm-apps-controls-panel">
        <div className="tabs-search-row">
          <div className="filter-tabs-pills">
            {filterTabs.map((tab) => (
              <button
                key={tab.label}
                onClick={() => setActiveFilter(tab.label)}
                className={`app-tab-pill ${activeFilter === tab.label ? 'active' : ''}`}
              >
                {tab.label === 'All' ? 'All' : formatStatus(tab.label)} ({tab.count})
              </button>
            ))}
          </div>

          <div className="dropdown-filters-group">
            <select className="mini-select-filter">
              <option>Scholarship Type</option>
              <option>Merit Based</option>
              <option>Need Based</option>
            </select>

            <select className="mini-select-filter">
              <option>Date Range</option>
              <option>This Month</option>
              <option>Last 30 Days</option>
            </select>

            <button className="btn-filter-icon"><Filter size={16} /></button>
          </div>
        </div>

        <div className="mini-search-box w-full mt-16">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search applications by student name, ID or scholarship..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {error && <p className="comm-error-text">{error}</p>}
      {loading && <p className="comm-loading-text">Loading applications...</p>}

      {/* Applications Data Table */}
      <div className="table-card-wrapper">
        <table className="comm-data-table">
          <thead>
            <tr>
              <th>STUDENT DETAILS</th>
              <th>SCHOLARSHIP</th>
              <th>AWARD AMOUNT</th>
              <th>STATUS</th>
              <th>APPLIED DATE</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredApps.map((app) => (
              <tr key={app.id}>
                <td>
                  <div className="student-profile-cell">
                    <div className="student-thumb-avatar student-initials">
                      {(app.studentName || '?').split(' ').map(w => w[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <strong>{app.studentName}</strong>
                      <span>{app.applicationNumber || `#${app.id}`}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <strong className="table-sch-name">{app.scholarshipTitle}</strong>
                </td>
                <td>
                  {app.awardAmount != null ? `₹ ${Number(app.awardAmount).toLocaleString('en-IN')}` : '—'}
                </td>
                <td>
                  <span className={`status-pill ${(app.status || '').toLowerCase()}`}>
                    {formatStatus(app.status)}
                  </span>
                </td>
                <td>{app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('en-IN') : '—'}</td>
                <td>
                  <button
                    onClick={() => navigate(`/owner/applications/${app.id}`)}
                    className="btn-review-app"
                  >
                    <Eye size={14} /> Review
                  </button>
                </td>
              </tr>
            ))}
            {!loading && !error && filteredApps.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted, #888)' }}>
                  No applications found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="table-pagination-footer">
          <span>Showing {filteredApps.length} of {applications.length} applications</span>
        </div>
      </div>
    </div>
  );
};

export default OwnerApplications;
