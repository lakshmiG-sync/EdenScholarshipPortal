import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, Bookmark, Clock, Award, ArrowRight, Bot, Calendar, Sparkles, CheckCircle2, AlertCircle, ShieldCheck, Lock, ChevronRight
} from 'lucide-react';
import studentService from '../../services/studentService';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    studentService.getDashboardData()
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load student dashboard data:', err);
        setError(err.message || 'Unable to load dashboard data.');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-24 text-center">Loading student dashboard...</div>;
  }

  if (error || !data) {
    return (
      <div className="p-24 text-center text-red-600 font-medium">
        <p>{error || 'Unable to load dashboard data.'}</p>
        <button onClick={() => window.location.reload()} className="btn-secondary mt-12 cursor-pointer">
          Retry
        </button>
      </div>
    );
  }

  const summary = data.applicationSummary || {
    total: data.totalApplications || 0,
    shortlisted: data.shortlistedCount || 0,
    inReview: data.inReviewCount || 0,
    awarded: data.awardedCount || 0
  };

  const progressList = data.applicationProgress || [];
  const recommendedScholarships = data.recommendedScholarships || [];
  const recentActivities = data.recentActivity || [];
  const aiRecommendations = data.aiRecommendations || [];
  const vStatus = data.verificationStatus || {};

  return (
    <div className="student-dashboard-page animate-fade-in">
      {/* 0. WEBSITE ACCESS & ELIGIBILITY BANNER */}
      <div className="info-block-card mb-20 p-20" style={{ borderLeft: '4px solid #7C6C8E', backgroundColor: '#F9F8FA' }}>
        <div className="flex-between flex-wrap gap-12">
          <div className="flex-items-center gap-12">
            <ShieldCheck size={24} color="#2E7D32" />
            <div>
              <h3 className="section-title text-lg font-bold" style={{ margin: 0 }}>
                Website Access: Available
              </h3>
              <p className="text-sm text-muted mt-2">
                Your personal details and Aadhaar have been verified. Complete your live selfie and document uploads to unlock scholarship applications.
              </p>
            </div>
          </div>
          <div>
            <span className={`status-pill ${vStatus.identityReadiness ? 'completed' : 'pending'} flex-items-center gap-6`}>
              {vStatus.identityReadiness ? (
                <><CheckCircle2 size={14} /> Identity Ready</>
              ) : (
                <><Lock size={14} /> Applications Locked</>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* 1. TOP APPLICATION SUMMARY STAT CARDS */}
      <div className="dashboard-stats-grid">
        <div className="dash-stat-card">
          <div className="stat-card-icon-box purple">
            <FileText size={22} />
          </div>
          <div className="stat-card-info">
            <span className="stat-number">{summary.total}</span>
            <span className="stat-label">Total Applications</span>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="stat-card-icon-box lavender">
            <Bookmark size={22} />
          </div>
          <div className="stat-card-info">
            <span className="stat-number">{summary.shortlisted}</span>
            <span className="stat-label">Shortlisted</span>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="stat-card-icon-box yellow">
            <Clock size={22} />
          </div>
          <div className="stat-card-info">
            <span className="stat-number">{summary.inReview}</span>
            <span className="stat-label">In Review</span>
          </div>
        </div>

        <div className="dash-stat-card">
          <div className="stat-card-icon-box green">
            <Award size={22} />
          </div>
          <div className="stat-card-info">
            <span className="stat-number">{summary.awarded}</span>
            <span className="stat-label">Awarded</span>
          </div>
        </div>
      </div>

      {/* 2. MIDDLE SECTION: PROGRESS DISTRIBUTION & NEAR DEADLINES */}
      <div className="dashboard-middle-grid">
        {/* Application Progress Breakdown Panel */}
        <div className="dashboard-panel-card">
          <div className="panel-card-header">
            <h3 className="panel-title">Application Status Distribution</h3>
          </div>

          {summary.total === 0 ? (
            <div className="p-24 text-center text-muted">
              <div className="mb-8 font-semibold text-gray-700">No scholarship applications yet</div>
              <p className="text-xs text-gray-500 mb-16">
                Complete your live selfie, required documents, and identity verification to apply for matching scholarships.
              </p>
              <button onClick={() => navigate('/dashboard/profile')} className="btn-create-sch text-xs inline-flex items-center gap-6">
                Go to Profile Verification <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <div className="p-16">
              <div className="space-y-12">
                {progressList.map((item, idx) => {
                  const percentage = summary.total > 0 ? Math.round((item.count / summary.total) * 100) : 0;
                  return (
                    <div key={idx} className="mb-12">
                      <div className="flex-between text-xs font-semibold mb-4">
                        <span>{item.status}</span>
                        <span>{item.count} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-purple-700 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Recommended Scholarships / Deadlines Panel */}
        <div className="dashboard-panel-card">
          <div className="panel-card-header">
            <h3 className="panel-title">Recommended Scholarships</h3>
          </div>

          <div className="deadlines-list">
            {recommendedScholarships.length === 0 ? (
              <div className="p-16 text-center text-xs text-muted">
                No recommended scholarships found in database.
              </div>
            ) : (
              recommendedScholarships.map((sch) => (
                <div key={sch.id} className="deadline-item-row">
                  <div className="deadline-dot"></div>
                  <div className="deadline-info">
                    <strong>{sch.title || sch.scholarshipName}</strong>
                    <span>Deadline: {sch.deadline || sch.applicationDeadline || '31 Aug 2026'}</span>
                  </div>
                  <button
                    onClick={() => navigate(`/dashboard/scholarships`)}
                    className="btn-secondary text-xs px-12 py-4"
                  >
                    View
                  </button>
                </div>
              ))
            )}
          </div>

          <button onClick={() => navigate('/dashboard/scholarships')} className="btn-panel-action mt-12">
            Explore All Scholarships
          </button>
        </div>
      </div>

      {/* 3. BOTTOM SECTION: RECENT ACTIVITY & AI RECOMMENDATIONS */}
      <div className="dashboard-middle-grid">
        {/* Real Dynamic Recent Activity Card */}
        <div className="dashboard-panel-card">
          <div className="panel-card-header">
            <h3 className="panel-title">Recent Activity</h3>
          </div>

          <div className="activity-timeline-list">
            {recentActivities.length === 0 ? (
              <div className="p-16 text-center text-xs text-muted">
                No recent activity recorded yet.
              </div>
            ) : (
              recentActivities.map((act, idx) => (
                <div key={idx} className="activity-item-row">
                  <div className="activity-icon-bullet"></div>
                  <div className="activity-text-info">
                    <strong>{act.title}</strong>
                    <p className="text-xs text-gray-600">{act.description}</p>
                    <span className="text-xs text-muted">
                      {act.timestamp ? new Date(act.timestamp).toLocaleString() : 'Recent'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Eligibility Recommendations Card */}
        <div className="dashboard-panel-card">
          <div className="panel-card-header">
            <h3 className="panel-title">Recommended by AI Eligibility Engine</h3>
          </div>

          <div className="recommended-list">
            {aiRecommendations.length === 0 ? (
              <div className="p-16 text-center text-xs text-muted">
                No AI eligibility recommendations available.
              </div>
            ) : (
              aiRecommendations.map((rec, idx) => (
                <div key={idx} className="recommended-item-row">
                  <div className="recommended-icon-box">
                    <Sparkles size={18} color="#7C6C8E" />
                  </div>
                  <div className="recommended-info">
                    <strong>{rec.scholarshipTitle}</strong>
                    <span className="text-xs text-muted">Provider: {rec.provider}</span>
                    {rec.isLocked && (
                      <p className="text-xs text-amber-700 mt-2 font-medium">
                        <Lock size={12} className="inline mr-2" /> {rec.lockReason}
                      </p>
                    )}
                  </div>
                  <span className="match-score-pill">{rec.matchScorePercentage}% Match</span>
                </div>
              ))
            )}
          </div>

          <button onClick={() => navigate('/dashboard/scholarships')} className="btn-panel-action mt-12">
            View All Matched Scholarships
          </button>
        </div>
      </div>

      {/* 4. AI FINDER FOOTER BANNER */}
      <div className="ai-finder-banner mt-24">
        <div className="ai-finder-left">
          <h2 className="ai-finder-title">Verified Identity & Automated Eligibility</h2>
          <p className="ai-finder-desc">
            Complete your profile, live selfie, and document verification to unlock one-click applications for top matching national & state scholarships.
          </p>
          <button onClick={() => navigate('/dashboard/profile')} className="btn-generate-ai">
            Check Identity Verification <ArrowRight size={16} />
          </button>
        </div>
        <div className="ai-finder-right">
          <div className="ai-robot-avatar">
            <Bot size={72} color="#564468" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
