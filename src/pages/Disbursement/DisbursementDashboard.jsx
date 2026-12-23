import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet, DollarSign, Clock, AlertTriangle, Users,
  ArrowRight, CheckCircle2,
  FileBarChart, Layers, RefreshCw, Landmark, ChevronRight
} from 'lucide-react';
import organizationService from '../../services/organizationService';
import './DisbursementDashboard.css';

const inr = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const DisbursementDashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [profileData, statsData, queueData] = await Promise.allSettled([
        organizationService.getProfile(),
        organizationService.getTransactionStats(),
        organizationService.getTransactionQueue()
      ]);
      if (profileData.status === 'fulfilled' && profileData.value) setProfile(profileData.value);
      if (statsData.status === 'fulfilled' && statsData.value) setStats(statsData.value);
      if (queueData.status === 'fulfilled' && Array.isArray(queueData.value)) setQueue(queueData.value);
    } catch (err) {
      console.error('Failed to load disbursement dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const firstName = profile?.firstName || profile?.name?.split(' ')[0] || 'Disbursement Officer';

  const totalApproved = Number(stats?.approved || 0);
  const completed = Number(stats?.completed || 0);
  const pending = Number(stats?.pendingBankVerification || 0);
  const processing = Number(stats?.processing || 0);
  const onHold = Number(stats?.onHold || 0);
  const failed = Number(stats?.failed || 0);
  const totalTransactions = Number(stats?.totalTransactions || 0);

  const statusPct = (n) => totalTransactions > 0 ? Math.round((n / totalTransactions) * 100) : 0;

  return (
    <div className="disbursement-dashboard-root">

      {/* 1. DASHBOARD HEADER BANNER */}
      <div className="disbursement-header-card">
        <div>
          <h1 className="disbursement-header-title">
            Welcome, {firstName}! 👋
          </h1>
          <p className="disbursement-header-sub">
            Disbursement Manager &bull; Manage and monitor scholarship payments for <strong>{profile?.organizationName || 'your organization'}</strong>
          </p>
        </div>

        <div className="disbursement-header-actions">
          <button
            onClick={() => navigate('/transaction/batches')}
            className="btn-disbursement-primary"
          >
            <Layers size={16} /> Create Batch
          </button>
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="btn-disbursement-secondary"
          >
            <RefreshCw size={16} className={loading ? 'spin-icon' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* 2. SUMMARY CARDS — live from /transactions/stats */}
      <div className="disbursement-summary-grid">

        <div className="disbursement-stat-card">
          <div className="stat-top-row">
            <span className="stat-label">Bank Verification Queue</span>
            <div className="stat-icon-wrapper stat-icon-purple">
              <Wallet size={18} />
            </div>
          </div>
          <div className="stat-value">{pending}</div>
          <div className="stat-subtext">Transactions pending bank verification</div>
        </div>

        <div className="disbursement-stat-card">
          <div className="stat-top-row">
            <span className="stat-label">Completed Transfers</span>
            <div className="stat-icon-wrapper stat-icon-emerald">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="stat-value">{completed}</div>
          <div className="stat-subtext">Disbursed to student accounts</div>
        </div>

        <div className="disbursement-stat-card">
          <div className="stat-top-row">
            <span className="stat-label">Processing</span>
            <div className="stat-icon-wrapper stat-icon-amber">
              <Clock size={18} />
            </div>
          </div>
          <div className="stat-value">{processing}</div>
          <div className="stat-subtext">Currently in payout pipeline</div>
        </div>

        <div className="disbursement-stat-card">
          <div className="stat-top-row">
            <span className="stat-label">On Hold / Failed</span>
            <div className="stat-icon-wrapper stat-icon-rose">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="stat-value">{onHold + failed}</div>
          <div className="stat-subtext">Requires officer intervention</div>
        </div>

        <div className="disbursement-stat-card">
          <div className="stat-top-row">
            <span className="stat-label">Total Transactions</span>
            <div className="stat-icon-wrapper stat-icon-blue">
              <Users size={18} />
            </div>
          </div>
          <div className="stat-value">{totalTransactions}</div>
          <div className="stat-subtext">{totalApproved} approved for payout</div>
        </div>

      </div>

      {/* 3. ANALYTICS & STATUS OVERVIEW SECTION */}
      <div className="disbursement-analytics-grid">

        <div className="disbursement-card">
          <div className="card-title-row">
            <h3 className="card-title">
              <FileBarChart size={18} color="#2D1557" /> Transaction Pipeline
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>Live status distribution</span>
          </div>

          <div className="chart-bar-container">
            {[
              { label: 'Pending', count: pending, color: '#D1C4E9' },
              { label: 'Processing', count: processing, color: '#B39DDB' },
              { label: 'Completed', count: completed, color: '#2D1557' },
              { label: 'On Hold', count: onHold, color: '#F59E0B' },
              { label: 'Failed', count: failed, color: '#EF4444' }
            ].map((bar) => {
              const maxVal = Math.max(1, pending, processing, completed, onHold, failed);
              const pct = Math.min(100, Math.max(4, (bar.count / maxVal) * 100));
              return (
                <div key={bar.label} className="chart-bar-group" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '140px', flex: 1 }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2D1557', marginBottom: '4px' }}>{bar.count}</span>
                  <div className="chart-bar-fill" style={{ height: `${pct}%`, background: bar.color }} title={`${bar.label}: ${bar.count}`} />
                  <span className="chart-bar-label">{bar.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="disbursement-card">
          <div className="card-title-row">
            <h3 className="card-title">
              <Landmark size={18} color="#2D1557" /> Payment Status
            </h3>
          </div>

          <div className="status-list">
            <div className="status-item">
              <div className="status-dot-label">
                <span className="dot-disbursed" /> Completed
              </div>
              <span className="status-val">{completed} ({statusPct(completed)}%)</span>
            </div>

            <div className="status-item">
              <div className="status-dot-label">
                <span className="dot-processing" /> Processing
              </div>
              <span className="status-val">{processing} ({statusPct(processing)}%)</span>
            </div>

            <div className="status-item">
              <div className="status-dot-label">
                <span className="dot-pending" /> Pending Bank Verification
              </div>
              <span className="status-val">{pending} ({statusPct(pending)}%)</span>
            </div>

            <div className="status-item">
              <div className="status-dot-label">
                <span className="dot-failed" /> Failed / On Hold
              </div>
              <span className="status-val">{failed + onHold} ({statusPct(failed + onHold)}%)</span>
            </div>
          </div>
        </div>

      </div>

      {/* 4. PENDING BANK-VERIFICATION QUEUE TABLE — live from /transactions/queue */}
      <div className="disbursement-card" style={{ marginBottom: '24px' }}>
        <div className="card-title-row">
          <div>
            <h3 className="card-title">
              <Clock size={18} color="#2D1557" /> Pending Bank Verification
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '4px 0 0' }}>
              Payout transactions awaiting bank detail verification before approval.
            </p>
          </div>

          <button
            onClick={() => navigate('/transaction/queue')}
            className="btn-disbursement-secondary"
            style={{ fontSize: '0.78rem', padding: '6px 14px' }}
          >
            View Full Queue <ChevronRight size={14} />
          </button>
        </div>

        <div className="disbursement-table-container">
          <table className="disbursement-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Student</th>
                <th>Scholarship</th>
                <th>Bank</th>
                <th>Amount</th>
                <th>IFSC</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={{ padding: '24px', textAlign: 'center', color: '#64748B' }}>Loading queue…</td></tr>
              ) : queue.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '24px', textAlign: 'center', color: '#64748B' }}>
                    <CheckCircle2 size={20} style={{ verticalAlign: 'middle', marginRight: 8, color: '#2E7D32' }} />
                    No transactions awaiting bank verification.
                  </td>
                </tr>
              ) : queue.slice(0, 5).map((t) => (
                <tr key={t.id}>
                  <td style={{ fontWeight: 700, color: '#2D1557' }}>{t.transactionReference}</td>
                  <td style={{ fontWeight: 600 }}>{t.studentName}</td>
                  <td style={{ color: '#475569' }}>{t.scholarshipTitle}</td>
                  <td style={{ color: '#475569' }}>
                    {t.bankName || '—'}
                    {t.accountNumberMasked ? <span style={{ display: 'block', fontSize: '0.72rem', color: '#94A3B8' }}>{t.accountNumberMasked}</span> : null}
                  </td>
                  <td style={{ fontWeight: 800, color: '#0F172A' }}>{inr(t.amount)}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{t.ifscCode || '—'}</td>
                  <td>
                    <button
                      onClick={() => navigate('/transaction/queue')}
                      className="btn-table-action"
                    >
                      Review <ArrowRight size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default DisbursementDashboard;
