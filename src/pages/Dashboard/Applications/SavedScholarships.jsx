import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Clock, Sparkles, Trash2, Send, ArrowRight, Wallet, GraduationCap, Award, RefreshCw, AlertCircle, Lock } from 'lucide-react';
import studentService from '../../../services/studentService';
import './Applications.css';

const SavedScholarships = () => {
  const navigate = useNavigate();
  const [savedItems, setSavedItems] = useState([]);
  const [eligibilityMap, setEligibilityMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState({});

  const loadSavedScholarships = async () => {
    setLoading(true);
    setError(null);
    try {
      const [list, eligList] = await Promise.all([
        studentService.getSavedScholarships(),
        studentService.getEligibleScholarships().catch(() => [])
      ]);
      setSavedItems(list || []);

      const eMap = {};
      (eligList || []).forEach(item => {
        if (item.scholarshipId) eMap[item.scholarshipId] = item;
      });
      setEligibilityMap(eMap);
    } catch (err) {
      console.error('Failed to fetch saved scholarships:', err);
      setError(err.message || 'Failed to fetch saved scholarships.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSavedScholarships();
  }, []);

  const handleRemove = async (id) => {
    setSavedItems(prev => prev.filter(item => item.id !== id));
    try {
      await studentService.unsaveScholarship(id);
    } catch (err) {
      loadSavedScholarships();
    }
  };

  const handleApplyNow = async (schId) => {
    setActionLoading(prev => ({ ...prev, [schId]: true }));
    try {
      await studentService.applyForScholarship(schId);
      alert('Application submitted successfully!');
      navigate('/dashboard/applications/active');
    } catch (err) {
      alert(err.message || 'Failed to submit application.');
    } finally {
      setActionLoading(prev => ({ ...prev, [schId]: false }));
    }
  };

  return (
    <div className="applications-subpage animate-fade-in">
      <div className="breadcrumb-trail">
        <span>Applications</span>
        <span>›</span>
        <strong>Saved Scholarships</strong>
      </div>

      <div className="subpage-header-flex">
        <div>
          <h1 className="subpage-title">Saved Scholarships</h1>
          <p className="subpage-subtitle">Your bookmarked scholarships for quick access and reference</p>
        </div>
        <button onClick={() => navigate('/dashboard/scholarships')} className="btn-explore-cta">
          <Sparkles size={16} /> Explore More Scholarships
        </button>
      </div>

      {/* Stat Pills Header */}
      <div className="saved-stats-pills-row">
        <div className="saved-stat-pill active">
          <Bookmark size={16} />
          <div>
            <strong>{savedItems.length}</strong>
            <span>Saved scholarships</span>
          </div>
        </div>
      </div>

      {loading && (
        <div className="sch-loading-state mt-24">
          <div className="spinner"></div>
          <p>Loading saved scholarships...</p>
        </div>
      )}

      {error && !loading && (
        <div className="sch-error-card mt-24">
          <AlertCircle size={28} color="#D32F2F" />
          <div>
            <h3>Unable to load saved scholarships</h3>
            <p>{error}</p>
          </div>
          <button onClick={loadSavedScholarships} className="btn-retry-sch">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {!loading && !error && savedItems.length === 0 && (
        <div className="sch-empty-card mt-24">
          <Bookmark size={48} color="#7C6C8E" />
          <h3>No saved scholarships yet</h3>
          <p>You haven't bookmarked any scholarships. Browse available funding schemes and click 'Save' to save them here.</p>
          <button onClick={() => navigate('/dashboard/scholarships')} className="btn-clear-filters-cta">
            <Sparkles size={16} /> Find Scholarships
          </button>
        </div>
      )}

      {/* Grid of Saved Cards */}
      {!loading && !error && savedItems.length > 0 && (
        <div className="saved-cards-grid">
          {savedItems.map((item) => {
            const elig = eligibilityMap[item.id] || {};
            const isEligible = elig.isEligible === true;
            const lockReason = elig.lockReason;
            const amountText = item.awardAmount ? `₹${Number(item.awardAmount).toLocaleString('en-IN')}` : 'Financial Grant';
            const orgName = item.organizationName || 'Verified Provider';
            const isApplying = actionLoading[item.id];

            return (
              <div key={item.id} className="saved-sch-card">
                <div className="saved-card-header">
                  <span className={`match-tag-pill ${isEligible ? 'eligible' : 'locked'}`}>
                    {isEligible ? 'Eligible' : 'Locked'}
                  </span>
                  <button onClick={() => handleRemove(item.id)} className="icon-btn-bookmark" aria-label="Remove from Saved">
                    <Bookmark size={18} fill="#7C6C8E" color="#7C6C8E" />
                  </button>
                </div>

                <h3 className="saved-card-title">{item.title}</h3>
                <span className="saved-card-provider">Provided by: {orgName}</span>
                <span className="saved-card-meta">{item.minimumQualification || 'Any Qualification'} • {item.eligibleCourse || 'All Courses'}</span>

                <div className="saved-card-amount">
                  <strong>{amountText}</strong>
                  <span>{item.scholarshipType || 'Merit Grant'}</span>
                </div>

                <div className="saved-card-deadline">
                  Deadline: {item.endDate || 'Open'}
                </div>

                {!isEligible && lockReason && (
                  <div className="sch-lock-reason-banner mt-8">
                    <Lock size={12} /> {lockReason}
                  </div>
                )}

                <div className="saved-card-actions mt-12">
                  <button onClick={() => navigate(`/dashboard/scholarships/${item.id}`)} className="btn-saved-details">
                    View Details
                  </button>
                  {isEligible ? (
                    <button
                      onClick={() => handleApplyNow(item.id)}
                      disabled={isApplying}
                      className="btn-saved-apply"
                    >
                      {isApplying ? 'Applying...' : 'Apply Now'}
                    </button>
                  ) : (
                    <button disabled className="btn-saved-apply locked">
                      <Lock size={13} /> Locked
                    </button>
                  )}
                  <button onClick={() => handleRemove(item.id)} className="btn-saved-remove">
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SavedScholarships;
