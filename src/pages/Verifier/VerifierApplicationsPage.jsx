import React, { useState, useEffect } from 'react';
import { FileText, Search, RefreshCw, Eye, CheckCircle2, Clock } from 'lucide-react';
import verifierService from '../../services/verifierService';

const VerifierApplicationsPage = () => {
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const data = await verifierService.getQueue();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = applications.filter(item =>
    (item.studentName || item.applicantName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.scholarshipTitle || item.scholarshipName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFFFFF', padding: '24px', borderRadius: '16px', border: '1px solid #E6DFD5', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '12px', backgroundColor: '#F4EEF8', color: '#564468', borderRadius: '12px' }}>
            <FileText size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#564468', margin: 0 }}>Assigned Applications Repository</h1>
            <p style={{ fontSize: '0.82rem', color: '#7E7687', margin: '2px 0 0 0' }}>Comprehensive list of applicant records assigned for verifier review.</p>
          </div>
        </div>
        <button onClick={loadApplications} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '0.8rem', fontWeight: 600, borderRadius: '8px', border: '1px solid #E6DFD5', background: '#FFFFFF', color: '#4A4252', cursor: 'pointer' }}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh List
        </button>
      </div>

      {/* SEARCH BAR */}
      <div style={{ backgroundColor: '#FFFFFF', padding: '16px', borderRadius: '16px', border: '1px solid #E6DFD5', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Search size={16} style={{ color: '#9CA3AF' }} />
        <input
          type="text"
          placeholder="Filter applications by student name or scholarship title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ width: '100%', fontSize: '0.82rem', background: 'transparent', border: 'none', outline: 'none' }}
        />
      </div>

      {/* APPLICATIONS TABLE */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6DFD5', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#6B7280', fontSize: '0.875rem' }}>
            Loading assigned applications...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#6B7280', fontSize: '0.875rem' }}>
            <FileText size={36} style={{ margin: '0 auto 12px auto', color: '#D1D5DB' }} />
            <p style={{ fontWeight: 700, color: '#374151', margin: 0 }}>No applications matched criteria.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#FAF6F0', borderBottom: '1px solid #E6DFD5', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>App ID</th>
                <th style={{ padding: '12px 16px' }}>Applicant</th>
                <th style={{ padding: '12px 16px' }}>Scholarship Program</th>
                <th style={{ padding: '12px 16px' }}>Verification Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(app => (
                <tr key={app.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: '#1F2937' }}>#{app.id}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: '#111827' }}>{app.studentName || app.applicantName || 'Student'}</td>
                  <td style={{ padding: '12px 16px', color: '#4B5563' }}>{app.scholarshipTitle || app.scholarshipName || 'Scholarship'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ backgroundColor: '#F3E8FF', color: '#6B21A8', padding: '4px 10px', borderRadius: '12px', fontWeight: 700, fontSize: '0.7rem', textTransform: 'uppercase' }}>
                      {app.status || 'ASSIGNED'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: '#9CA3AF', fontSize: '0.75rem' }}>
                    Inspect in Queue
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default VerifierApplicationsPage;
