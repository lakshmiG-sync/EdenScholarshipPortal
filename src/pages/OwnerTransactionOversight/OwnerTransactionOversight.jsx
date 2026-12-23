import React, { useState, useEffect } from 'react';
import {
  CreditCard, DollarSign, ShieldCheck, Clock, CheckCircle2,
  AlertTriangle, RefreshCw
} from 'lucide-react';
import organizationService from '../../services/organizationService';

const inr = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const OwnerTransactionOversight = () => {
  const [loading, setLoading] = useState(true);
  const [oversight, setOversight] = useState(null);
  const [managerMembers, setManagerMembers] = useState([]);

  useEffect(() => {
    fetchTransactionData();
  }, []);

  const fetchTransactionData = async () => {
    setLoading(true);
    try {
      const [oversightData, membersData] = await Promise.allSettled([
        organizationService.getTransactionOversight(),
        organizationService.getMembers()
      ]);

      if (oversightData.status === 'fulfilled' && oversightData.value) setOversight(oversightData.value);
      if (membersData.status === 'fulfilled' && Array.isArray(membersData.value)) {
        setManagerMembers(membersData.value.filter(m => m.role === 'TRANSACTION_MANAGER'));
      }
    } catch (err) {
      console.error('Failed to load transaction oversight data:', err);
    } finally {
      setLoading(false);
    }
  };

  const transactions = Array.isArray(oversight?.transactions) ? oversight.transactions : [];
  const batches = Array.isArray(oversight?.batches) ? oversight.batches : [];

  const completed = Number(oversight?.completed ?? 0);
  const pending = Number(oversight?.pendingBankVerification ?? 0);
  const processing = Number(oversight?.processing ?? 0);
  const failed = Number(oversight?.failed ?? 0);
  const onHold = Number(oversight?.onHold ?? 0);
  const totalApproved = Number(oversight?.approved ?? 0);
  const totalDisbursed = Number(oversight?.totalDisbursedAmount ?? 0);

  return (
    <div className="p-24 animate-fade-in" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple)', margin: 0 }}>
            Financial &amp; Transaction Oversight
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Executive financial monitoring of scholarship disbursements, bank transfer statuses, and disbursement officer activity.
          </p>
        </div>

        <button
          onClick={fetchTransactionData}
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
          Refresh Financial Data
        </button>
      </div>

      {/* Role Restriction Banner */}
      <div style={{
        background: '#FAF5FF',
        border: '1px solid #E9D5FF',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px'
      }}>
        <ShieldCheck size={24} color="#7E22CE" style={{ flexShrink: 0 }} />
        <div>
          <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#6B21A8' }}>
            Organization Owner Financial Governance View
          </h4>
          <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: '#581C87' }}>
            As Organization Owner, you monitor overall fund allocation and disbursement execution. Operational fund processing, bank file generation, and payment triggers are restricted to authorized Transaction Managers.
          </p>
        </div>
      </div>

      {/* Financial Oversight KPI Cards — live from /owner/transaction-oversight */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>TOTAL DISBURSED</span>
            <DollarSign size={20} color="#564468" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--bg-dark-purple)', marginTop: '8px' }}>
            {loading ? '…' : inr(totalDisbursed)}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Completed transfers to student bank accounts</span>
        </div>

        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase' }}>COMPLETED TRANSFERS</span>
            <CheckCircle2 size={20} color="#059669" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#047857', marginTop: '8px' }}>
            {loading ? '…' : completed}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Transactions completed</span>
        </div>

        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase' }}>IN FLIGHT</span>
            <Clock size={20} color="#D97706" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#B45309', marginTop: '8px' }}>
            {loading ? '…' : pending + processing + totalApproved}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Pending verification, approved or processing</span>
        </div>

        <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#DC2626', textTransform: 'uppercase' }}>EXCEPTIONS</span>
            <AlertTriangle size={20} color="#DC2626" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#B91C1C', marginTop: '8px' }}>
            {loading ? '…' : failed + onHold}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Failed or on-hold transactions</span>
        </div>
      </div>

      {/* Transactions Table — real rows from the transactions table */}
      <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px', boxShadow: 'var(--shadow-sm)', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--bg-dark-purple)', marginBottom: '16px' }}>
          Recent Transactions
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #F3F4F6', textAlign: 'left', color: '#6B7280', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>Reference</th>
                <th style={{ padding: '12px 16px' }}>Student</th>
                <th style={{ padding: '12px 16px' }}>Scholarship</th>
                <th style={{ padding: '12px 16px' }}>Amount</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 16px' }}>UTR</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{ padding: '20px 16px', color: '#6B7280' }}>Loading transactions…</td></tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '20px 16px', color: '#6B7280' }}>
                    No disbursement transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.slice(0, 10).map((t) => {
                  const st = String(t.status || '').toUpperCase();
                  const color = st === 'COMPLETED' ? '#059669' : st === 'FAILED' ? '#DC2626' : '#D97706';
                  const bg = st === 'COMPLETED' ? '#DEF7EC' : st === 'FAILED' ? '#FEE2E2' : '#FEF3C7';
                  return (
                    <tr key={t.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>{t.transactionReference}</td>
                      <td style={{ padding: '14px 16px', color: '#4B5563', fontWeight: 600 }}>{t.studentName}</td>
                      <td style={{ padding: '14px 16px', color: '#4B5563' }}>{t.scholarshipTitle}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 700 }}>{inr(t.amount)}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ backgroundColor: bg, color, padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700 }}>
                          ● {st.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', fontFamily: 'monospace', fontSize: '0.78rem', color: '#6B7280' }}>{t.utrNumber || '—'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Manager Team Table — from org members roster */}
      <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '24px', boxShadow: 'var(--shadow-sm)', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--bg-dark-purple)', marginBottom: '16px' }}>
          Transaction Manager Team
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #F3F4F6', textAlign: 'left', color: '#6B7280', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>Manager Name</th>
                <th style={{ padding: '12px 16px' }}>Email</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 16px' }}>Batches</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4" style={{ padding: '20px 16px', color: '#6B7280' }}>Loading team roster…</td></tr>
              ) : managerMembers.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '20px 16px', color: '#6B7280' }}>
                    No transaction managers yet. Invite one from the Members page.
                  </td>
                </tr>
              ) : (
                managerMembers.map((m) => (
                  <tr key={m.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                    <td style={{ padding: '16px', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>
                      {[m.firstName, m.lastName].filter(Boolean).join(' ') || m.email}
                    </td>
                    <td style={{ padding: '16px', color: '#6B7280' }}>{m.email}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ backgroundColor: m.status === 'ACTIVE' ? '#DEF7EC' : '#F3F4F6', color: m.status === 'ACTIVE' ? '#03543F' : '#6B7280', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700 }}>
                        ● {m.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td style={{ padding: '16px', fontWeight: 700, color: '#2563EB' }}>{batches.length}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Method Note */}
      <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '20px 24px', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '14px' }}>
        <CreditCard size={22} color="#2563EB" style={{ flexShrink: 0 }} />
        <div>
          <strong style={{ fontSize: '0.9rem', color: 'var(--bg-dark-purple)' }}>Direct Bank Transfer (DBT)</strong>
          <p style={{ fontSize: '0.78rem', color: '#6B7280', margin: '2px 0 0' }}>
            All disbursements execute as verified bank-account transfers with per-transaction UTR audit records.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OwnerTransactionOversight;
