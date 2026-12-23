import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Eye, Award } from 'lucide-react';
import organizationService from '../../../services/organizationService';
import './OwnerScholarships.css';

const OwnerScholarships = () => {
  const navigate = useNavigate();
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  useEffect(() => {
    let cancelled = false;
    organizationService.getOwnerScholarships()
      .then(res => { if (!cancelled) setScholarships(Array.isArray(res) ? res : []); })
      .catch(err => { if (!cancelled) setError(err.message || 'Failed to load scholarships.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const statusCounts = scholarships.reduce((acc, s) => {
    const st = (s.status || 'UNKNOWN').toUpperCase();
    acc[st] = (acc[st] || 0) + 1;
    acc.total = (acc.total || 0) + 1;
    return acc;
  }, {});

  const filterTabs = [
    { label: 'All', count: statusCounts.total || 0 },
    { label: 'ACTIVE', count: statusCounts.ACTIVE || 0 },
    { label: 'PENDING', count: statusCounts.PENDING || 0 },
    { label: 'CLOSED', count: statusCounts.CLOSED || 0 }
  ];

  const filteredScholarships = scholarships.filter(s =>
    activeTab === 'All' || (s.status || '').toUpperCase() === activeTab
  );

  const formatAmount = (amt) =>
    amt != null ? `₹ ${Number(amt).toLocaleString('en-IN')}` : '—';

  const formatStatus = (s) => (s || 'UNKNOWN').replace(/_/g, ' ');

  return (
    <div className="portal-scholarships-page animate-fade-in">
      <div className="comm-subpage-header">
        <div>
          <h1 className="comm-subpage-title">Scholarships Management</h1>
          <p className="comm-subpage-subtitle">Manage, track, and create scholarships offered by your organization.</p>
        </div>
        <button onClick={() => navigate('/owner/scholarships/create')} className="btn-create-sch">
          <Plus size={18} /> Create Scholarship
        </button>
      </div>

      {/* Filter Tabs Pills */}
      <div className="sch-filter-tabs-row">
        {filterTabs.map((tab) => (
          <button
            key={tab.label}
            onClick={() => setActiveTab(tab.label)}
            className={`sch-tab-pill ${activeTab === tab.label ? 'active' : ''}`}
          >
            {tab.label === 'All' ? 'All' : formatStatus(tab.label)} ({tab.count})
          </button>
        ))}
      </div>

      {error && <p className="comm-error-text">{error}</p>}
      {loading && <p className="comm-loading-text">Loading scholarships...</p>}

      {/* Scholarships List */}
      <div className="comm-scholarships-list">
        {filteredScholarships.map((sch) => (
          <div key={sch.id} className="comm-sch-card">
            <div className="comm-sch-icon">
              <Award size={28} color="#564468" />
            </div>

            <div className="comm-sch-info flex-1">
              <div className="sch-title-status-row">
                <h3 className="sch-name-text">{sch.title}</h3>
                <span className={`status-pill ${(sch.status || '').toLowerCase()}`}>• {formatStatus(sch.status)}</span>
              </div>
              <p className="sch-desc-text">{sch.description}</p>

              <div className="sch-stats-meta-row">
                <div>
                  <span>AWARDS</span>
                  <strong>{sch.numberOfAwards ?? '—'}</strong>
                </div>
                <div>
                  <span>AWARD AMOUNT</span>
                  <strong>{formatAmount(sch.awardAmount)}</strong>
                </div>
                <div>
                  <span>APPLICATION DEADLINE</span>
                  <strong>{sch.endDate || '—'}</strong>
                </div>
              </div>
            </div>

            <div className="comm-sch-actions-col">
              <button onClick={() => navigate(`/owner/scholarships/${sch.id}`)} className="btn-sch-view-details">
                View Details
              </button>
              <button onClick={() => navigate(`/owner/scholarships/${sch.id}`)} className="icon-action-btn" aria-label="Edit">
                <Edit2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {!loading && !error && filteredScholarships.length === 0 && (
          <p className="comm-loading-text">No scholarships found.</p>
        )}
      </div>
    </div>
  );
};

export default OwnerScholarships;
