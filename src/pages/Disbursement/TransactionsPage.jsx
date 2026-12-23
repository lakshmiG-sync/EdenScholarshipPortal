import React, { useState, useEffect, useCallback } from 'react';
import { DollarSign, Search, RefreshCw, AlertTriangle, CheckCircle, X, ArrowRight } from 'lucide-react';
import './DisbursementDashboard.css';
import organizationService from '../../services/organizationService';

const fmtINR = (v) => {
  if (v == null) return '—';
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[^0-9.-]/g, ''));
  if (Number.isNaN(n)) return String(v);
  return '₹' + n.toLocaleString('en-IN');
};

/**
 * All disbursement transactions for the caller's organization — live from the
 * transactions table, optionally filtered by status. No fixture rows.
 */
const TransactionsPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    organizationService.getTransactions(statusFilter || undefined)
      .then(data => setTransactions(Array.isArray(data) ? data : []))
      .catch(err => setError(err?.response?.data?.message || 'Failed to load transactions.'))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(load, [load]);

  const disburse = async (t) => {
    setProcessingId(t.id);
    try {
      const result = await organizationService.disburse(t.id);
      setToast({ type: 'ok', text: `Payout executed${result?.utr ? ` — UTR ${result.utr}` : ''}.` });
      load();
    } catch (err) {
      setToast({ type: 'err', text: err?.response?.data?.message || 'Failed to execute payout.' });
    } finally {
      setProcessingId(null);
    }
  };

  const statusCls = (s) => {
    switch (s) {
      case 'COMPLETED': return 'badge-ready';
      case 'APPROVED':
      case 'PROCESSING': return 'badge-hold';
      case 'FAILED': return 'badge-failed';
      default: return 'badge-hold';
    }
  };

  const filtered = transactions.filter(t => {
    const s = searchQuery.toLowerCase();
    return (t.studentName || '').toLowerCase().includes(s)
      || (t.transactionReference || '').toLowerCase().includes(s)
      || (t.scholarshipTitle || '').toLowerCase().includes(s)
      || (t.utr || '').toLowerCase().includes(s);
  });

  const totalDisbursed = transactions
    .filter(t => t.status === 'COMPLETED')
    .reduce((sum, t) => sum + (typeof t.amount === 'number' ? t.amount : 0), 0);

  return (
    <div className="disbursement-dashboard-root">
      {toast && (
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8,
          padding: '12px 18px', borderRadius: 12, marginBottom: 16,
          backgroundColor: toast.type === 'ok' ? '#ECFDF5' : '#FEF2F2',
          color: toast.type === 'ok' ? '#065F46' : '#991B1B',
          border: `1px solid ${toast.type === 'ok' ? '#A7F3D0' : '#FECACA'}`
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.85rem' }}>
            {toast.type === 'ok' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />} {toast.text}
          </span>
          <button onClick={() => setToast(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}><X size={14} /></button>
        </div>
      )}

      {/* HEADER */}
      <div className="disbursement-header-card">
        <div className="disbursement-header-left">
          <div className="header-icon-box">
            <DollarSign size={24} />
          </div>
          <div>
            <h1 className="disbursement-header-title">Transaction History</h1>
            <p className="disbursement-header-sub">Every disbursement transaction for your organization — with UTR tracking</p>
          </div>
        </div>
        <div className="disbursement-header-actions">
          <button onClick={load} className="btn-disbursement-secondary">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 8, color: '#B91C1C', backgroundColor: '#FEF2F2', borderRadius: 12, border: '1px solid #FECACA' }}>
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {/* SUMMARY */}
      <div className="disbursement-stats-grid">
        <div className="disbursement-stat-card">
          <span className="stat-label">Total Transactions</span>
          <span className="stat-value">{transactions.length}</span>
        </div>
        <div className="disbursement-stat-card">
          <span className="stat-label">Completed</span>
          <span className="stat-value">{transactions.filter(t => t.status === 'COMPLETED').length}</span>
        </div>
        <div className="disbursement-stat-card">
          <span className="stat-label">Total Disbursed</span>
          <span className="stat-value">{fmtINR(totalDisbursed)}</span>
        </div>
        <div className="disbursement-stat-card">
          <span className="stat-label">Failed</span>
          <span className="stat-value">{transactions.filter(t => t.status === 'FAILED').length}</span>
        </div>
      </div>

      {/* CONTROLS */}
      <div className="disbursement-controls-card">
        <div className="disbursement-search-wrapper">
          <Search size={16} className="disbursement-search-icon" />
          <input
            type="text"
            placeholder="Search student, reference, UTR..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="disbursement-search-input"
          />
        </div>
        <div className="filter-btn-group">
          {['', 'PENDING_BANK_VERIFICATION', 'APPROVED', 'COMPLETED', 'FAILED', 'ON_HOLD'].map(st => (
            <button key={st || 'ALL'} onClick={() => setStatusFilter(st)} className={`filter-tab-btn ${statusFilter === st ? 'active' : ''}`}>
              {st ? st.replace(/_/g, ' ') : 'ALL'}
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className="disbursement-card">
        <div className="card-title-row">
          <h3 className="card-title">
            <DollarSign size={18} color="#2D1557" /> Transactions ({filtered.length})
          </h3>
        </div>

        {loading && <div style={{ padding: 24, color: '#6B7280' }}>Loading transactions…</div>}

        {!loading && filtered.length === 0 && (
          <div style={{ padding: 24, color: '#6B7280' }}>
            No transactions found. Disbursement records will appear here as payouts are created.
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="disbursement-table-container">
            <table className="disbursement-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Student</th>
                  <th>Scholarship</th>
                  <th>Amount</th>
                  <th>UTR</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 700, color: '#2D1557' }}>{t.transactionReference || `#${t.id}`}</td>
                    <td style={{ fontWeight: 600 }}>{t.studentName || `Student #${t.studentId}`}</td>
                    <td style={{ color: '#475569' }}>{t.scholarshipTitle || '—'}</td>
                    <td style={{ fontWeight: 800, color: '#0F172A' }}>{fmtINR(t.amount)}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#475569' }}>{t.utr || '—'}</td>
                    <td><span className={statusCls(t.status)}>● {String(t.status || '').replace(/_/g, ' ')}</span></td>
                    <td style={{ fontSize: '0.75rem', color: '#6B7280' }}>
                      {t.disbursedAt ? new Date(t.disbursedAt).toLocaleDateString('en-IN') : (t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-IN') : '—')}
                    </td>
                    <td>
                      {t.status === 'APPROVED' && (
                        <button disabled={processingId === t.id} onClick={() => disburse(t)} className="btn-table-action">
                          Payout <ArrowRight size={12} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionsPage;
