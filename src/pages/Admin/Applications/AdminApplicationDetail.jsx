import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, RefreshCw, AlertCircle, User, GraduationCap, FileText, ShieldCheck } from 'lucide-react';
import adminService from '../../../services/adminService';
import './AdminApplications.css';

const AdminApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [msg, setMsg] = useState('');

  const fetchApplicationDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getStudentFullProfile(id);
      setStudentData(res);
    } catch (err) {
      setError(err.message || 'Failed to load application details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchApplicationDetail();
    }
  }, [id]);

  const handleUpdateStatus = async (newStatus) => {
    try {
      await adminService.updateApplicationStatus(id, newStatus);
      setMsg(`Application registration status updated to ${newStatus}`);
      fetchApplicationDetail();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to update application status.');
    }
  };

  if (loading) {
    return (
      <div className="py-40 text-center text-muted">
        <RefreshCw className="animate-spin mb-12" size={24} color="#564468" />
        <p>Loading application details from database...</p>
      </div>
    );
  }

  if (error || !studentData) {
    return (
      <div className="py-30 text-center">
        <AlertCircle size={32} color="#DC2626" className="mb-8" />
        <p className="text-danger mb-12">{error || 'Application not found.'}</p>
        <button onClick={fetchApplicationDetail} className="btn-create-sch">Retry</button>
      </div>
    );
  }

  const {
    profile = {},
    educationList = [],
    documentList = [],
    verificationList = []
  } = studentData;

  const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || `Applicant #${id}`;

  return (
    <div className="admin-app-detail-page animate-fade-in">
      <Link to="/admin/applications" className="back-link-text">
        <ArrowLeft size={16} /> Back to Applications Overview
      </Link>

      {msg && <div className="auth-success-alert mb-16">{msg}</div>}

      <div className="student-review-header-card">
        <div className="student-header-left">
          <div>
            <div className="flex-between">
              <h1 className="review-student-name">{fullName}</h1>
              <span className={`status-pill ${(profile.registrationStatus || 'DRAFT').toLowerCase()}`}>
                {profile.registrationStatus || 'DRAFT'}
              </span>
            </div>
            <p className="review-meta">Application ID: <strong>APP-#{profile.id}</strong> • Student Email: <strong>{profile.email}</strong></p>
          </div>
        </div>

        <div className="student-header-actions flex-items-center gap-12">
          <button onClick={() => handleUpdateStatus('VERIFIED')} className="btn-decision-approve flex-items-center gap-4">
            <CheckCircle2 size={16} /> Approve Application
          </button>
          <button onClick={() => handleUpdateStatus('REJECTED')} className="btn-decision-reject flex-items-center gap-4">
            <XCircle size={16} /> Reject Application
          </button>
        </div>
      </div>

      {/* Linked Applicant Profile */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <User size={18} color="#564468" /> Applicant Details
        </h3>
        <div className="form-grid-3 mt-16">
          <div><span>Full Name:</span> <strong>{fullName}</strong></div>
          <div><span>Email:</span> <strong>{profile.email || 'N/A'}</strong></div>
          <div><span>Phone:</span> <strong>{profile.phone || 'N/A'}</strong></div>
          <div><span>City:</span> <strong>{profile.city || 'N/A'}</strong></div>
          <div><span>State:</span> <strong>{profile.state || 'N/A'}</strong></div>
          <div><span>Aadhaar Verified:</span> <strong>{profile.aadhaarVerified ? 'Yes' : 'No'}</strong></div>
        </div>
      </div>

      {/* Linked Education */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <GraduationCap size={18} color="#564468" /> Academic Credentials ({educationList.length})
        </h3>
        {educationList.length === 0 ? (
          <p className="text-muted py-12">No education records.</p>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Linked Documents */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <FileText size={18} color="#564468" /> Linked Application Documents ({documentList.length})
        </h3>
        {documentList.length === 0 ? (
          <p className="text-muted py-12">No documents attached.</p>
        ) : (
          <div className="table-card-wrapper mt-12">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Document Type</th>
                  <th>File Name</th>
                  <th>Status</th>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Linked Verifications */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <ShieldCheck size={18} color="#564468" /> Verification Log ({verificationList.length})
        </h3>
        {verificationList.length === 0 ? (
          <p className="text-muted py-12">No verification records logged for this application.</p>
        ) : (
          <div className="table-card-wrapper mt-12">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Verification Type</th>
                  <th>Status</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {verificationList.map((v, idx) => (
                  <tr key={idx}>
                    <td><strong>{v.verificationStage}</strong></td>
                    <td>{v.verificationType}</td>
                    <td>
                      <span className={`status-pill ${(v.status || 'pending').toLowerCase()}`}>
                        {v.status}
                      </span>
                    </td>
                    <td>{v.remarks || 'N/A'}</td>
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

export default AdminApplicationDetail;
