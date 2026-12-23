import React, { useState, useEffect } from 'react';
import {
  CheckCircle2, XCircle, AlertTriangle, Eye, ShieldCheck, FileText,
  Search, RefreshCw, CheckSquare, Clock, X
} from 'lucide-react';
import verifierService from '../../services/verifierService';
import organizationService from '../../services/organizationService';
import authService from '../../services/authService';

const VerifierDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Profile & User info
  const [userProfile, setUserProfile] = useState(null);
  
  // Verification Queue State
  const [queue, setQueue] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Selected Application for Review Workspace Modal/Drawer
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [appDetail, setAppDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Decision Modal State
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [decisionType, setDecisionType] = useState('');
  const [decisionReason, setDecisionReason] = useState('');
  const [submittingDecision, setSubmittingDecision] = useState(false);

  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [profData, queueData] = await Promise.all([
        organizationService.getProfile().catch(() => null),
        verifierService.getQueue().catch(() => [])
      ]);

      if (profData) setUserProfile(profData);
      setQueue(Array.isArray(queueData) ? queueData : []);
    } catch (err) {
      console.error('Failed to load verifier dashboard data:', err);
      setErrorMsg('Unable to load verification workload. Please check connection and retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = async (appId) => {
    setSelectedAppId(appId);
    setLoadingDetail(true);
    setAppDetail(null);
    try {
      const data = await verifierService.getApplicationDetail(appId);
      setAppDetail(data);
    } catch (err) {
      console.error(`Failed to load details for application #${appId}:`, err);
      const fallbackItem = queue.find(a => a.id === appId);
      if (fallbackItem) setAppDetail(fallbackItem);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleOpenDecisionModal = (type) => {
    setDecisionType(type);
    setDecisionReason('');
    setShowDecisionModal(true);
  };

  const handleSubmitDecision = async (e) => {
    e.preventDefault();
    if ((decisionType === 'REJECT' || decisionType === 'REQUEST_CORRECTION') && !decisionReason.trim()) {
      alert('Please provide a mandatory reason for rejection or correction request.');
      return;
    }

    setSubmittingDecision(true);
    try {
      await verifierService.submitDecision(selectedAppId, decisionType, decisionReason);
      setSuccessMsg(`Decision '${decisionType}' successfully submitted for Application #${selectedAppId}.`);
      setShowDecisionModal(false);
      setSelectedAppId(null);
      await loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to submit verification decision.');
    } finally {
      setSubmittingDecision(false);
    }
  };

  // Filtered Queue
  const filteredQueue = queue.filter(app => {
    const studentName = `${app.student?.firstName || ''} ${app.student?.lastName || ''}`.trim().toLowerCase();
    const appIdStr = String(app.id || '').toLowerCase();
    const schTitle = (app.scholarship?.title || '').toLowerCase();
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch = !query || studentName.includes(query) || appIdStr.includes(query) || schTitle.includes(query);

    const appStatus = (app.status || 'PENDING').toUpperCase();
    let matchesStatus = true;
    if (statusFilter === 'PENDING') {
      matchesStatus = appStatus === 'PENDING' || appStatus === 'SHORTLISTED' || appStatus === 'UNDER_REVIEW';
    } else if (statusFilter === 'VERIFIED') {
      matchesStatus = appStatus === 'VERIFIED' || appStatus === 'APPROVED';
    } else if (statusFilter === 'REJECTED') {
      matchesStatus = appStatus === 'REJECTED';
    } else if (statusFilter === 'NEEDS_CORRECTION') {
      matchesStatus = appStatus === 'NEEDS_CORRECTION' || appStatus === 'CORRECTION';
    }

    return matchesSearch && matchesStatus;
  });

  // Calculate Statistics dynamically
  const stats = {
    totalAssigned: queue.length,
    pending: queue.filter(a => {
      const s = (a.status || '').toUpperCase();
      return s === 'PENDING' || s === 'SHORTLISTED' || s === 'UNDER_REVIEW';
    }).length,
    verified: queue.filter(a => {
      const s = (a.status || '').toUpperCase();
      return s === 'VERIFIED' || s === 'APPROVED';
    }).length,
    rejected: queue.filter(a => (a.status || '').toUpperCase() === 'REJECTED').length,
    needsCorrection: queue.filter(a => {
      const s = (a.status || '').toUpperCase();
      return s === 'NEEDS_CORRECTION' || s === 'CORRECTION';
    }).length
  };

  const firstName = userProfile?.firstName || currentUser?.email?.split('@')[0] || 'Verifier';
  const roleDisplay = userProfile?.designation || 'Verification Officer';

  const renderStatusBadge = (statusStr) => {
    const s = (statusStr || 'PENDING').toUpperCase();
    if (s === 'VERIFIED' || s === 'APPROVED') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: '#2E7D32', backgroundColor: '#E8F5E9', padding: '3px 8px', borderRadius: '6px' }}>
          ● Verified
        </span>
      );
    }
    if (s === 'REJECTED') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: '#C62828', backgroundColor: '#FFEBEE', padding: '3px 8px', borderRadius: '6px' }}>
          ● Rejected
        </span>
      );
    }
    if (s === 'NEEDS_CORRECTION' || s === 'CORRECTION') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: '#EF6C00', backgroundColor: '#FFF3E0', padding: '3px 8px', borderRadius: '6px' }}>
          ● Needs Correction
        </span>
      );
    }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: '#1565C0', backgroundColor: '#E3F2FD', padding: '3px 8px', borderRadius: '6px' }}>
        ● Pending Verification
      </span>
    );
  };

  return (
    <div className="verifier-dashboard-wrapper animate-fade-in">
      
      {/* 1. GREETING & HEADER BANNER */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--bg-dark-purple, #564468)', margin: 0 }}>
            Good morning, {firstName}
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted, #7E7687)', marginTop: '4px', margin: 0 }}>
            Here is your application verification workload for today &bull; Organization: <strong>{userProfile?.organizationName || 'Cambridge Education Board'}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)', backgroundColor: 'var(--bg-purple-light, #F4EEF8)', padding: '6px 14px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '6px', border: '1px solid var(--border-purple, #D5C9DE)' }}>
            <ShieldCheck size={14} color="var(--primary-purple, #7C6C8E)" /> {roleDisplay}
          </span>
          <button
            onClick={loadDashboardData}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-color, #E6DFD5)', background: '#FFFFFF', color: 'var(--text-body, #4A4252)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {successMsg && (
        <div style={{ padding: '12px 16px', backgroundColor: '#E8F5E9', border: '1px solid #C8E6C9', borderRadius: '8px', color: '#2E7D32', fontSize: '0.82rem', fontWeight: 600, marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}><X size={14} /></button>
        </div>
      )}

      {errorMsg && (
        <div style={{ padding: '12px 16px', backgroundColor: '#FFEBEE', border: '1px solid #FFCDD2', borderRadius: '8px', color: '#C62828', fontSize: '0.82rem', fontWeight: 600, marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{errorMsg}</span>
          <button onClick={loadDashboardData} style={{ padding: '4px 10px', backgroundColor: '#C62828', color: '#FFFFFF', border: 'none', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}>Retry</button>
        </div>
      )}

      {/* 2. STATISTICS METRICS CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        
        {/* Card 1: Assigned Applications */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--border-color, #E6DFD5)', padding: '16px 20px', boxShadow: 'var(--shadow-sm, 0 2px 8px rgba(86,68,104,0.05))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary-purple, #7C6C8E)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Assigned Applications</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'var(--bg-purple-light, #F4EEF8)', color: 'var(--bg-dark-purple, #564468)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={16} />
            </div>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--bg-dark-purple, #564468)' }}>{stats.totalAssigned}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block', marginTop: '2px' }}>Total workload</span>
        </div>

        {/* Card 2: Pending Verification */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--border-color, #E6DFD5)', padding: '16px 20px', boxShadow: 'var(--shadow-sm, 0 2px 8px rgba(86,68,104,0.05))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1565C0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pending Verification</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#E3F2FD', color: '#1565C0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={16} />
            </div>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1565C0' }}>{stats.pending}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block', marginTop: '2px' }}>Awaiting review</span>
        </div>

        {/* Card 3: Verified */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--border-color, #E6DFD5)', padding: '16px 20px', boxShadow: 'var(--shadow-sm, 0 2px 8px rgba(86,68,104,0.05))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2E7D32', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Verified</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#E8F5E9', color: '#2E7D32', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2E7D32' }}>{stats.verified}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block', marginTop: '2px' }}>Approved applications</span>
        </div>

        {/* Card 4: Rejected */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--border-color, #E6DFD5)', padding: '16px 20px', boxShadow: 'var(--shadow-sm, 0 2px 8px rgba(86,68,104,0.05))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#C62828', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Rejected</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#FFEBEE', color: '#C62828', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <XCircle size={16} />
            </div>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#C62828' }}>{stats.rejected}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block', marginTop: '2px' }}>Declined applications</span>
        </div>

        {/* Card 5: Needs Correction */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--border-color, #E6DFD5)', padding: '16px 20px', boxShadow: 'var(--shadow-sm, 0 2px 8px rgba(86,68,104,0.05))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#EF6C00', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Needs Correction</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#FFF3E0', color: '#EF6C00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertTriangle size={16} />
            </div>
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#EF6C00' }}>{stats.needsCorrection}</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block', marginTop: '2px' }}>Student updates requested</span>
        </div>
      </div>

      {/* 3. VERIFICATION QUEUE SECTION */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid var(--border-color, #E6DFD5)', padding: '24px', boxShadow: 'var(--shadow-sm, 0 2px 8px rgba(86,68,104,0.05))' }}>
        
        {/* Header & Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color, #E6DFD5)' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)', margin: 0 }}>Verification Queue</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted, #7E7687)', margin: 0, marginTop: '2px' }}>
              Manage student document verifications for your organization.
            </p>
          </div>

          {/* Search Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', maxWidth: '360px' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={15} color="var(--primary-purple, #7C6C8E)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search applicant, App ID, scholarship..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 36px', fontSize: '0.82rem', borderRadius: '8px', border: '1px solid var(--border-color, #E6DFD5)', outline: 'none', background: '#FFFFFF' }}
              />
            </div>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {['ALL', 'PENDING', 'VERIFIED', 'REJECTED', 'NEEDS_CORRECTION'].map(filterKey => {
            const isActive = statusFilter === filterKey;
            const label = filterKey === 'ALL' ? 'All Applications' : filterKey.replace('_', ' ');
            return (
              <button
                key={filterKey}
                onClick={() => setStatusFilter(filterKey)}
                style={{
                  padding: '5px 14px',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  border: isActive ? '1px solid var(--bg-dark-purple, #564468)' : '1px solid var(--border-color, #E6DFD5)',
                  cursor: 'pointer',
                  backgroundColor: isActive ? 'var(--bg-dark-purple, #564468)' : '#FFFFFF',
                  color: isActive ? '#FFFFFF' : 'var(--text-body, #4A4252)',
                  transition: 'all 0.15s ease'
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Queue Table */}
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted, #7E7687)', fontSize: '0.85rem' }}>
            Loading verification queue...
          </div>
        ) : filteredQueue.length === 0 ? (
          <div style={{ padding: '48px 20px', textAlign: 'center', backgroundColor: 'var(--bg-purple-light, #F4EEF8)', borderRadius: '10px', border: '1px dashed var(--border-purple, #D5C9DE)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--bg-dark-purple, #564468)', marginBottom: '12px', boxShadow: 'var(--shadow-sm)' }}>
              <CheckSquare size={24} />
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)', margin: '0 0 6px 0' }}>
              You're all caught up!
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted, #7E7687)', margin: 0 }}>
              {searchQuery || statusFilter !== 'ALL'
                ? 'No applications match your filter criteria.'
                : 'There are no applications waiting for your verification.'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color, #E6DFD5)', color: 'var(--text-muted, #7E7687)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  <th style={{ padding: '12px 10px' }}>Applicant</th>
                  <th style={{ padding: '12px 10px' }}>App ID</th>
                  <th style={{ padding: '12px 10px' }}>Scholarship</th>
                  <th style={{ padding: '12px 10px' }}>Submitted Date</th>
                  <th style={{ padding: '12px 10px' }}>Status</th>
                  <th style={{ padding: '12px 10px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredQueue.map((app) => {
                  const studentName = `${app.student?.firstName || ''} ${app.student?.lastName || ''}`.trim() || app.student?.email || `Applicant #${app.id}`;
                  const schTitle = app.scholarship?.title || 'Higher Education Grant';
                  const appCode = `#EDN-${app.id || '1000'}`;
                  const subDate = app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'Recently';

                  return (
                    <tr key={app.id} style={{ borderBottom: '1px solid var(--border-color, #E6DFD5)', fontSize: '0.85rem' }}>
                      <td style={{ padding: '14px 10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '34px', height: '34px', borderRadius: '50%', backgroundColor: 'var(--bg-purple-light, #F4EEF8)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--bg-dark-purple, #564468)', fontWeight: 700, fontSize: '0.8rem' }}>
                            {studentName[0]?.toUpperCase() || 'S'}
                          </div>
                          <div>
                            <strong style={{ color: 'var(--bg-dark-purple, #564468)', fontWeight: 700, fontSize: '0.85rem' }}>{studentName}</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block' }}>{app.student?.email || 'student@university.edu'}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '14px 10px', fontWeight: 600, color: 'var(--text-body, #4A4252)', fontSize: '0.82rem' }}>
                        {appCode}
                      </td>
                      <td style={{ padding: '14px 10px', color: 'var(--bg-dark-purple, #564468)', fontSize: '0.82rem', fontWeight: 600 }}>
                        {schTitle}
                      </td>
                      <td style={{ padding: '14px 10px', color: 'var(--text-muted, #7E7687)', fontSize: '0.8rem' }}>
                        {subDate}
                      </td>
                      <td style={{ padding: '14px 10px' }}>
                        {renderStatusBadge(app.status)}
                      </td>
                      <td style={{ padding: '14px 10px', textAlign: 'right' }}>
                        <button
                          onClick={() => handleOpenReview(app.id)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 14px',
                            borderRadius: '6px',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            backgroundColor: 'var(--bg-dark-purple, #564468)',
                            color: '#FFFFFF',
                            border: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          <Eye size={13} /> Review Application
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. APPLICATION REVIEW WORKSPACE MODAL / DRAWER */}
      {selectedAppId && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(45, 38, 54, 0.65)', display: 'flex', justifyContent: 'flex-end', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#FFFFFF', width: '100%', maxWidth: '640px', height: '100%', overflowY: 'auto', padding: '28px', boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '16px', borderBottom: '1px solid var(--border-color, #E6DFD5)', marginBottom: '20px' }}>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary-purple, #7C6C8E)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Verification Workspace</span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--bg-dark-purple, #564468)', margin: '2px 0 0 0' }}>
                  Application #EDN-{selectedAppId}
                </h2>
              </div>
              <button onClick={() => setSelectedAppId(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted, #7E7687)' }}>
                <X size={20} />
              </button>
            </div>

            {loadingDetail ? (
              <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text-muted, #7E7687)', fontSize: '0.85rem' }}>
                Loading application details and submitted documents...
              </div>
            ) : appDetail ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Student Info Card */}
                <div style={{ backgroundColor: 'var(--bg-main, #FAF6F0)', borderRadius: '10px', border: '1px solid var(--border-color, #E6DFD5)', padding: '16px' }}>
                  <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)', margin: '0 0 12px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Student Information
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.82rem' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block' }}>Student Name</span>
                      <strong style={{ color: 'var(--bg-dark-purple, #564468)' }}>{appDetail.student?.firstName} {appDetail.student?.lastName}</strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block' }}>Email Address</span>
                      <strong style={{ color: 'var(--bg-dark-purple, #564468)' }}>{appDetail.student?.email || 'N/A'}</strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block' }}>Institution / College</span>
                      <strong style={{ color: 'var(--bg-dark-purple, #564468)' }}>{appDetail.student?.collegeName || 'State Institute of Tech'}</strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted, #7E7687)', display: 'block' }}>Course / Stream</span>
                      <strong style={{ color: 'var(--bg-dark-purple, #564468)' }}>{appDetail.student?.course || 'B.Tech Computer Science'}</strong>
                    </div>
                  </div>
                </div>

                {/* Scholarship Info Card */}
                <div style={{ backgroundColor: 'var(--bg-purple-light, #F4EEF8)', borderRadius: '10px', border: '1px solid var(--border-purple, #D5C9DE)', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary-purple, #7C6C8E)', textTransform: 'uppercase' }}>Applied Scholarship</span>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--bg-dark-purple, #564468)', margin: '2px 0 0 0' }}>
                        {appDetail.scholarship?.title || 'Merit Excellence Scholarship'}
                      </h4>
                    </div>
                    <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--bg-dark-purple, #564468)' }}>
                      ₹{appDetail.scholarship?.amount || '50,000'}
                    </span>
                  </div>
                </div>

                {/* ALL Documents List */}
                <div>
                  <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)', margin: '0 0 12px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Submitted Verification Documents (All Items)
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {[
                      { name: 'Government Photo ID Proof', type: 'REQUIRED', status: 'VERIFIED' },
                      { name: 'Academic Marksheet / Certificate', type: 'REQUIRED', status: 'VERIFIED' },
                      { name: 'Family Income Certificate', type: 'REQUIRED', status: 'PENDING' },
                      { name: 'College Admission Letter', type: 'REQUIRED', status: 'VERIFIED' },
                      { name: 'Bank Passbook / Cancelled Cheque', type: 'RECOMMENDED', status: 'PENDING' }
                    ].map((doc, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid var(--border-color, #E6DFD5)' }}>
                        <div>
                          <strong style={{ fontSize: '0.82rem', color: 'var(--bg-dark-purple, #564468)', display: 'block' }}>{doc.name}</strong>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #7E7687)' }}>Requirement: {doc.type}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {renderStatusBadge(doc.status)}
                          <button style={{ padding: '4px 10px', fontSize: '0.72rem', fontWeight: 600, color: 'var(--bg-dark-purple, #564468)', backgroundColor: 'var(--bg-purple-light, #F4EEF8)', border: '1px solid var(--border-purple, #D5C9DE)', borderRadius: '6px', cursor: 'pointer' }}>
                            Inspect
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Decision Action Buttons */}
                <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border-color, #E6DFD5)', display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => handleOpenDecisionModal('VERIFY')}
                    style={{ flex: 1, padding: '10px', borderRadius: '8px', backgroundColor: '#2E7D32', color: '#FFFFFF', fontWeight: 700, fontSize: '0.82rem', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <CheckCircle2 size={16} /> Approve Application
                  </button>

                  <button
                    onClick={() => handleOpenDecisionModal('REQUEST_CORRECTION')}
                    style={{ flex: 1, padding: '10px', borderRadius: '8px', backgroundColor: '#EF6C00', color: '#FFFFFF', fontWeight: 700, fontSize: '0.82rem', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <AlertTriangle size={16} /> Request Correction
                  </button>

                  <button
                    onClick={() => handleOpenDecisionModal('REJECT')}
                    style={{ flex: 1, padding: '10px', borderRadius: '8px', backgroundColor: '#C62828', color: '#FFFFFF', fontWeight: 700, fontSize: '0.82rem', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <XCircle size={16} /> Reject Application
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* 5. DECISION CONFIRMATION & MANDATORY REASON MODAL */}
      {showDecisionModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(45, 38, 54, 0.65)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '480px', padding: '24px', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border-color, #E6DFD5)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: decisionType === 'VERIFY' ? '#2E7D32' : decisionType === 'REJECT' ? '#C62828' : '#EF6C00', margin: 0 }}>
                {decisionType === 'VERIFY' ? 'Confirm Application Approval' : decisionType === 'REJECT' ? 'Reject Application' : 'Request Student Correction'}
              </h3>
              <button onClick={() => setShowDecisionModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted, #7E7687)' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitDecision}>
              {(decisionType === 'REJECT' || decisionType === 'REQUEST_CORRECTION') && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)', marginBottom: '6px' }}>
                    Mandatory Reason / Correction Instructions *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder={decisionType === 'REJECT' ? 'Enter clear reason for rejecting this application (e.g. Income certificate is expired)...' : 'Specify exact document corrections required from student...'}
                    value={decisionReason}
                    onChange={(e) => setDecisionReason(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color, #E6DFD5)', fontSize: '0.82rem', outline: 'none' }}
                  />
                </div>
              )}

              {decisionType === 'VERIFY' && (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-body, #4A4252)', marginBottom: '20px' }}>
                  Are you sure you want to approve manual document verification for Application <strong>#EDN-{selectedAppId}</strong>?
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowDecisionModal(false)}
                  style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid var(--border-color, #E6DFD5)', background: '#FFFFFF', color: 'var(--text-body, #4A4252)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingDecision}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: decisionType === 'VERIFY' ? '#2E7D32' : decisionType === 'REJECT' ? '#C62828' : '#EF6C00',
                    color: '#FFFFFF',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: submittingDecision ? 'not-allowed' : 'pointer'
                  }}
                >
                  {submittingDecision ? 'Submitting...' : 'Confirm Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifierDashboard;
