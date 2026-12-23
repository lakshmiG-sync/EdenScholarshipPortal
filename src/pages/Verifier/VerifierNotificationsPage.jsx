import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Clock, ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';
import organizationService from '../../services/organizationService';

/**
 * Verifier notifications — persistent, DB-backed notifications for the
 * authenticated user (direct + organization-wide), via notification-service.
 */
const VerifierNotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    organizationService.getNotifications()
      .then(data => setNotifications(Array.isArray(data) ? data : []))
      .catch(err => setError(err?.response?.data?.message || 'Failed to load notifications.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markRead = async (id) => {
    try {
      await organizationService.markNotificationRead(id);
      setNotifications(ns => ns.map(n => (n.id === id ? { ...n, isRead: true, read: true } : n)));
    } catch {
      /* best-effort */
    }
  };

  const markAll = async () => {
    try {
      await organizationService.markAllNotificationsRead();
      setNotifications(ns => ns.map(n => ({ ...n, isRead: true, read: true })));
    } catch {
      /* best-effort */
    }
  };

  const isUnread = (n) => n.isRead === false || n.read === false;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFFFFF', padding: '24px', borderRadius: '16px', border: '1px solid #E6DFD5', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '12px', backgroundColor: '#F4EEF8', color: '#564468', borderRadius: '12px' }}>
            <Bell size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#564468', margin: 0 }}>Verification Alerts & Notifications</h1>
            <p style={{ fontSize: '0.82rem', color: '#7E7687', margin: '2px 0 0 0' }}>Persistent notifications from the platform — assignments, audit results and system notices.</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={load} className="btn-disbursement-secondary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <RefreshCw size={16} /> Refresh
          </button>
          <button onClick={markAll} className="btn-disbursement-secondary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} /> Mark all read
          </button>
        </div>
      </div>

      {loading && <div style={{ padding: 24, color: '#7E7687' }}>Loading notifications…</div>}
      {error && (
        <div style={{ padding: 24, display: 'flex', alignItems: 'center', gap: 8, color: '#B91C1C', backgroundColor: '#FEF2F2', borderRadius: 12, border: '1px solid #FECACA' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {!loading && !error && notifications.length === 0 && (
        <div style={{ padding: 24, backgroundColor: '#FFFFFF', borderRadius: 16, border: '1px solid #E6DFD5', color: '#7E7687' }}>
          No notifications yet. Platform alerts will appear here.
        </div>
      )}

      {/* NOTIFICATIONS LIST */}
      {!loading && !error && notifications.length > 0 && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6DFD5', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
          {notifications.map((item, idx) => (
            <div key={item.id || idx}
              onClick={() => isUnread(item) && markRead(item.id)}
              style={{
                padding: '20px', display: 'flex', alignItems: 'flex-start', gap: '16px',
                borderBottom: idx !== notifications.length - 1 ? '1px solid #F3F4F6' : 'none',
                cursor: isUnread(item) ? 'pointer' : 'default',
                backgroundColor: isUnread(item) ? '#FBF8FE' : 'transparent'
              }}>
              <div style={{
                padding: '10px', borderRadius: '10px',
                backgroundColor: item.severity === 'ERROR' ? '#FEE2E2' : item.severity === 'SUCCESS' ? '#D1FAE5' : '#F4EEF8',
                color: item.severity === 'ERROR' ? '#991B1B' : item.severity === 'SUCCESS' ? '#065F46' : '#564468'
              }}>
                <ShieldCheck size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: 8 }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1F2937', margin: 0 }}>
                    {item.title}
                    {isUnread(item) && <span style={{ marginLeft: 8, width: 8, height: 8, borderRadius: 9999, backgroundColor: '#7C3AED', display: 'inline-block' }} />}
                  </h4>
                  <span style={{ fontSize: '0.72rem', color: '#9CA3AF', display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    <Clock size={12} /> {item.category || 'SYSTEM'}
                  </span>
                </div>
                <p style={{ fontSize: '0.8rem', color: '#4B5563', margin: 0 }}>{item.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VerifierNotificationsPage;
