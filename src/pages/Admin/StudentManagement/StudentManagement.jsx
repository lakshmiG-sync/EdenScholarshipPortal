import React, { useState, useEffect } from 'react';
import { 
  Users, ShieldCheck, Clock, CheckCircle2, AlertTriangle, Search, Filter, 
  Eye, X, FileText, User, GraduationCap, Award, Lock, ExternalLink 
} from 'lucide-react';
import adminService from '../../../services/adminService';
import './StudentManagement.css';

const StudentManagement = () => {
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal state (Read-Only)
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, listRes] = await Promise.all([
        adminService.getStudentManagementStats(),
        adminService.getStudentGovernanceList()
      ]);
      setStats(statsRes);
      setStudents(listRes || []);
    } catch (err) {
      console.error("Failed to load student governance data:", err);
      setError(err.message || "Failed to load student data.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetailModal = async (studentId) => {
    setModalLoading(true);
    try {
      const detail = await adminService.getStudentGovernanceDetail(studentId);
      setSelectedStudent(detail);
    } catch (err) {
      console.error("Failed to load student detail:", err);
      alert("Unable to load complete profile data.");
    } finally {
      setModalLoading(false);
    }
  };

  // Filter students by search term and status
  const filteredStudents = students.filter(s => {
    const matchesSearch = 
      !searchTerm ||
      s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.phone?.includes(searchTerm) ||
      s.aadhaarNumber?.includes(searchTerm);

    const matchesStatus = 
      statusFilter === 'ALL' || 
      s.verificationStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="student-gov-container">
      {/* Header Banner */}
      <div className="student-gov-header">
        <div className="header-title-block">
          <div className="gov-badge"><ShieldCheck size={16} /> Super Admin Governance</div>
          <h2>Student Directory & Governance Hub</h2>
          <p>Read-only oversight dashboard for registered applicants across all scholarship programs.</p>
        </div>
      </div>

      {error && (
        <div className="gov-alert-banner">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Cards Row */}
      <div className="gov-stats-grid">
        <div className="gov-stat-card primary">
          <div className="stat-icon-wrapper">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Total Registered Students</span>
            <span className="stat-value">{loading ? '...' : (stats?.totalRegisteredStudents || 0)}</span>
          </div>
        </div>

        <div className="gov-stat-card success">
          <div className="stat-icon-wrapper">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Aadhaar Verified</span>
            <span className="stat-value">{loading ? '...' : (stats?.aadhaarVerifiedCount || 0)}</span>
          </div>
        </div>

        <div className="gov-stat-card warning">
          <div className="stat-icon-wrapper">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Pending Verification</span>
            <span className="stat-value">{loading ? '...' : (stats?.pendingVerificationCount || 0)}</span>
          </div>
        </div>

        <div className="gov-stat-card info">
          <div className="stat-icon-wrapper">
            <ShieldCheck size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-label">Avg AI Confidence</span>
            <span className="stat-value">{loading ? '...' : `${stats?.averageAiScore || 92}%`}</span>
          </div>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="gov-controls-card">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by student name, email, phone, or Aadhaar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <Filter size={16} />
          <span>Status:</span>
          <button 
            className={`filter-btn ${statusFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            All
          </button>
          <button 
            className={`filter-btn ${statusFilter === 'VERIFIED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('VERIFIED')}
          >
            Verified
          </button>
          <button 
            className={`filter-btn ${statusFilter === 'PENDING' ? 'active' : ''}`}
            onClick={() => setStatusFilter('PENDING')}
          >
            Pending
          </button>
          <button 
            className={`filter-btn ${statusFilter === 'RECOMMENDED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('RECOMMENDED')}
          >
            Recommended
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="gov-table-card">
        <div className="table-header-info">
          <h3>Student Registrations ({filteredStudents.length})</h3>
          <span className="read-only-tag"><Lock size={12} /> Read-Only Governance View</span>
        </div>

        {loading ? (
          <div className="table-loading-spinner">Loading student records...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="no-records-box">No student records found matching your filters.</div>
        ) : (
          <div className="table-responsive">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Contact Info</th>
                  <th>Aadhaar Status</th>
                  <th>Verification Status</th>
                  <th>AI Score</th>
                  <th>Registered Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => (
                  <tr key={s.id}>
                    <td className="student-name-cell">
                      <div className="avatar-circle">{s.name?.charAt(0) || 'S'}</div>
                      <div>
                        <div className="student-name">{s.name}</div>
                        <div className="student-gender-dob">{s.gender || 'N/A'} • DOB: {s.dob || 'N/A'}</div>
                      </div>
                    </td>
                    <td>
                      <div className="contact-email">{s.email}</div>
                      <div className="contact-phone">{s.phone || 'N/A'}</div>
                    </td>
                    <td>
                      <span className={`badge-aadhaar ${s.aadhaarVerified ? 'verified' : 'unverified'}`}>
                        {s.aadhaarVerified ? 'Aadhaar Verified' : 'Aadhaar Pending'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge-status ${s.verificationStatus?.toLowerCase()}`}>
                        {s.verificationStatus || 'PENDING'}
                      </span>
                    </td>
                    <td>
                      <div className="ai-score-pill">
                        <span className="score-number">{s.aiVerificationScore || 90}%</span>
                        <div className="score-bar">
                          <div className="score-fill" style={{ width: `${s.aiVerificationScore || 90}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="date-cell">{s.registrationDate || 'N/A'}</td>
                    <td>
                      <button 
                        className="btn-view-profile"
                        onClick={() => handleOpenDetailModal(s.id)}
                      >
                        <Eye size={14} /> View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Read-Only Student Profile Modal */}
      {selectedStudent && (
        <div className="modal-backdrop" onClick={() => setSelectedStudent(null)}>
          <div className="modal-content-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-block">
                <User size={20} className="modal-title-icon" />
                <div>
                  <h3>{selectedStudent.name}</h3>
                  <span className="modal-subtitle">Student Registration Record (Read-Only)</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedStudent(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body-scrollable">
              {/* Modal Banner Tag */}
              <div className="read-only-banner">
                <Lock size={14} />
                <span>Super Admin Governance Access: Verification and edit actions are managed exclusively by Student Verification Admins.</span>
              </div>

              {/* Personal Info Section */}
              <div className="modal-section-card">
                <h4><User size={16} /> Personal Information</h4>
                <div className="info-grid">
                  <div className="info-item"><span className="label">Full Name</span><span className="value">{selectedStudent.name}</span></div>
                  <div className="info-item"><span className="label">Primary Email</span><span className="value">{selectedStudent.email}</span></div>
                  <div className="info-item"><span className="label">Mobile Phone</span><span className="value">{selectedStudent.phone || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Alternate Phone</span><span className="value">{selectedStudent.alternatePhone || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Aadhaar Number</span><span className="value">{selectedStudent.aadhaarNumber ? `•••• •••• ${selectedStudent.aadhaarNumber.slice(-4)}` : 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Date of Birth</span><span className="value">{selectedStudent.dob || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Gender</span><span className="value">{selectedStudent.gender || 'N/A'}</span></div>
                  <div className="info-item"><span className="label">Address</span><span className="value">{selectedStudent.address || 'N/A'}</span></div>
                </div>
              </div>

              {/* AI Scorecard & Audit History */}
              <div className="modal-section-card">
                <h4><ShieldCheck size={16} /> Verification Audit History</h4>
                <div className="audit-timeline">
                  {selectedStudent.verificationHistory?.length > 0 ? (
                    selectedStudent.verificationHistory.map((item, idx) => (
                      <div key={idx} className="timeline-item">
                        <div className="timeline-badge"></div>
                        <div className="timeline-details">
                          <span className="timeline-stage">{item.stage}</span>
                          <span className={`timeline-status ${item.status?.toLowerCase()}`}>{item.status}</span>
                          <p className="timeline-remarks">{item.remarks}</p>
                          <span className="timeline-date">{item.verifiedAt} • By {item.verifiedBy}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-history-text">No prior manual verification history recorded. Initial registration score assigned by automated compliance engine.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-close-modal" onClick={() => setSelectedStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;
