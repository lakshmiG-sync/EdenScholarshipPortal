import React, { useState, useEffect } from 'react';
import { FolderCheck, ShieldCheck, FileCheck, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import verifierService from '../../services/verifierService';

/**
 * AI extraction audit repository. Counts and statuses are aggregated live from
 * the verification_audits table — no static fixtures.
 */
const VerifierDocumentsPage = () => {
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    verifierService.getDocuments()
      .then(data => setAudits(Array.isArray(data) ? data : []))
      .catch(err => setError(err?.response?.data?.message || 'Failed to load document audits.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Group live audits by document type
  const groups = audits.reduce((acc, a) => {
    const type = a.documentType || 'GENERAL';
    if (!acc[type]) acc[type] = { total: 0, verified: 0, review: 0, mismatch: 0 };
    acc[type].total += 1;
    if (a.verificationStatus === 'VERIFIED') acc[type].verified += 1;
    else if (a.verificationStatus === 'REVIEW_REQUIRED') acc[type].review += 1;
    else if (a.verificationStatus === 'MISMATCH' || a.verificationStatus === 'FAILED') acc[type].mismatch += 1;
    return acc;
  }, {});

  const prettyType = (t) => t
    .toLowerCase()
    .split('_')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFFFFF', padding: '24px', borderRadius: '16px', border: '1px solid #E6DFD5', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '12px', backgroundColor: '#F4EEF8', color: '#564468', borderRadius: '12px' }}>
            <FolderCheck size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#564468', margin: 0 }}>Document Verification Repository</h1>
            <p style={{ fontSize: '0.82rem', color: '#7E7687', margin: '2px 0 0 0' }}>AI OCR/QR extraction audits for your organization's verified documents.</p>
          </div>
        </div>
        <button onClick={load} className="btn-disbursement-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading && <div style={{ padding: 24, color: '#7E7687' }}>Loading document audits…</div>}
      {error && (
        <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 8, color: '#B91C1C', backgroundColor: '#FEF2F2', borderRadius: 12, border: '1px solid #FECACA' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* DOCUMENT CATEGORY CARDS (from live audit data) */}
      {!loading && !error && Object.keys(groups).length === 0 && (
        <div style={{ padding: 24, backgroundColor: '#FFFFFF', borderRadius: 16, border: '1px solid #E6DFD5', color: '#7E7687' }}>
          No document audits yet. AI extraction results will appear here as documents are processed.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        {Object.entries(groups).map(([type, g]) => (
          <div key={type} style={{ backgroundColor: '#FFFFFF', padding: '20px', borderRadius: '16px', border: '1px solid #E6DFD5', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div style={{ padding: '10px', backgroundColor: '#F4EEF8', color: '#564468', borderRadius: '10px' }}>
                <FileCheck size={20} />
              </div>
              <span style={{
                backgroundColor: g.mismatch > 0 ? '#FEE2E2' : (g.review > 0 ? '#FEF3C7' : '#D1FAE5'),
                color: g.mismatch > 0 ? '#991B1B' : (g.review > 0 ? '#92400E' : '#065F46'),
                fontWeight: 700, padding: '4px 10px', borderRadius: '12px', fontSize: '0.7rem', textTransform: 'uppercase'
              }}>
                {g.mismatch > 0 ? `${g.mismatch} Mismatch` : (g.review > 0 ? `${g.review} In Review` : 'All Verified')}
              </span>
            </div>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1F2937', margin: 0 }}>{prettyType(type)}</h3>
            <p style={{ fontSize: '0.78rem', color: '#6B7280', margin: '4px 0 16px 0' }}>
              {g.verified} verified · {g.review} pending review · {g.mismatch} mismatched
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', borderTop: '1px solid #F3F4F6', paddingTop: '12px', color: '#4B5563' }}>
              <span>Processed by AI pipeline</span>
              <strong style={{ color: '#111827' }}>{g.total} Files</strong>
            </div>
          </div>
        ))}
      </div>

      {/* RECENT AUDITS TABLE */}
      {!loading && !error && audits.length > 0 && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6DFD5', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={18} color="#564468" />
            <h3 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1F2937', margin: 0 }}>Recent AI Extraction Audits</h3>
          </div>
          <div style={{ maxHeight: 420, overflowY: 'auto' }}>
            {audits.slice(0, 50).map((a) => (
              <div key={a.id} style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #F9FAFB', gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1F2937' }}>
                    {a.studentName || `Student #${a.studentId}`} · {prettyType(a.documentType || '')}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {a.verificationNotes || '—'}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  {typeof a.confidenceScore === 'number' && (
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#564468' }}>
                      {Math.round(a.confidenceScore * 100)}%
                    </span>
                  )}
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700, padding: '3px 10px', borderRadius: 12,
                    backgroundColor: a.verificationStatus === 'VERIFIED' ? '#D1FAE5'
                      : a.verificationStatus === 'MISMATCH' || a.verificationStatus === 'FAILED' ? '#FEE2E2' : '#FEF3C7',
                    color: a.verificationStatus === 'VERIFIED' ? '#065F46'
                      : a.verificationStatus === 'MISMATCH' || a.verificationStatus === 'FAILED' ? '#991B1B' : '#92400E'
                  }}>
                    {(a.verificationStatus || 'PENDING').replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifierDocumentsPage;
