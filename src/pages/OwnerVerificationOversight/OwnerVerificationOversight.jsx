import React, { useState, useEffect } from 'react';
import {
  CheckCircle2, ShieldCheck, Clock, XCircle,
  RefreshCw, FileText
} from 'lucide-react';
import organizationService from '../../services/organizationService';

const OwnerVerificationOversight = () => {
  const [loading, setLoading] = useState(true);
  const [oversight, setOversight] = useState(null);
  const [verifierMembers, setVerifierMembers] = useState([]);

  useEffect(() => {
    fetchOversightData();
  }, []);

  const fetchOversightData = async () => {
    setLoading(true);
    try {
      const [oversightData, membersData] = await Promise.allSettled([
        organizationService.getVerificationOversight(),
        organizationService.getMembers()
      ]);

      if (oversightData.status === 'fulfilled' && oversightData.value) setOversight(oversightData.value);
      if (membersData.status === 'fulfilled' && Array.isArray(membersData.value)) {
        setVerifierMembers(membersData.value.filter(m => m.role === 'VERIFIER'));
      }
    } catch (err) {
      console.error('Failed to load verification oversight data:', err);
    } finally {
      setLoading(false);
    }
  };

  const cases = Array.isArray(oversight?.cases) ? oversight.cases : [];
  const pendingCount = Number(oversight?.pendingReview ?? 0);
  const approvedCount = Number(oversight?.approved ?? 0);
  const rejectedCount = Number(oversight?.rejected ?? 0);
  const totalCount = Number(oversight?.totalCases ?? cases.length);

  // Per-verifier workload derived from actual reviewed cases (reviewedByEmail).
  const verifierRows = verifierMembers.map(m => {
    const email = m.email;
    const mine = cases.filter(c => c.reviewedByEmail === email);
    return {
      id: m.id,
      name: [m.firstName, m.lastName].filter(Boolean).join(' ') || email,
      email,
      status: m.status || 'ACTIVE',
      completedCount: mine.filter(c => String(c.status).toUpperCase() === 'APPROVED').length,
      pendingCount: mine.filter(c => String(c.status).toUpperCase() === 'PENDING_REVIEW').length,
      rejectedCount: mine.filter(c => String(c.status).toUpperCase() === 'REJECTED').length
    };
  });

  return (
    <div className="p-24 animate-fade-in" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple)', margin: 0 }}>
            Verification Operations Oversight
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Executive monitoring of organization verification workloads, verifier performance, and review progress.
          </p>
        </div>

        <button
          onClick={fetchOversightData}
          disabled={loading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-purple-light, #F3E8FF)',
            color: 'var(--primary-purple, #564468)',
            border: '1px solid #D8B4FE',
            padding: '8px 16px',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '0.875rem',
            cursor: 'pointer'
          }}
        >
          <RefreshCw size={16} className={loading ? 'spin-icon' : ''} />
          Refresh Oversight Data
        </button>
      </div>

      {/* Role Restriction Notice Banner */}
      <div style={{
        background: '#EFF6FF',
        border: '1px solid #BFDBFE',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px'
      }}>
        <ShieldCheck size={24} color="#1D4ED8" style={{ flexShrink: 0 }} />
        <div>
          <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#1E40AF' }}>
            Organization Owner Governance View
          </h4>
          <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: '#1E3A8A' }}>
            As Organization Owner, you monitor overall verification progress and officer performance. Operational actions (Approval, Rejection, Re-upload requests) are restricted to assigned Verifiers.
          </p>
        </div>
      </div>

      {/* Oversight KPI Grid — live from /owner/verification-oversight */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>TOTAL CASES</span>
            <FileText size={20} color="#564468" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--bg-dark-purple)', marginTop: '8px' }}>
            {loading ? '…' : totalCount}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Submitted applications for review</span>
        </div>

        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase' }}>PENDING REVIEW</span>
            <Clock size={20} color="#D97706" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#B45309', marginTop: '8px' }}>
            {loading ? '…' : pendingCount}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Awaiting verifier evaluation</span>
        </div>

        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase' }}>VERIFIED &amp; APPROVED</span>
            <CheckCircle2 size={20} color="#059669" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#047857', marginTop: '8px' }}>
            {loading ? '…' : approvedCount}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Completed verification</span>
        </div>

        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#DC2626', textTransform: 'uppercase' }}>REJECTED / RETURNED</span>
            <XCircle size={20} color="#DC2626" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#B91C1C', marginTop: '8px' }}>
            {loading ? '…' : rejectedCount}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Ineligible or invalid documents</span>
        </div>
      </div>

      {/* Pending Review Queue — real cases from the verification database */}
      <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px', boxShadow: 'var(--shadow-sm)', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--bg-dark-purple)', marginBottom: '16px' }}>
          Pending Review Queue
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #F3F4F6', textAlign: 'left', color: '#6B7280', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>Case</th>
                <th style={{ padding: '12px 16px' }}>Application</th>
                <th style={{ padding: '12px 16px' }}>AI Score</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 16px' }}>Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ padding: '20px 16px', color: '#6B7280' }}>Loading queue…</td></tr>
              ) : pendingCount === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '20px 16px', color: '#6B7280' }}>
                    No verification cases awaiting review.
                  </td>
                </tr>
              ) : (
                cases
                  .filter(c => String(c.status).toUpperCase() === 'PENDING_REVIEW')
                  .slice(0, 10)
                  .map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>#{c.id}</td>
                      <td style={{ padding: '14px 16px', color: '#4B5563', fontWeight: 600 }}>{c.applicationId ? `#${c.applicationId}` : '—'}</td>
                      <td style={{ padding: '14px 16px', color: '#4B5563' }}>{c.verificationScore != null ? c.verificationScore : '—'}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ backgroundColor: '#FEF3C7', color: '#B45309', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700 }}>
                          ● {String(c.status).replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', color: '#6B7280' }}>{c.createdAt ? String(c.createdAt).replace('T', ' ').slice(0, 16) : '—'}</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verifier Officer Workload Table — from org members + real reviewed cases */}
      <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px', boxShadow: 'var(--shadow-sm)', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--bg-dark-purple)', marginBottom: '16px' }}>
          Verifier Team Activity &amp; Performance
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #F3F4F6', textAlign: 'left', color: '#6B7280', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>Officer Name</th>
                <th style={{ padding: '12px 16px' }}>Email</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 16px' }}>Completed</th>
                <th style={{ padding: '12px 16px' }}>Rejected</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ padding: '20px 16px', color: '#6B7280' }}>Loading verifier roster…</td></tr>
              ) : verifierRows.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '20px 16px', color: '#6B7280' }}>
                    No verifier team members yet. Invite one from the Members page.
                  </td>
                </tr>
              ) : (
                verifierRows.map((v) => (
                  <tr key={v.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                    <td style={{ padding: '16px', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>{v.name}</td>
                    <td style={{ padding: '16px', color: '#6B7280' }}>{v.email}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ backgroundColor: v.status === 'ACTIVE' ? '#DEF7EC' : '#F3F4F6', color: v.status === 'ACTIVE' ? '#03543F' : '#6B7280', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700 }}>
                        ● {v.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', fontWeight: 700, color: '#059669' }}>{v.completedCount}</td>
                    <td style={{ padding: '16px', fontWeight: 700, color: '#DC2626' }}>{v.rejectedCount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OwnerVerificationOversight;
