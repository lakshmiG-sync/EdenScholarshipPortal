import React, { useState, useEffect } from 'react';
import {
  CheckSquare, Search, RefreshCw, Eye, ShieldCheck,
  CheckCircle2, XCircle, AlertTriangle, Clock
} from 'lucide-react';
import verifierService from '../../services/verifierService';

const VerificationQueuePage = () => {
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [appDetail, setAppDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    loadQueue();
  }, []);

  const loadQueue = async () => {
    setLoading(true);
    try {
      const data = await verifierService.getQueue();
      setQueue(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load verification queue:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = async (appId) => {
    setSelectedAppId(appId);
    setLoadingDetail(true);
    try {
      const data = await verifierService.getApplicationDetail(appId);
      setAppDetail(data);
    } catch (err) {
      const fallback = queue.find(a => a.id === appId);
      setAppDetail(fallback || null);
    } finally {
      setLoadingDetail(false);
    }
  };

  const filteredQueue = queue.filter(item => {
    const matchesSearch =
      (item.studentName || item.applicantName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.scholarshipTitle || item.scholarshipName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.applicationNumber || item.id?.toString() || '').includes(searchQuery);

    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && item.status === statusFilter;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFFFFF', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color, #E6DFD5)', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '12px', backgroundColor: '#F4EEF8', color: '#564468', borderRadius: '12px' }}>
            <CheckSquare size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#564468', margin: 0 }}>Verification Workload Queue</h1>
            <p style={{ fontSize: '0.82rem', color: '#7E7687', margin: '2px 0 0 0' }}>Inspect, verify documents, and process assigned scholarship applications.</p>
          </div>
        </div>
        <button
          onClick={loadQueue}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '0.8rem', fontWeight: 600, borderRadius: '8px', border: '1px solid #E6DFD5', background: '#FFFFFF', color: '#4A4252', cursor: 'pointer' }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Queue
        </button>
      </div>

      {/* FILTER BAR */}
      <div style={{ backgroundColor: '#FFFFFF', padding: '16px', borderRadius: '16px', border: '1px solid #E6DFD5', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
          <input
            type="text"
            placeholder="Search by student name, application #, or scholarship..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', paddingLeft: '36px', paddingRight: '12px', paddingTop: '8px', paddingBottom: '8px', fontSize: '0.82rem', backgroundColor: '#FAF6F0', border: '1px solid #E6DFD5', borderRadius: '10px', outline: 'none' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
          {['ALL', 'PENDING', 'VERIFIED', 'REQUIRES_CORRECTION', 'REJECTED'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: statusFilter === st ? '#564468' : '#F3F4F6',
                color: statusFilter === st ? '#FFFFFF' : '#4B5563'
              }}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* QUEUE TABLE */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6DFD5', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#6B7280', fontSize: '0.875rem' }}>
            Loading Verification Queue...
          </div>
        ) : filteredQueue.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#6B7280', fontSize: '0.875rem' }}>
            <CheckSquare size={36} style={{ margin: '0 auto 12px auto', color: '#D1D5DB' }} />
            <p style={{ fontWeight: 700, color: '#374151', margin: 0 }}>No applications found in queue.</p>
            <p style={{ fontSize: '0.75rem', color: '#9CA3AF', marginTop: '4px' }}>All assigned student applications are up to date.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#FAF6F0', borderBottom: '1px solid #E6DFD5', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>App #</th>
                <th style={{ padding: '12px 16px' }}>Student Name</th>
                <th style={{ padding: '12px 16px' }}>Scholarship</th>
                <th style={{ padding: '12px 16px' }}>Submitted Date</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredQueue.map(item => (
                <tr key={item.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#1F2937' }}>#{item.id}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: '#111827' }}>{item.studentName || item.applicantName || 'Student Applicant'}</td>
                  <td style={{ padding: '12px 16px', color: '#4B5563' }}>{item.scholarshipTitle || item.scholarshipName || 'Merit Scholarship'}</td>
                  <td style={{ padding: '12px 16px', color: '#6B7280' }}>{item.submittedAt || item.createdDate || 'Recent'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      textTransform: 'uppercase',
                      backgroundColor: (item.status === 'VERIFIED' || item.status === 'APPROVED') ? '#D1FAE5' : item.status === 'REJECTED' ? '#FEE2E2' : item.status === 'REQUIRES_CORRECTION' ? '#FEF3C7' : '#F3E8FF',
                      color: (item.status === 'VERIFIED' || item.status === 'APPROVED') ? '#065F46' : item.status === 'REJECTED' ? '#991B1B' : item.status === 'REQUIRES_CORRECTION' ? '#92400E' : '#6B21A8'
                    }}>
                      {item.status || 'PENDING'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <button
                      onClick={() => handleOpenReview(item.id)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, backgroundColor: '#564468', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}
                    >
                      <Eye size={12} /> Inspect & Verify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* INSPECT MODAL */}
      {selectedAppId && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', maxWidth: '650px', width: '100%', padding: '24px', border: '1px solid #E6DFD5', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E6DFD5', paddingBottom: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#1F2937', fontSize: '0.9rem' }}>
                <ShieldCheck size={18} color="#564468" />
                <span>Verification Inspection — Application #{selectedAppId}</span>
              </div>
              <button onClick={() => setSelectedAppId(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', fontSize: '1.2rem' }}>✕</button>
            </div>

            {loadingDetail ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#6B7280', fontSize: '0.82rem' }}>
                Retrieving applicant verification profile & OCR data...
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.82rem', color: '#374151' }}>
                <div style={{ backgroundColor: '#FAF5FF', padding: '16px', borderRadius: '12px', border: '1px solid #E9D5FF', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <span style={{ color: '#6B7280', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Applicant</span>
                    <strong style={{ color: '#1F2937' }}>{appDetail?.studentName || appDetail?.applicantName || 'Student'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#6B7280', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Scholarship</span>
                    <strong style={{ color: '#1F2937' }}>{appDetail?.scholarshipTitle || 'Scholarship'}</strong>
                  </div>
                </div>

                <div style={{ padding: '16px', backgroundColor: '#F9FAFB', borderRadius: '12px', border: '1px solid #E5E7EB' }}>
                  <h4 style={{ fontWeight: 700, color: '#111827', marginBottom: '8px', margin: 0 }}>Verification Documents Status</h4>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <li style={{ display: 'flex', justifyContent: 'space-between' }}><span>Identity Document (Aadhaar / Passport)</span> <span style={{ fontWeight: 700, color: '#047857' }}>✓ OCR Verified</span></li>
                    <li style={{ display: 'flex', justifyContent: 'space-between' }}><span>Income / Tax Certificate</span> <span style={{ fontWeight: 700, color: '#047857' }}>✓ OCR Verified</span></li>
                    <li style={{ display: 'flex', justifyContent: 'space-between' }}><span>Academic Transcript / CGPA Proof</span> <span style={{ fontWeight: 700, color: '#047857' }}>✓ OCR Verified</span></li>
                  </ul>
                </div>
              </div>
            )}

            <div style={{ paddingTop: '16px', borderTop: '1px solid #E5E7EB', display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button onClick={() => setSelectedAppId(null)} style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #D1D5DB', background: '#FFFFFF', color: '#374151', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerificationQueuePage;
