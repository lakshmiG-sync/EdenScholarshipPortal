import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Download, CheckCircle2, XCircle, Clock, AlertCircle, RefreshCw, FileText, Award, ArrowLeft } from 'lucide-react';
import studentService from '../../../services/studentService';
import './Applications.css';

const ApplicationHistory = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedApp, setSelectedApp] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filterTabs = ['All', 'APPROVED', 'DISBURSED', 'REJECTED', 'WITHDRAWN'];

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getApplicationHistory();
      setHistory(data || []);
      if (data && data.length > 0) {
        setSelectedApp(data[0]);
      } else {
        setSelectedApp(null);
      }
    } catch (err) {
      console.error('Failed to load application history:', err);
      setError(err.message || 'Failed to fetch application history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const filteredHistory = history.filter(item => {
    const st = (item.status || '').toUpperCase();
    const matchesFilter = activeFilter === 'All' || st === activeFilter.toUpperCase();
    const title = (item.scholarshipTitle || item.title || '').toLowerCase();
    const org = (item.organizationName || item.provider || '').toLowerCase();
    const num = (item.applicationNumber || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    const matchesSearch = title.includes(query) || org.includes(query) || num.includes(query);
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status) => {
    const st = (status || '').toUpperCase();
    switch (st) {
      case 'APPROVED':
      case 'AWARDED':
        return <span className="status-pill approved"><Award size={13} /> Approved</span>;
      case 'DISBURSED':
        return <span className="status-pill disbursed"><CheckCircle2 size={13} /> Disbursed</span>;
      case 'REJECTED':
        return <span className="status-pill rejected"><XCircle size={13} /> Rejected</span>;
      case 'WITHDRAWN':
        return <span className="status-pill withdrawn"><AlertCircle size={13} /> Withdrawn</span>;
      default:
        return <span className="status-pill submitted">{status}</span>;
    }
  };

  return (
    <div className="applications-subpage animate-fade-in">
      <div className="breadcrumb-trail">
        <span>Applications</span>
        <span>›</span>
        <strong>Application History</strong>
      </div>

      <div className="subpage-header-flex">
        <div>
          <h1 className="subpage-title">Application History</h1>
          <p className="subpage-subtitle">View all your completed and past scholarship applications</p>
        </div>
        <button onClick={() => navigate('/dashboard/applications/active')} className="btn-header-secondary">
          ← Back to Active Applications
        </button>
      </div>

      {/* Filter Tabs Pills */}
      <div className="history-filter-pills">
        {filterTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveFilter(tab)}
            className={`history-pill ${activeFilter === tab ? 'active' : ''}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="apps-search-filter-row mb-16">
        <div className="mini-search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search past applications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading && (
        <div className="sch-loading-state mt-24">
          <div className="spinner"></div>
          <p>Loading application history...</p>
        </div>
      )}

      {error && !loading && (
        <div className="sch-error-card mt-24">
          <AlertCircle size={28} color="#D32F2F" />
          <div>
            <h3>Unable to load application history</h3>
            <p>{error}</p>
          </div>
          <button onClick={loadHistory} className="btn-retry-sch">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {!loading && !error && history.length === 0 && (
        <div className="sch-empty-card mt-24">
          <FileText size={48} color="#7C6C8E" />
          <h3>No past application history</h3>
          <p>You do not have any completed, approved, or closed scholarship applications yet.</p>
        </div>
      )}

      {/* Split View: List on Left, Details Panel on Right */}
      {!loading && !error && history.length > 0 && (
        <div className="history-split-container">
          {/* Left List Column */}
          <div className="history-list-col">
            {filteredHistory.length === 0 ? (
              <div className="p-16 text-muted">No applications match the selected filter.</div>
            ) : (
              filteredHistory.map((item) => {
                const formattedDate = item.appliedAt
                  ? new Date(item.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                  : 'N/A';
                const isSelected = selectedApp?.id === item.id;

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedApp(item)}
                    className={`history-item-card ${isSelected ? 'selected' : ''}`}
                  >
                    <div className="history-item-top">
                      <h3 className="history-item-title">{item.scholarshipTitle}</h3>
                      {getStatusBadge(item.status)}
                    </div>
                    <span className="history-item-provider">Provider: {item.organizationName || 'Verified Board'}</span>
                    <span className="history-item-date">Applied on {formattedDate}</span>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Detail Panel Column */}
          {selectedApp && (
            <div className="history-detail-panel animate-fade-in">
              <div className="panel-header-row">
                <div>
                  <h2 className="panel-sch-name">{selectedApp.scholarshipTitle}</h2>
                  <span className="panel-app-id">Application Number: {selectedApp.applicationNumber}</span>
                </div>
                {getStatusBadge(selectedApp.status)}
              </div>

              {/* Application Key Metrics */}
              <div className="panel-metrics-grid">
                <div className="panel-metric-box">
                  <span className="metric-lbl">Award Amount</span>
                  <strong className="metric-val">
                    {selectedApp.awardAmount ? `₹${Number(selectedApp.awardAmount).toLocaleString('en-IN')}` : 'Grant'}
                  </strong>
                </div>
                <div className="panel-metric-box">
                  <span className="metric-lbl">Applied Date</span>
                  <strong className="metric-val">
                    {selectedApp.appliedAt ? new Date(selectedApp.appliedAt).toLocaleDateString('en-IN') : 'N/A'}
                  </strong>
                </div>
                <div className="panel-metric-box">
                  <span className="metric-lbl">Last Decision Date</span>
                  <strong className="metric-val">
                    {selectedApp.updatedAt ? new Date(selectedApp.updatedAt).toLocaleDateString('en-IN') : 'N/A'}
                  </strong>
                </div>
              </div>

              {/* Decision / Rejection / Reviewer Remarks */}
              <div className="panel-section mt-16">
                <h4 className="panel-sub-title">Reviewer Remarks & Decision Notes</h4>
                <div className="remarks-box">
                  <p>{selectedApp.remarks || selectedApp.rejectionReason || 'No formal evaluation notes attached.'}</p>
                </div>
              </div>

              <div className="panel-footer-actions mt-24">
                <button
                  onClick={() => navigate(`/dashboard/applications/${selectedApp.id}`)}
                  className="btn-full-app-details"
                >
                  View Full Application Details
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ApplicationHistory;
