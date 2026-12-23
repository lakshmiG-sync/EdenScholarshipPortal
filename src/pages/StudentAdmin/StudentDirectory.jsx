import React, { useState, useEffect } from 'react';
import {
  Users, Search, Filter, RefreshCw, Eye, X, CheckCircle2, ShieldCheck, Mail, Phone, Calendar, MapPin, FileText, ScrollText, User
} from 'lucide-react';
import studentAdminService from '../../services/studentAdminService';

const StudentDirectory = () => {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const pageSize = 10;

  useEffect(() => {
    fetchDirectory();
  }, [search, statusFilter, page]);

  const fetchDirectory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentAdminService.getStudentsDirectory(search, statusFilter, page, pageSize);
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to fetch Student Directory.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetails = async (id) => {
    setSelectedStudentId(id);
    setDetailsLoading(true);
    try {
      const res = await studentAdminService.getStudentDetails(id);
      setStudentDetails(res);
    } catch (err) {
      alert(err.message || 'Failed to load student details.');
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="student-directory-container animate-fade-in">
      {/* Header */}
      <div className="flex-between mb-24">
        <div>
          <h1 className="page-main-title">Students Directory</h1>
          <p className="page-subtitle">Read-only directory of all registered students across the EDEN Scholarship Platform.</p>
        </div>
        <button onClick={fetchDirectory} className="btn-secondary-sm flex-items-center gap-6">
          <RefreshCw size={14} /> Refresh Directory
        </button>
      </div>

      {error && <div className="auth-error-alert mb-16">{error}</div>}

      {/* Controls Bar: Search & Status Filters */}
      <div className="dashboard-card mb-24">
        <div className="flex-between flex-wrap gap-16">
          <div className="input-field-wrapper flex-1" style={{ maxWidth: '400px' }}>
            <Search className="input-field-icon" size={18} />
            <input
              type="text"
              placeholder="Search by student name, ID, email, Aadhaar..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="input-field-control"
            />
          </div>

          <div className="flex-items-center gap-8">
            <Filter size={16} color="#64748b" />
            <span className="text-xs font-semibold text-slate-600">Filter Status:</span>
            {['ALL', 'VERIFIED', 'PENDING', 'REJECTED', 'SUSPENDED'].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => {
                  setStatusFilter(filter);
                  setPage(1);
                }}
                className={`range-btn ${statusFilter === filter ? 'active' : ''}`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="dashboard-card">
        {loading ? (
          <div className="flex-center py-36">
            <RefreshCw className="animate-spin" size={24} color="#564468" />
            <span className="ml-10 font-semibold text-slate-600">Loading Students...</span>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Student ID</th>
                  <th>Email Address</th>
                  <th>Masked Aadhaar</th>
                  <th>Aadhaar Status</th>
                  <th>Status</th>
                  <th>Governance Details</th>
                </tr>
              </thead>
              <tbody>
                {data?.students?.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-24 text-slate-500">
                      No student records found matching search filters.
                    </td>
                  </tr>
                ) : (
                  data?.students?.map((s) => (
                    <tr key={s.id}>
                      <td className="font-semibold text-slate-800">{s.studentName}</td>
                      <td className="text-slate-600 text-xs font-mono">{s.studentIdCode}</td>
                      <td className="text-slate-600">{s.email}</td>
                      <td className="text-slate-600 text-xs font-mono">{s.maskedAadhaar}</td>
                      <td>
                        <span className={`status-pill ${s.aadhaarStatus === 'VERIFIED' ? 'approved' : 'pending'}`}>
                          {s.aadhaarStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`status-pill ${s.registrationStatus?.toLowerCase()}`}>
                          {s.registrationStatus}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(s.id)}
                          className="btn-table-action flex-items-center gap-4"
                        >
                          <Eye size={14} /> View Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Read-Only Details Modal */}
      {selectedStudentId && (
        <div className="dev-otp-modal-backdrop animate-fade-in">
          <div className="dev-otp-modal-card" style={{ maxWidth: '680px', width: '90%' }}>
            <div className="dev-otp-header flex-between mb-16">
              <div className="flex-items-center gap-8 text-purple">
                <User size={20} color="#564468" />
                <h3 className="card-sub-title mb-0" style={{ fontSize: '1.1rem' }}>Student Profile Governance Details</h3>
              </div>
              <button type="button" onClick={() => { setSelectedStudentId(null); setStudentDetails(null); }} className="icon-action-btn">
                <X size={18} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex-center py-24">
                <RefreshCw className="animate-spin" size={20} color="#564468" />
                <span className="ml-8 text-xs font-semibold text-slate-600">Loading Student Details...</span>
              </div>
            ) : studentDetails && (
              <div className="space-y-16 text-xs max-h-96 overflow-y-auto pr-8">
                {/* Personal Information */}
                <div className="p-14 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="flex-between mb-8">
                    <h4 className="font-bold text-slate-800 text-sm">{studentDetails.studentName}</h4>
                    <span className={`status-pill ${studentDetails.registrationStatus?.toLowerCase()}`}>
                      {studentDetails.registrationStatus}
                    </span>
                  </div>
                  <div className="grid-2-cols gap-8 text-slate-600">
                    <div><strong>Student ID:</strong> {studentDetails.studentIdCode}</div>
                    <div><strong>Email:</strong> {studentDetails.email}</div>
                    <div><strong>Phone:</strong> {studentDetails.phone}</div>
                    <div><strong>DOB / Gender:</strong> {studentDetails.dob} ({studentDetails.gender})</div>
                    <div><strong>Address:</strong> {studentDetails.fullAddress}</div>
                    <div><strong>Registration Date:</strong> {studentDetails.registrationDate}</div>
                  </div>
                </div>

                {/* Aadhaar Identity Verification */}
                <div className="p-14 bg-purple-light border border-purple-200 rounded-lg flex-between">
                  <div>
                    <span className="font-bold text-slate-800 block mb-2">Aadhaar Identity Verification</span>
                    <span className="text-slate-600 font-mono">Aadhaar: {studentDetails.maskedAadhaar}</span>
                  </div>
                  <span className={`status-pill ${studentDetails.aadhaarVerified ? 'approved' : 'pending'}`}>
                    {studentDetails.aadhaarVerified ? 'AADHAAR VERIFIED' : 'UNVERIFIED'}
                  </span>
                </div>

                {/* Uploaded Documents */}
                <div>
                  <h4 className="font-bold text-slate-700 mb-8 flex-items-center gap-6">
                    <FileText size={14} color="#564468" /> Uploaded Governance Documents
                  </h4>
                  <div className="space-y-6">
                    {studentDetails.uploadedDocuments?.map((doc, idx) => (
                      <div key={idx} className="p-8 border border-slate-200 rounded bg-white flex-between">
                        <span className="font-semibold text-slate-800">{doc.documentName}</span>
                        <div className="flex-items-center gap-8">
                          <span className="text-slate-400 text-xs">{doc.uploadedDate}</span>
                          <span className="status-pill approved">{doc.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audit Trail */}
                <div>
                  <h4 className="font-bold text-slate-700 mb-8 flex-items-center gap-6">
                    <ScrollText size={14} color="#564468" /> Student Audit History
                  </h4>
                  <div className="space-y-6">
                    {studentDetails.auditTrail?.length === 0 ? (
                      <p className="text-slate-400 text-xs">No audit events recorded.</p>
                    ) : (
                      studentDetails.auditTrail?.map((log, idx) => (
                        <div key={idx} className="p-8 border border-slate-200 rounded bg-slate-50 flex-between">
                          <div>
                            <span className="font-bold text-slate-800 block">{log.action}</span>
                            <span className="text-slate-500 text-xs">{log.reason || 'Operation executed.'}</span>
                          </div>
                          <span className="text-slate-400 text-xs font-mono">{log.timestampFormatted || 'Recently'}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex-end mt-16 pt-12 border-t border-slate-200">
              <button type="button" onClick={() => { setSelectedStudentId(null); setStudentDetails(null); }} className="btn-secondary-sm">
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDirectory;
