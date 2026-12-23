import React, { useState, useEffect } from 'react';
import {
  ScrollText, Search, Filter, RefreshCw, ChevronLeft, ChevronRight, Clock, ShieldCheck, User
} from 'lucide-react';
import organizationAdminService from '../../services/organizationAdminService';

const OrganizationAuditLogs = () => {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');

  const pageSize = 10;

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await organizationAdminService.getAuditLogs();
      setLogs(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch Organization Admin Audit Logs.');
    } finally {
      setLoading(false);
    }
  };

  // Filter logs locally
  const filteredLogs = logs.filter((log) => {
    const q = search.trim().toLowerCase();
    const actor = log.actorEmail ? log.actorEmail.toLowerCase() : '';
    const action = log.action ? log.action.toLowerCase() : '';
    const entity = log.entityType ? log.entityType.toLowerCase() : '';
    const matchesSearch = !q || actor.contains(q) || action.contains(q) || entity.contains(q);

    const matchesAction = actionFilter === 'ALL' || (log.action && log.action.includes(actionFilter));
    return matchesSearch && matchesAction;
  });

  const totalItems = filteredLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const pagedLogs = filteredLogs.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="org-audit-logs-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Organization Governance Audit Logs</h1>
          <p className="page-subtitle">Immutable compliance records of all organization verification, status changes, and communications.</p>
        </div>
        <button onClick={fetchAuditLogs} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh Logs
        </button>
      </div>

      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* Controls Bar: Search & Action Filters */}
      <div className="dashboard-card mb-24">
        <div className="flex-between flex-wrap gap-16">
          <div className="input-field-wrapper flex-1" style={{ maxWidth: '400px' }}>
            <Search className="input-field-icon" size={18} />
            <input
              type="text"
              placeholder="Search user, action, entity..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="input-field-control"
              style={{ height: '42px', paddingLeft: '40px' }}
            />
          </div>

          <div className="flex-items-center gap-8">
            <Filter size={16} color="#64748b" />
            <span className="text-xs font-semibold text-slate-600">Action Filter:</span>
            {['ALL', 'APPROVED', 'REJECTED', 'REQUESTED', 'COMMUNICATION'].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => {
                  setActionFilter(filter);
                  setPage(1);
                }}
                className={`range-btn ${actionFilter === filter ? 'active' : ''}`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Audit Log Table */}
      <div className="dashboard-card">
        {loading ? (
          <div className="flex-center py-36">
            <RefreshCw className="animate-spin" size={24} color="#564468" />
            <span className="ml-10 font-semibold text-slate-600">Loading Audit Trail...</span>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User / Actor</th>
                    <th>Entity Type</th>
                    <th>Action Executed</th>
                    <th>Previous Status</th>
                    <th>New Status</th>
                    <th>Reason / Details</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedLogs.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-24 text-slate-500">
                        No audit records found matching search filters.
                      </td>
                    </tr>
                  ) : (
                    pagedLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="text-slate-500 text-xs flex-items-center gap-6">
                          <Clock size={14} color="#94a3b8" /> {log.timestampFormatted || 'Recently'}
                        </td>
                        <td className="font-semibold text-slate-800 flex-items-center gap-6">
                          <User size={14} color="#564468" /> {log.actorEmail}
                        </td>
                        <td className="text-slate-600 text-xs font-mono">{log.entityType} #{log.entityId}</td>
                        <td>
                          <span className="font-bold text-slate-700 text-xs bg-slate-100 px-8 py-2 rounded border border-slate-200">
                            {log.action}
                          </span>
                        </td>
                        <td className="text-slate-500 text-xs">{log.previousStatus || 'N/A'}</td>
                        <td>
                          <span className={`status-pill ${log.newStatus?.toLowerCase()}`}>
                            {log.newStatus}
                          </span>
                        </td>
                        <td className="text-slate-600 text-xs max-w-xs truncate">{log.reason || 'N/A'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex-between mt-20 pt-16 border-t border-slate-200">
              <span className="text-xs text-slate-500">
                Showing Page {page} of {totalPages} ({totalItems} total records capped at latest 50)
              </span>

              <div className="flex-items-center gap-8">
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="range-btn flex-items-center gap-4"
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <span className="text-xs font-bold text-slate-700 px-8">{page}</span>
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={page >= totalPages}
                  className="range-btn flex-items-center gap-4"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default OrganizationAuditLogs;
