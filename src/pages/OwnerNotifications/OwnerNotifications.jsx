import React, { useState, useEffect } from 'react';
import { Bell, ShieldCheck, UserPlus, Award, CheckCircle2, Info, Check, RefreshCw } from 'lucide-react';
import organizationService from '../../services/organizationService';

const OwnerNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await organizationService.getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await organizationService.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await organizationService.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all notifications read:', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filtered = notifications.filter(n => {
    const cat = String(n.category || '').toUpperCase();
    if (filter === 'UNREAD') return !n.isRead;
    if (filter === 'VERIFICATION') return cat === 'VERIFICATION';
    if (filter === 'TRANSACTION') return cat === 'TRANSACTION';
    if (filter === 'APPLICATION') return cat === 'APPLICATION';
    return true;
  });

  return (
    <div className="p-24 animate-fade-in" style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* HEADER BANNER */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple, #564468)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            System Notifications {unreadCount > 0 && <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#FFFFFF', backgroundColor: '#EF4444', padding: '2px 8px', borderRadius: '12px' }}>{unreadCount} UNREAD</span>}
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted, #7E7687)', marginTop: '4px' }}>
            Real-time alerts regarding team actions, invitation status, and organization activity.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border-purple, #D5C9DE)', background: '#FFFFFF', color: 'var(--bg-dark-purple, #564468)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
            >
              <Check size={14} /> Mark All Read
            </button>
          )}

          <button
            onClick={loadNotifications}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border-color, #E6DFD5)', background: '#FFFFFF', color: 'var(--text-body, #4A4252)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* FILTER TABS */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['ALL', 'UNREAD', 'VERIFICATION', 'TRANSACTION', 'APPLICATION'].map(t => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            style={{
              padding: '6px 14px',
              fontSize: '0.78rem',
              fontWeight: 700,
              borderRadius: '8px',
              border: '1px solid ' + (filter === t ? '#564468' : '#E6DFD5'),
              backgroundColor: filter === t ? '#564468' : '#FFFFFF',
              color: filter === t ? '#FFFFFF' : '#4A4252',
              cursor: 'pointer'
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* NOTIFICATIONS FEED */}
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E6DFD5' }}>
          <p style={{ fontSize: '0.85rem', color: '#7E7687', margin: 0 }}>Loading notifications...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E6DFD5' }}>
          <Bell size={32} color="#94A3B8" style={{ marginBottom: '8px' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#334155', margin: 0 }}>You're all caught up.</h3>
          <p style={{ fontSize: '0.8rem', color: '#7E7687', margin: '4px 0 0' }}>No notifications found matching the selected filter.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map(n => (
            <div
              key={n.id}
              onClick={() => !n.isRead && handleMarkRead(n.id)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
                padding: '16px',
                background: n.isRead ? '#FFFFFF' : '#F4EEF8',
                border: `1px solid ${n.isRead ? 'var(--border-color, #E6DFD5)' : '#D5C9DE'}`,
                borderRadius: '12px',
                cursor: n.isRead ? 'default' : 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: String(n.category || '').toUpperCase() === 'TRANSACTION' ? '#DCFCE7' : String(n.category || '').toUpperCase() === 'VERIFICATION' ? '#EFE6F5' : '#E0E7FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {String(n.category || '').toUpperCase() === 'TRANSACTION' ? <Award size={18} color="#15803D" /> : String(n.category || '').toUpperCase() === 'VERIFICATION' ? <UserPlus size={18} color="#564468" /> : <Bell size={18} color="#4338CA" />}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 700, color: 'var(--bg-dark-purple, #564468)' }}>
                    {n.title} {!n.isRead && <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EF4444', display: 'inline-block', marginLeft: '6px' }} />}
                  </h4>
                  <span style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>{n.formattedDate || n.createdAt}</span>
                </div>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#4B5563' }}>{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default OwnerNotifications;
