import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, User, CheckCircle2, XCircle, Trash2, RefreshCw, AlertCircle, GraduationCap, Users, DollarSign, FileText, ShieldCheck } from 'lucide-react';
import adminService from '../../../services/adminService';
import './UserManagement.css';

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [msg, setMsg] = useState('');

  const fetchFullProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getStudentFullProfile(id);
      setStudentData(res);
    } catch (err) {
      setError(err.message || 'Failed to load student profile details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchFullProfile();
    }
  }, [id]);

  const handleUpdateStatus = async (newStatus) => {
    let reason = '';
    if (newStatus === 'SUSPENDED' || newStatus === 'REJECTED') {
      reason = window.prompt(`Please enter a mandatory reason for changing student status to ${newStatus}:`);
      if (reason === null) return; // User cancelled prompt
      if (!reason || !reason.trim()) {
        alert(`A valid reason is required to change student status to ${newStatus}.`);
        return;
      }
    }

    try {
      await adminService.updateStudentStatus(id, newStatus, reason.trim());
      setMsg(`Student registration status updated to ${newStatus}`);
      fetchFullProfile();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to update student status.');
    }
  };

  const handleDeleteStudent = async () => {
    if (window.confirm(`Are you sure you want to delete student profile #${id}? Hard deletion is restricted if documents exist.`)) {
      try {
        await adminService.deleteStudent(id);
        alert('Student profile deleted successfully.');
        navigate('/admin/users');
      } catch (err) {
        alert(err.message || 'Failed to delete student.');
      }
    }
  };

  if (loading) {
    return (
      <div className="py-40 text-center text-muted">
        <RefreshCw className="animate-spin mb-12" size={24} color="#564468" />
        <p>Loading complete student details from database...</p>
      </div>
    );
  }

  if (error || !studentData) {
    return (
      <div className="py-30 text-center">
        <AlertCircle size={32} color="#DC2626" className="mb-8" />
        <p className="text-danger mb-12">{error || 'Student not found.'}</p>
        <button onClick={fetchFullProfile} className="btn-create-sch">Retry</button>
      </div>
    );
  }

  const {
    profile = {},
    accountStatus = 'ACTIVE',
    educationList = [],
    guardianList = [],
    financialDetails = {},
    documentList = [],
    verificationList = []
  } = studentData;

  const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || `Student #${id}`;

  return (
    <div className="user-detail-page animate-fade-in">
      <Link to="/admin/users" className="back-link-text">
        <ArrowLeft size={16} /> Back to Students Management
      </Link>

      {msg && <div className="auth-success-alert mb-16">{msg}</div>}

      {/* Profile Hero Header */}
      <div className="profile-hero-card">
        <div className="profile-hero-info">
          <div className="name-role-row">
            <h1 className="profile-user-name">{fullName}</h1>
            <span className="user-role-badge">STUDENT</span>
            <span className={`status-pill ${(profile.registrationStatus || 'DRAFT').toLowerCase()}`}>
              {profile.registrationStatus || 'DRAFT'}
            </span>
          </div>
          <p className="auth-subtitle">Student Profile ID: <strong>#{profile.id}</strong> • Account Status: <strong>{accountStatus}</strong></p>
        </div>

        {/* Admin Actions Bar */}
        <div className="profile-hero-actions">
          <button onClick={() => handleUpdateStatus('VERIFIED')} className="btn-decision-approve flex-items-center gap-4">
            <CheckCircle2 size={16} /> Approve Profile
          </button>
          <button onClick={() => handleUpdateStatus('REJECTED')} className="btn-decision-reject flex-items-center gap-4">
            <XCircle size={16} /> Reject
          </button>
          <button onClick={() => handleUpdateStatus('SUSPENDED')} className="btn-profile-edit">
            Suspend
          </button>
          <button onClick={handleDeleteStudent} className="btn-profile-edit danger flex-items-center gap-4" style={{ color: '#DC2626' }}>
            <Trash2 size={14} color="#DC2626" /> Delete Safely
          </button>
        </div>
      </div>

      {/* 1. PERSONAL INFORMATION */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <User size={18} color="#564468" /> Personal Information
        </h3>
        <div className="form-grid-3 mt-16">
          <div><span>Full Name:</span> <strong>{fullName}</strong></div>
          <div><span>Email:</span> <strong>{profile.email || 'N/A'}</strong></div>
          <div><span>Phone:</span> <strong>{profile.phone || 'N/A'}</strong></div>
          <div><span>Date of Birth:</span> <strong>{profile.dob || 'N/A'}</strong></div>
          <div><span>Gender:</span> <strong>{profile.gender || 'N/A'}</strong></div>
          <div><span>Aadhaar Number:</span> <strong>{profile.aadhaarNumber || 'N/A'} {profile.aadhaarVerified ? '(Verified)' : ''}</strong></div>
          <div><span>Address:</span> <strong>{profile.streetAddress ? `${profile.streetAddress}, ${profile.city}, ${profile.state} - ${profile.pinCode}` : 'N/A'}</strong></div>
          <div><span>Country:</span> <strong>{profile.country || 'India'}</strong></div>
          <div><span>Registration Status:</span> <strong>{profile.registrationStatus || 'DRAFT'}</strong></div>
        </div>
      </div>

      {/* 2. EDUCATION */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <GraduationCap size={18} color="#564468" /> Education Records ({educationList.length})
        </h3>
        {educationList.length === 0 ? (
          <p className="text-muted py-12">No education records uploaded by student.</p>
        ) : (
          <div className="table-card-wrapper mt-12">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Qualification</th>
                  <th>Institution</th>
                  <th>Board / University</th>
                  <th>Duration</th>
                  <th>CGPA / %</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {educationList.map((edu, idx) => (
                  <tr key={idx}>
                    <td><strong>{edu.qualification}</strong></td>
                    <td>{edu.institution}</td>
                    <td>{edu.boardUniversity}</td>
                    <td>{edu.fromYear} - {edu.toYear}</td>
                    <td><span className="score-percentage-pill">{edu.cgpaPercentage}</span></td>
                    <td>{edu.currentlyStudying ? 'Pursuing' : 'Completed'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. GUARDIANS */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <Users size={18} color="#564468" /> Parent / Guardian Details ({guardianList.length})
        </h3>
        {guardianList.length === 0 ? (
          <p className="text-muted py-12">No guardian details provided.</p>
        ) : (
          <div className="table-card-wrapper mt-12">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Relationship</th>
                  <th>Occupation</th>
                  <th>Employer</th>
                  <th>Annual Income</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {guardianList.map((g, idx) => (
                  <tr key={idx}>
                    <td><strong>{g.name}</strong></td>
                    <td>{g.relationship}</td>
                    <td>{g.occupation || 'N/A'}</td>
                    <td>{g.employer || 'N/A'}</td>
                    <td><strong>₹{g.annualIncome || 0}</strong></td>
                    <td>{g.phone || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. FINANCIAL */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <DollarSign size={18} color="#564468" /> Financial Information
        </h3>
        {!financialDetails ? (
          <p className="text-muted py-12">No financial details submitted.</p>
        ) : (
          <div className="form-grid-3 mt-16">
            <div><span>Funding Scenario:</span> <strong>{financialDetails.fundingScenario || 'NONE'}</strong></div>
            <div><span>Employment Status:</span> <strong>{financialDetails.studentEmploymentStatus || 'Unemployed'}</strong></div>
            <div><span>Student Income:</span> <strong>₹{financialDetails.studentAnnualIncome || 0}</strong></div>
            <div><span>Guardian Total Income:</span> <strong>₹{financialDetails.guardianTotalAnnualIncome || 0}</strong></div>
            <div><span>Total Family Income:</span> <strong className="text-purple">₹{financialDetails.totalFamilyIncome || 0}</strong></div>
            <div><span>Hardship Reason:</span> <strong>{financialDetails.hardshipReason || 'N/A'}</strong></div>
          </div>
        )}
      </div>

      {/* 5. DOCUMENTS */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <FileText size={18} color="#564468" /> Uploaded Documents ({documentList.length})
        </h3>
        {documentList.length === 0 ? (
          <p className="text-muted py-12">No documents uploaded.</p>
        ) : (
          <div className="table-card-wrapper mt-12">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Document Type</th>
                  <th>File Name</th>
                  <th>Upload Status</th>
                  <th>Uploader</th>
                </tr>
              </thead>
              <tbody>
                {documentList.map((doc, idx) => (
                  <tr key={idx}>
                    <td><strong>{doc.documentType}</strong></td>
                    <td>{doc.documentName}</td>
                    <td>
                      <span className={`status-pill ${doc.isUploaded ? 'verified' : 'draft'}`}>
                        {doc.isUploaded ? 'Uploaded' : 'Pending'}
                      </span>
                    </td>
                    <td>{doc.uploader || 'STUDENT'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 6. VERIFICATION */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <ShieldCheck size={18} color="#564468" /> Stage Verification Records ({verificationList.length})
        </h3>
        {verificationList.length === 0 ? (
          <p className="text-muted py-12">No verification records recorded yet for this student.</p>
        ) : (
          <div className="table-card-wrapper mt-12">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Verification Type</th>
                  <th>Status</th>
                  <th>Verified By</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {verificationList.map((ver, idx) => (
                  <tr key={idx}>
                    <td><strong>{ver.verificationStage}</strong></td>
                    <td>{ver.verificationType}</td>
                    <td>
                      <span className={`status-pill ${(ver.status || 'pending').toLowerCase()}`}>
                        {ver.status}
                      </span>
                    </td>
                    <td>{ver.verifiedBy || 'ADMIN'}</td>
                    <td>{ver.remarks || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDetail;
