import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, RefreshCw, AlertCircle, User } from 'lucide-react';
import adminService from '../../../services/adminService';
import './UserManagement.css';

const UserManagement = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getUsersList();
      setUsers(res || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch users from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(u => {
    const statusMatch = statusFilter === 'All Status' || (u.status && u.status.toLowerCase() === statusFilter.toLowerCase());
    const nameMatch = (u.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const emailMatch = (u.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    return statusMatch && (nameMatch || emailMatch);
  });

  return (
    <div className="user-management-page animate-fade-in">
      <div className="comm-subpage-header">
        <div>
          <h1 className="comm-subpage-title">Students Management</h1>
          <p className="comm-subpage-subtitle">View and manage registered student profiles in the system database.</p>
        </div>
      </div>

      {/* Search & Filters Row */}
      <div className="comm-apps-controls-panel">
        <div className="tabs-search-row">
          <div className="mini-search-box flex-1">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search students by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="dropdown-filters-group">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="mini-select-filter"
            >
              <option>All Status</option>
              <option>DRAFT</option>
              <option>SUBMITTED</option>
              <option>UNDER_REVIEW</option>
              <option>VERIFIED</option>
              <option>REJECTED</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-40 text-center text-muted">
          <RefreshCw className="animate-spin mb-12" size={24} color="#564468" />
          <p>Loading students from database...</p>
        </div>
      ) : error ? (
        <div className="py-30 text-center">
          <AlertCircle size={32} color="#DC2626" className="mb-8" />
          <p className="text-danger mb-12">{error}</p>
          <button onClick={fetchUsers} className="btn-create-sch">Retry</button>
        </div>
      ) : (
        /* Users Data Table */
        <div className="table-card-wrapper">
          <table className="comm-data-table">
            <thead>
              <tr>
                <th>STUDENT ID</th>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>STATUS</th>
                <th>JOINED DATE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-20 text-muted">
                    No matching students found in database.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td><strong>STU-{u.studentId || u.id}</strong></td>
                    <td>
                      <div className="flex-items-center gap-8">
                        <User size={16} color="#564468" />
                        <span>{u.name}</span>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`status-pill ${(u.status || 'draft').toLowerCase()}`}>
                        {u.status || 'DRAFT'}
                      </span>
                    </td>
                    <td>{u.joinedDate || 'N/A'}</td>
                    <td>
                      <div className="table-actions-row flex-gap-8">
                        <button onClick={() => navigate(`/admin/users/${u.id}`)} className="icon-action-btn" title="View Student Details">
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="table-pagination-footer">
            <span>Showing {filteredUsers.length} of {users.length} registered students</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
