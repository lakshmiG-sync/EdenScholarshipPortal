import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, AlertCircle, ShieldAlert } from 'lucide-react';
import adminService from '../../../services/adminService';
import './AuditLogs.css';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchAuditLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getAuditLogsList();
      setLogs(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load system audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const filteredLogs = logs.filter(l =>
    (l.actorEmail || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.action || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.entityType || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.reason || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="audit-logs-page animate-fade-in">
      <div className="comm-subpage-header">
        <div>
          <h1 className="comm-subpage-title">Operational Audit Trail</h1>
          <p className="comm-subpage-subtitle">Complete chronological record of all administrative operations, status changes, and authentication events.</p>
        </div>
      </div>

      <div className="comm-apps-controls-panel">
        <div className="mini-search-box w-full">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search audit logs by actor email, action, entity type or reason..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="py-40 text-center text-muted">
          <RefreshCw className="animate-spin mb-12 mx-auto" size={24} color="#564468" />
          <p>Loading operational audit logs from database...</p>
        </div>
      ) : error ? (
        <div className="py-30 text-center">
          <AlertCircle size={32} color="#DC2626" className="mb-8 mx-auto" />
          <p className="text-danger mb-12">{error}</p>
          <button onClick={fetchAuditLogs} className="btn-create-sch">Retry</button>
        </div>
      ) : (
        <div className="table-card-wrapper">
          <table className="comm-data-table">
            <thead>
              <tr>
                <th>LOG ID</th>
                <th>ACTOR EMAIL</th>
                <th>ACTION</th>
                <th>ENTITY TYPE & ID</th>
                <th>STATUS TRANSITION</th>
                <th>REASON</th>
                <th>TIMESTAMP</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-20 text-muted">
                    No operational audit logs recorded yet.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((l) => (
                  <tr key={l.id}>
                    <td><strong>#LOG-{l.id}</strong></td>
                    <td>
                      <span className="text-purple font-medium">{l.actorEmail}</span>
                    </td>
                    <td><strong>{l.action}</strong></td>
                    <td>
                      <div>
                        <strong>{l.entityType}</strong>
                        {l.entityId && <span className="sub-text-id block">ID: #{l.entityId}</span>}
                      </div>
                    </td>
                    <td>
                      {l.previousStatus || l.newStatus ? (
                        <div className="flex-items-center gap-6">
                          <span className="sub-text-id">{l.previousStatus || 'N/A'}</span>
                          <span>→</span>
                          <span className="status-pill completed">{l.newStatus || 'N/A'}</span>
                        </div>
                      ) : (
                        <span className="sub-text-id">N/A</span>
                      )}
                    </td>
                    <td>
                      <span style={{ fontSize: '0.85rem' }}>{l.reason || 'N/A'}</span>
                    </td>
                    <td>{l.timestampFormatted}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="table-pagination-footer">
            <span>Showing {filteredLogs.length} of {logs.length} audit log entries</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
