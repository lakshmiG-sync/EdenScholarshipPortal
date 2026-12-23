import React, { useState, useEffect, useCallback } from 'react';
import { Layers, Plus, Search, RefreshCw, AlertTriangle, CheckCircle, X, ArrowRight, Play } from 'lucide-react';
import './DisbursementDashboard.css';
import organizationService from '../../services/organizationService';

const fmtINR = (v) => {
  if (v == null) return '—';
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[^0-9.-]/g, ''));
  if (Number.isNaN(n)) return String(v);
  return '₹' + n.toLocaleString('en-IN');
};

/**
 * Payout batches — live from transaction_batches table. Creating a batch pulls
 * currently APPROVED transactions; executing marks all items COMPLETED with UTRs.
 */
const BatchDisbursementsPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [batches, setBatches] = useState([]);
  const [approvedTransactions, setApprovedTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [batchName, setBatchName] = useState('');
  const [selected, setSelected] = useState({});
  const [processingId, setProcessingId] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      organizationService.getTransactionBatches(),
      organizationService.getTransactions('APPROVED')
    ])
      .then(([b, approved]) => {
        setBatches(Array.isArray(b) ? b : []);
        setApprovedTransactions(Array.isArray(approved) ? approved : []);
      })
      .catch(err => setError(err?.response?.data?.message || 'Failed to load batches.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const createBatch = async () => {
    const ids = Object.keys(selected).filter(k => selected[k]).map(Number);
    if (ids.length === 0) {
      setToast({ type: 'err', text: 'Select at least one approved transaction.' });
      return;
    }
    try {
      await organizationService.createBatch(batchName || null, ids);
      setToast({ type: 'ok', text: `Batch created with ${ids.length} transactions.` });
      setShowCreate(false);
      setBatchName('');
      setSelected({});
      load();
    } catch (err) {
      setToast({ type: 'err', text: err?.response?.data?.message || 'Failed to create batch.' });
    }
  };

  const executeBatch = async (b) => {
    setProcessingId(b.id);
    try {
      await organizationService.executeBatch(b.id);
      setToast({ type: 'ok', text: `Batch ${b.batchCode || b.id} executed — payouts released with UTRs.` });
      load();
    } catch (err) {
      setToast({ type: 'err', text: err?.response?.data?.message || 'Failed to execute batch.' });
    } finally {
      setProcessingId(null);
    }
  };

  const filtered = batches.filter(b => {
    const s = searchQuery.toLowerCase();
    return (b.batchCode || '').toLowerCase().includes(s)
      || (b.name || '').toLowerCase().includes(s)
      || (b.status || '').toLowerCase().includes(s);
  });

  const statusBadge = (s) => {
    switch (s) {
      case 'COMPLETED': return <span className="badge-disbursed">✓ Completed</span>;
      case 'PROCESSING': return <span className="badge-processing">● Processing</span>;
      case 'DRAFT': return <span className="badge-ready">● Draft</span>;
      case 'FAILED': return <span className="badge-failed">● Failed</span>;
      default: return <span className="badge-processing">● {String(s || '').replace(/_/g, ' ')}</span>;
    }
  };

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
            <Layers size={24} />
          </div>
          <div>
            <h1 className="disbursement-header-title">Batch Disbursements</h1>
            <p className="disbursement-header-sub">Group approved payouts into automated banking payment batches</p>
          </div>
        </div>
        <div className="disbursement-header-actions">
          <button onClick={load} className="btn-disbursement-secondary">
            <RefreshCw size={16} /> Refresh
          </button>
          <button onClick={() => setShowCreate(true)} className="btn-disbursement-primary">
            <Plus size={16} /> Create New Batch
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 8, color: '#B91C1C', backgroundColor: '#FEF2F2', borderRadius: 12, border: '1px solid #FECACA' }}>
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {/* CREATE BATCH PANEL */}
      {showCreate && (
        <div className="disbursement-card">
          <div className="card-title-row">
            <h3 className="card-title"><Plus size={18} color="#2D1557" /> New Payout Batch ({approvedTransactions.length} approved available)</h3>
          </div>
          <div style={{ padding: '0 20px 16px' }}>
            <input
              type="text"
              placeholder="Batch name (optional — auto-generated if blank)"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              className="disbursement-search-input"
              style={{ width: '100%', marginBottom: 12 }}
            />
            {approvedTransactions.length === 0 && (
              <div style={{ color: '#6B7280', fontSize: '0.85rem' }}>
                No APPROVED transactions available. Approve transactions in the Payment Queue first.
              </div>
            )}
            <div style={{ maxHeight: 260, overflowY: 'auto', border: '1px solid #E6DFD5', borderRadius: 10 }}>
              {approvedTransactions.map(t => (
                <label key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: '1px solid #F3F4F6', cursor: 'pointer' }}>
                  <input type="checkbox" checked={!!selected[t.id]} onChange={(e) => setSelected(s => ({ ...s, [t.id]: e.target.checked }))} />
                  <span style={{ fontWeight: 700, color: '#2D1557', fontSize: '0.8rem' }}>{t.transactionReference}</span>
                  <span style={{ fontSize: '0.8rem', flex: 1 }}>{t.studentName}</span>
                  <span style={{ fontWeight: 800, fontSize: '0.8rem' }}>{fmtINR(t.amount)}</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button onClick={createBatch} className="btn-disbursement-primary">Create Batch</button>
              <button onClick={() => { setShowCreate(false); setSelected({}); }} className="btn-disbursement-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* BATCH TABLE */}
      <div className="disbursement-card">
        <div className="card-title-row" style={{ justifyContent: 'space-between' }}>
          <h3 className="card-title">
            <Layers size={18} color="#2D1557" /> Disbursement Batches ({filtered.length})
          </h3>
          <div className="disbursement-search-wrapper" style={{ width: 280 }}>
            <Search size={16} className="disbursement-search-icon" />
            <input
              type="text"
              placeholder="Search batch ID, name, or status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="disbursement-search-input"
            />
          </div>
        </div>

        {loading && <div style={{ padding: 24, color: '#6B7280' }}>Loading batches…</div>}

        {!loading && filtered.length === 0 && (
          <div style={{ padding: 24, color: '#6B7280' }}>
            No payout batches yet. Create a batch from approved transactions to group payouts for execution.
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="disbursement-table-container">
            <table className="disbursement-table">
              <thead>
                <tr>
                  <th>Batch ID</th>
                  <th>Batch Name</th>
                  <th>Beneficiaries</th>
                  <th>Total Batch Amount</th>
                  <th>Created</th>
                  <th>Executed</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((batch) => (
                  <tr key={batch.id}>
                    <td style={{ fontWeight: 700, color: '#2D1557' }}>{batch.batchCode || `#${batch.id}`}</td>
                    <td style={{ fontWeight: 600 }}>{batch.name}</td>
                    <td>{batch.totalCount ?? '—'} Students</td>
                    <td style={{ fontWeight: 800, color: '#0F172A' }}>{fmtINR(batch.totalAmount)}</td>
                    <td style={{ fontSize: '0.75rem', color: '#6B7280' }}>
                      {batch.createdAt ? new Date(batch.createdAt).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td style={{ fontSize: '0.75rem', color: '#6B7280' }}>
                      {batch.executedAt ? new Date(batch.executedAt).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td>{statusBadge(batch.status)}</td>
                    <td>
                      {batch.status === 'DRAFT' ? (
                        <button disabled={processingId === batch.id} onClick={() => executeBatch(batch)} className="btn-table-action">
                          <Play size={12} /> Execute
                        </button>
                      ) : (
                        <button className="btn-table-action" disabled>
                          {batch.status === 'COMPLETED' ? 'Completed' : '—'} <ArrowRight size={12} />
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

export default BatchDisbursementsPage;
