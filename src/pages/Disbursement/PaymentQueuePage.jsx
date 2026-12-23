import React, { useState, useEffect, useCallback } from 'react';
import { CreditCard, Search, RefreshCw, Clock, AlertTriangle, ArrowRight, Eye, ShieldCheck, X } from 'lucide-react';
import './DisbursementDashboard.css';
import organizationService from '../../services/organizationService';

const fmtINR = (v) => {
  if (v == null) return '—';
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[^0-9.-]/g, ''));
  if (Number.isNaN(n)) return String(v);
  return '₹' + n.toLocaleString('en-IN');
};

/**
 * Bank-verification payment queue. Live from transactions table
 * (PENDING_BANK_VERIFICATION) — no fixture rows.
 */
const PaymentQueuePage = () => {
  const [filter, setFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    organizationService.getTransactionQueue()
      .then(data => setQueue(Array.isArray(data) ? data : []))
      .catch(err => setError(err?.response?.data?.message || 'Failed to load payment queue.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const statusLabel = (t) => {
    switch (t) {
      case 'PENDING_BANK_VERIFICATION': return { text: 'Pending Bank Verification', cls: 'badge-hold' };
      case 'APPROVED': return { text: 'Ready', cls: 'badge-ready' };
      case 'ON_HOLD': return { text: 'On Hold', cls: 'badge-hold' };
      case 'FAILED': return { text: 'Failed', cls: 'badge-failed' };
      case 'PROCESSING': return { text: 'Processing', cls: 'badge-ready' };
      default: return { text: String(t || '').replace(/_/g, ' '), cls: 'badge-hold' };
    }
  };

  const approve = async (t) => {
    setProcessingId(t.id);
    try {
      await organizationService.updateTransactionStatus(t.id, 'APPROVED', 'Bank details verified by transaction manager');
      setToast({ type: 'ok', text: `${t.transactionReference || 'Transaction'} approved — ready for disbursement.` });
      load();
    } catch (err) {
      setToast({ type: 'err', text: err?.response?.data?.message || 'Failed to approve transaction.' });
    } finally {
      setProcessingId(null);
    }
  };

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

  const hold = async (t) => {
    setProcessingId(t.id);
    try {
      await organizationService.updateTransactionStatus(t.id, 'ON_HOLD', 'Placed on hold by transaction manager');
      setToast({ type: 'ok', text: `${t.transactionReference || 'Transaction'} placed on hold.` });
      load();
    } catch (err) {
      setToast({ type: 'err', text: err?.response?.data?.message || 'Failed to place hold.' });
    } finally {
      setProcessingId(null);
    }
  };

  const filtered = queue.filter(t => {
    const s = searchQuery.toLowerCase();
    const matches = (t.studentName || '').toLowerCase().includes(s)
      || (t.transactionReference || '').toLowerCase().includes(s)
      || (t.scholarshipTitle || '').toLowerCase().includes(s);
    if (filter === 'ALL') return matches;
    if (filter === 'READY') return matches && (t.status === 'APPROVED' || t.status === 'PROCESSING');
    if (filter === 'ON HOLD') return matches && (t.status === 'ON_HOLD' || t.status === 'PENDING_BANK_VERIFICATION');
    if (filter === 'FAILED') return matches && t.status === 'FAILED';
    return matches;
  });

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

      {/* HEADER BANNER */}
      <div className="disbursement-header-card">
        <div className="disbursement-header-left">
          <div className="header-icon-box">
            <CreditCard size={24} />
          </div>
          <div>
            <h1 className="disbursement-header-title">Disbursement Payment Queue</h1>
            <p className="disbursement-header-sub">Approved beneficiaries awaiting bank verification or payout release</p>
          </div>
        </div>
        <div className="disbursement-header-actions">
          <button onClick={load} className="btn-disbursement-secondary">
            <RefreshCw size={16} /> Refresh Queue
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 8, color: '#B91C1C', backgroundColor: '#FEF2F2', borderRadius: 12, border: '1px solid #FECACA' }}>
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {/* SEARCH AND CONTROLS */}
      <div className="disbursement-controls-card">
        <div className="disbursement-search-wrapper">
          <Search size={16} className="disbursement-search-icon" />
          <input
            type="text"
            placeholder="Search student, transaction reference, or scholarship..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="disbursement-search-input"
          />
        </div>
        <div className="filter-btn-group">
          {['ALL', 'READY', 'ON HOLD', 'FAILED'].map(st => (
            <button key={st} onClick={() => setFilter(st)} className={`filter-tab-btn ${filter === st ? 'active' : ''}`}>
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* QUEUE TABLE */}
      <div className="disbursement-card">
        <div className="card-title-row">
          <h3 className="card-title">
            <Clock size={18} color="#2D1557" /> Beneficiary Payment Workload ({filtered.length})
          </h3>
        </div>

        {loading && <div style={{ padding: 24, color: '#6B7280' }}>Loading payment queue…</div>}

        {!loading && filtered.length === 0 && (
          <div style={{ padding: 24, color: '#6B7280' }}>
            No transactions in the queue. Approved disbursements awaiting bank verification will appear here.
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
                  <th>Bank</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const sl = statusLabel(t.status);
                  return (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 700, color: '#2D1557' }}>{t.transactionReference || `#${t.id}`}</td>
                      <td style={{ fontWeight: 600 }}>{t.studentName || `Student #${t.studentId}`}</td>
                      <td style={{ color: '#475569' }}>{t.scholarshipTitle || '—'}</td>
                      <td style={{ fontWeight: 800, color: '#0F172A' }}>{fmtINR(t.amount)}</td>
                      <td>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: t.ifscCode ? '#2E7D32' : '#EF6C00' }}>
                          {t.ifscCode ? `✓ ${t.bankName || 'Verified'}` : '⚠ Missing details'}
                        </span>
                      </td>
                      <td><span className={sl.cls}>● {sl.text}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {t.status === 'PENDING_BANK_VERIFICATION' && (
                            <button disabled={processingId === t.id} onClick={() => approve(t)} className="btn-table-action" title="Approve bank details">
                              <ShieldCheck size={12} /> Approve
                            </button>
                          )}
                          {t.status === 'APPROVED' && (
                            <button disabled={processingId === t.id} onClick={() => disburse(t)} className="btn-table-action" title="Execute payout">
                              Process Payout <ArrowRight size={12} />
                            </button>
                          )}
                          {t.status === 'ON_HOLD' && (
                            <button disabled={processingId === t.id} onClick={() => approve(t)} className="btn-table-action" title="Release hold">
                              <ShieldCheck size={12} /> Release
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentQueuePage;
