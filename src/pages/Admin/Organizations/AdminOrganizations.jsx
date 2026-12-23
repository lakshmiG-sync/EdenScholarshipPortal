import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, RefreshCw, AlertCircle, CheckCircle2, XCircle, Eye } from 'lucide-react';
import adminService from '../../../services/adminService';
import './AdminOrganizations.css';

const AdminOrganizations = () => {
  const navigate = useNavigate();
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('All Status');

  const fetchOrganizations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getOrganizationsList();
      setOrganizations(res || []);
    } catch (err) {
      setError(err.message || 'Failed to load organization accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const handleOpenDetail = (id) => {
    navigate(`/admin/organizations/${id}`);
  };

  const handleUpdateVerification = async (e, orgId, status) => {
    e.stopPropagation(); // Prevent row click navigation
    try {
      await adminService.updateOrganizationVerification(orgId, status);
      setOrganizations(organizations.map(c => c.id === orgId ? { ...c, verificationStatus: status } : c));
    } catch (err) {
      alert(err.message || 'Failed to update organization verification status.');
    }
  };

  const filteredOrganizations = organizations.filter(c => {
    const matchesFilter = verificationFilter === 'All Status' || (c.verificationStatus && c.verificationStatus.toUpperCase() === verificationFilter.toUpperCase());
    const matchesSearch = (c.organizationName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (c.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (c.registrationNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (c.organizationName || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="admin-orgs-page animate-fade-in">
      <div className="comm-subpage-header">
        <div>
          <h1 className="comm-subpage-title">Organization Management</h1>
          <p className="comm-subpage-subtitle">Inspect registered scholarship provider organizations, contact details, governing documents, and verify accreditations.</p>
        </div>
      </div>

      <div className="comm-apps-controls-panel">
        <div className="tabs-search-row">
          <div className="mini-search-box flex-1">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search organisations by name, email, registration number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="dropdown-filters-group">
            <select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value)}
              className="mini-select-filter"
            >
              <option>All Status</option>
              <option>PENDING</option>
              <option>VERIFIED</option>
              <option>REJECTED</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-40 text-center text-muted">
          <RefreshCw className="animate-spin mb-12" size={24} color="#564468" />
          <p>Loading organizations from database...</p>
        </div>
      ) : error ? (
        <div className="py-30 text-center">
          <AlertCircle size={32} color="#DC2626" className="mb-8" />
          <p className="text-danger mb-12">{error}</p>
          <button onClick={fetchOrganizations} className="btn-create-sch">Retry</button>
        </div>
      ) : (
        <div className="table-card-wrapper">
          <table className="comm-data-table">
            <thead>
              <tr>
                <th>ORGANISATION</th>
                <th>TYPE</th>
                <th>OFFICIAL EMAIL</th>
                <th>REGISTRATION NO</th>
                <th>VERIFICATION STATUS</th>
                <th>REGISTERED DATE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrganizations.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-20 text-muted">
                    No matching organisation accounts found in database.
                  </td>
                </tr>
              ) : (
                filteredOrganizations.map((c) => (
                  <tr key={c.id} onClick={() => handleOpenDetail(c.id)} className="cursor-pointer">
                    <td>
                      <div>
                        <strong className="text-purple hover:underline">{c.organizationName}</strong>
                        <span className="sub-text-id block">{c.organizationName}</span>
                      </div>
                    </td>
                    <td>{c.organizationType || 'Educational Institution'}</td>
                    <td>{c.email}</td>
                    <td><strong>{c.registrationNumber || c.employeeId}</strong></td>
                    <td>
                      <span className={`status-pill ${(c.verificationStatus || 'pending').toLowerCase()}`}>
                        {c.verificationStatus || 'PENDING'}
                      </span>
                    </td>
                    <td>{c.joinedDate || 'N/A'}</td>
                    <td>
                      <div className="flex-items-center gap-8">
                        <button
                          onClick={() => handleOpenDetail(c.id)}
                          className="icon-action-btn"
                          title="View Complete Organisation Details Page"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={(e) => handleUpdateVerification(e, c.id, 'VERIFIED')}
                          className="icon-action-btn text-green"
                          title="Approve Organisation"
                        >
                          <CheckCircle2 size={16} color="#10B981" />
                        </button>
                        <button
                          onClick={(e) => handleUpdateVerification(e, c.id, 'REJECTED')}
                          className="icon-action-btn danger"
                          title="Reject Organisation"
                        >
                          <XCircle size={16} color="#DC2626" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="table-pagination-footer">
            <span>Showing {filteredOrganizations.length} of {organizations.length} organizations</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrganizations;
