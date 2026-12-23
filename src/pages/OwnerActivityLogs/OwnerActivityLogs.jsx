import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Activity,
  Search,
  RefreshCw,
  ShieldCheck,
  CreditCard,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import organizationService from '../../services/organizationService';

const PAGE_SIZE = 15;

const OwnerActivityLogs = () => {
  const [allLogs, setAllLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter and pagination state (client-side over the combined audit feed)
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await organizationService.getActivityLogs();
      setAllLogs(Array.isArray(data) ? data : []);
      setPage(0);
    } catch (err) {
      console.error('Error fetching activity logs:', err);
      setError('Unable to load activity logs. Please verify network connection or try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLogs.filter((log) => {
      if (selectedCategory !== 'ALL' && String(log.source || '').toUpperCase() !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return [log.action, log.description, log.actorEmail]
        .some((v) => v && String(v).toLowerCase().includes(q));
    });
  }, [allLogs, selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageLogs = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setPage(0);
  };

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    setPage(0);
  };

  const getEventBadge = (log) => {
    const source = String(log.source || '').toUpperCase();
    const act = String(log.action || '').toUpperCase();

    if (source === 'TRANSACTION') {
      if (act.includes('FAIL')) return { label: 'Transaction Failed', bg: '#FEE2E2', color: '#B91C1C', icon: <AlertCircle size={18} color="#B91C1C" /> };
      if (act.includes('COMPLETE') || act.includes('DISBURSE')) return { label: 'Disbursement Event', bg: '#DCFCE7', color: '#15803D', icon: <CreditCard size={18} color="#15803D" /> };
      return { label: 'Transaction Event', bg: '#E0E7FF', color: '#4338CA', icon: <CreditCard size={18} color="#4338CA" /> };
    }
    if (act.includes('APPROVED') || act.includes('VERIFIED')) {
      return { label: 'Verification Approved', bg: '#DCFCE7', color: '#15803D', icon: <ShieldCheck size={18} color="#15803D" /> };
    }
    if (act.includes('REJECTED')) {
      return { label: 'Verification Rejected', bg: '#FEE2E2', color: '#B91C1C', icon: <AlertCircle size={18} color="#B91C1C" /> };
    }
    return { label: 'Verification Event', bg: '#F3E8FF', color: '#564468', icon: <Activity size={18} color="#564468" /> };
  };

  const formatTimestamp = (t) => {
    if (!t) return '—';
    try {
      const d = new Date(t);
      if (isNaN(d.getTime())) return String(t);
      return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    } catch {
      return String(t);
    }
  };

  return (
    <div className="settings-page-wrapper animate-fade-in" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Page Header */}
      <div className="settings-header" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 className="settings-title" style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple)', margin: 0 }}>
            Organization Activity Logs &amp; Audit Trail
          </h1>
          <p className="settings-subtitle" style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Server-logged audit records of verification reviews and disbursement operations.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchLogs}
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
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          <RefreshCw size={16} className={loading ? 'spin-icon' : ''} />
          Refresh Audit Trail
        </button>
      </div>

      {/* Filter Bar */}
      <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '16px', border: '1px solid var(--border-color, #E6DFD5)', marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: '1 1 300px', position: 'relative' }}>
          <Search size={18} color="#9CA3AF" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by action, description, or actor email..."
            value={searchQuery}
            onChange={handleSearchChange}
            style={{
              width: '100%',
              paddingLeft: '38px',
              paddingRight: '12px',
              paddingTop: '8px',
              paddingBottom: '8px',
              borderRadius: '8px',
              border: '1px solid #D1D5DB',
              fontSize: '0.875rem',
              outline: 'none'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#4B5563' }}>Source:</label>
          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #D1D5DB',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: '#374151',
              background: '#FFFFFF'
            }}
          >
            <option value="ALL">All Sources</option>
            <option value="VERIFICATION">Verification Reviews</option>
            <option value="TRANSACTION">Disbursements</option>
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '64px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <RefreshCw size={32} color="var(--primary-purple)" className="spin-icon" style={{ marginBottom: '16px' }} />
          <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-muted)' }}>Retrieving organization audit trail...</p>
        </div>
      ) : error ? (
        <div style={{ background: '#FEF2F2', borderRadius: '16px', border: '1px solid #FCA5A5', padding: '40px 24px', textAlign: 'center' }}>
          <AlertCircle size={40} color="#DC2626" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#991B1B', marginBottom: '8px' }}>
            Unable to Load Activity Logs
          </h3>
          <p style={{ fontSize: '0.875rem', color: '#7F1D1D', maxWidth: '480px', margin: '0 auto 16px' }}>
            {error}
          </p>
          <button
            type="button"
            onClick={fetchLogs}
            style={{ background: '#DC2626', color: '#FFFFFF', border: 'none', padding: '8px 20px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
          >
            Try Again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '64px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--bg-purple-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Activity size={28} color="var(--primary-purple)" />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--bg-dark-purple)', marginBottom: '8px' }}>
            No Activity Recorded Yet
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', maxWidth: '420px' }}>
            {searchQuery || selectedCategory !== 'ALL'
              ? 'No activity entries matched your current search or source filter.'
              : 'Verification reviews and disbursement operations performed within your organization will be audited and logged here.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {pageLogs.map((log) => {
            const badge = getEventBadge(log);
            return (
              <div
                key={log.id}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid #E6DFD5',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  transition: 'transform 0.15s ease'
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    background: badge.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {badge.icon}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: badge.bg,
                          color: badge.color,
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}
                      >
                        {badge.label}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: '#9CA3AF', fontWeight: 600 }}>
                        {String(log.source || '')}
                      </span>
                    </div>

                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#6B7280' }}>
                      🕒 {formatTimestamp(log.timestamp)}
                    </span>
                  </div>

                  <p style={{ margin: '8px 0 4px 0', fontSize: '0.92rem', fontWeight: 600, color: '#1F2937' }}>
                    {log.description || log.action || 'Activity logged'}
                  </p>

                  <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#6B7280' }}>
                    <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#E0D6E8', color: '#564468', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.7rem' }}>
                      {(log.actorEmail || 'U').charAt(0).toUpperCase()}
                    </span>
                    <span style={{ fontWeight: 700, color: '#374151' }}>{log.actorEmail || 'System'}</span>
                    <span>•</span>
                    <span>{String(log.id || '')}</span>
                  </div>
                </div>
              </div>
            );
          })}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', background: '#FFFFFF', padding: '12px 16px', borderRadius: '8px', border: '1px solid #E6DFD5' }}>
            <span style={{ fontSize: '0.85rem', color: '#6B7280', fontWeight: 600 }}>
              Showing Page <strong>{page + 1}</strong> of <strong>{totalPages}</strong> ({filtered.length} Audit Events)
            </span>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage(prev => Math.max(0, prev - 1))}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #D1D5DB',
                  background: page === 0 ? '#F3F4F6' : '#FFFFFF',
                  color: page === 0 ? '#9CA3AF' : '#374151',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: page === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                <ChevronLeft size={16} /> Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages - 1}
                onClick={() => setPage(prev => Math.min(totalPages - 1, prev + 1))}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #D1D5DB',
                  background: page >= totalPages - 1 ? '#F3F4F6' : '#FFFFFF',
                  color: page >= totalPages - 1 ? '#9CA3AF' : '#374151',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer'
                }}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerActivityLogs;
