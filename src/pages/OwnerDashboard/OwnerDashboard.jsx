import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, Users, Award, FileText, CheckCircle2, ShieldCheck, 
  Activity, AlertTriangle, ArrowRight, ShieldAlert, BadgeInfo 
} from 'lucide-react';
import organizationService from '../../services/organizationService';

const OwnerDashboard = () => {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Team status
  const [verifierStatus, setVerifierStatus] = useState('Not Added');
  const [tmStatus, setTmStatus] = useState('Not Added');

  useEffect(() => {
    fetchOwnerData();
  }, []);

  const fetchOwnerData = async () => {
    try {
      const [dashData, profileData, membersList] = await Promise.all([
        organizationService.getOwnerDashboard().catch(() => null),
        organizationService.getProfile().catch(() => null),
        organizationService.getMembers().catch(() => [])
      ]);

      if (Array.isArray(membersList)) {
        const vMember = membersList.find(m => m.role === 'VERIFIER' && m.status !== 'INACTIVE' && m.status !== 'SUSPENDED');
        const tmMember = membersList.find(m => m.role === 'TRANSACTION_MANAGER' && m.status !== 'INACTIVE' && m.status !== 'SUSPENDED');
        setVerifierStatus(vMember ? (vMember.status === 'ACTIVE' ? 'Active' : 'Pending Setup') : 'Not Added');
        setTmStatus(tmMember ? (tmMember.status === 'ACTIVE' ? 'Active' : 'Pending Setup') : 'Not Added');
      }

      if (dashData) setMetrics(dashData);
      if (profileData) setProfile(profileData);
    } catch (err) {
      console.error("Failed to load owner dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const isApproved = profile?.verificationStatus === 'APPROVED' || profile?.verificationStatus === 'VERIFIED' || profile?.verificationStatus === 'ACTIVE';

  return (
    <div className="p-24 animate-fade-in" style={{ padding: '24px' }}>
      {/* Welcome Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--bg-dark-purple)', margin: 0 }}>
            Welcome, {profile?.name || `${profile?.firstName || ''} ${profile?.lastName || ''}`.trim() || 'Organization Owner'}
          </h1>
          <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--primary-purple-dark)', marginTop: '4px', margin: 0 }}>
            {profile?.organizationName || ''}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => navigate('/owner/scholarships/create')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#564468',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.06)'
            }}
          >
            + Create New Scholarship
          </button>
          <span className="badge-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 600, color: '#6A1B9A', backgroundColor: '#F3E5F5', border: '1px solid #D1C4E9', padding: '8px 14px', borderRadius: '20px' }}>
            <ShieldCheck size={14} /> Role: Organization Owner
          </span>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading dashboard summary...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Main Layout Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
            
            {/* Left Column: Organization Overview & Stats */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Organization Overview Card */}
              <div className="org-card-box" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>Organization Overview</h2>
                  <button onClick={() => navigate('/owner/organization')} style={{ fontSize: '0.78rem', color: 'var(--primary-purple-dark)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', cursor: 'pointer' }}>
                    View Profile <ArrowRight size={14} />
                  </button>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Organization Name</span>
                    <strong style={{ fontSize: '0.95rem', color: 'var(--bg-dark-purple)' }}>{profile?.organizationName || '—'}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Registration Number</span>
                    <strong style={{ fontSize: '0.95rem', color: 'var(--bg-dark-purple)' }}>{profile?.registrationNumber || '—'}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Organization Type</span>
                    <strong style={{ fontSize: '0.95rem', color: 'var(--bg-dark-purple)' }}>{profile?.organizationType || '—'}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 700 }}>Approval Status</span>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      backgroundColor: (profile?.verificationStatus === 'APPROVED' || profile?.verificationStatus === 'VERIFIED' || profile?.verificationStatus === 'ACTIVE') ? '#E8F5E9' : '#FFF3E0',
                      color: (profile?.verificationStatus === 'APPROVED' || profile?.verificationStatus === 'VERIFIED' || profile?.verificationStatus === 'ACTIVE') ? '#2E7D32' : '#B45309',
                      padding: '2px 10px',
                      borderRadius: '12px',
                      marginTop: '4px'
                    }}>
                      {(profile?.verificationStatus || 'PENDING').toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4 Simple Metrics Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {/* 1. Scholarships */}
                <div className="org-card-box" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '20px', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#E8EAF6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Award size={18} color="#3F51B5" />
                    </div>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>Scholarships</h3>
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple)' }}>
                    {metrics?.scholarships?.total ?? 0}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered Programs</span>
                </div>

                {/* 2. Applications */}
                <div className="org-card-box" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '20px', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#E0F2F1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={18} color="#009688" />
                    </div>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>Applications</h3>
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple)' }}>
                    {metrics?.applications?.total ?? 0}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Received</span>
                </div>

                {/* 3. Pending Verification */}
                <div className="org-card-box" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '20px', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#FFF3E0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Activity size={18} color="#EF6C00" />
                    </div>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>Pending Verification</h3>
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple)' }}>
                    {metrics?.applications?.underReview ?? 0}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Awaiting Review</span>
                </div>

                {/* 4. Approved Applicants */}
                <div className="org-card-box" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '20px', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#E8F5E9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CheckCircle2 size={18} color="#2E7D32" />
                    </div>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>Approved Applicants</h3>
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple)' }}>
                    {metrics?.applications?.approved ?? 0}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Verified & Awarded</span>
                </div>
              </div>

            </div>

            {/* Right Column: Organization Team Overview */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              <div className="org-card-box" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>Organization Team</h2>
                  <button onClick={() => navigate('/owner/members')} style={{ fontSize: '0.78rem', color: 'var(--primary-purple-dark)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', cursor: 'pointer' }}>
                    Manage <ArrowRight size={14} />
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Owner */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', backgroundColor: '#FAF9FC', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--bg-dark-purple)' }}>Owner (You)</strong>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Primary Admin</span>
                    </div>
                    <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#2E7D32', backgroundColor: '#E8F5E9', padding: '2px 8px', borderRadius: '12px' }}>Active</span>
                  </div>

                  {/* Verifier */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', backgroundColor: '#FAF9FC', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--bg-dark-purple)' }}>Verifier</strong>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Document Reviewer</span>
                    </div>
                    <span style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      color: verifierStatus === 'Active' ? '#2E7D32' : verifierStatus === 'Pending Setup' ? '#EF6C00' : 'var(--text-muted)',
                      backgroundColor: verifierStatus === 'Active' ? '#E8F5E9' : verifierStatus === 'Pending Setup' ? '#FFF3E0' : '#ECEFF1',
                      padding: '2px 8px',
                      borderRadius: '12px'
                    }}>
                      {verifierStatus}
                    </span>
                  </div>

                  {/* Transaction Manager */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', backgroundColor: '#FAF9FC', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--bg-dark-purple)' }}>Disbursement Officer</strong>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Fund Disburser</span>
                    </div>
                    <span style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      color: tmStatus === 'Active' ? '#2E7D32' : tmStatus === 'Pending Setup' ? '#EF6C00' : 'var(--text-muted)',
                      backgroundColor: tmStatus === 'Active' ? '#E8F5E9' : tmStatus === 'Pending Setup' ? '#FFF3E0' : '#ECEFF1',
                      padding: '2px 8px',
                      borderRadius: '12px'
                    }}>
                      {tmStatus}
                    </span>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
