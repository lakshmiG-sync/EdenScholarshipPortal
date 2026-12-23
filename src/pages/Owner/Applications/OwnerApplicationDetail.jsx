import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Download, FileText, Send, User, GraduationCap, DollarSign } from 'lucide-react';
import InputField from '../../../components/InputField';
import './OwnerApplications.css';

const OwnerApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState('Pending');
  const [remarks, setRemarks] = useState('Applicant meets all academic criteria and family income thresholds. Documents verified.');
  const [actionAlert, setActionAlert] = useState('');

  const handleDecision = (newStatus, msg) => {
    setStatus(newStatus);
    setActionAlert(`Application ${id || 'EDN10234'} marked as ${newStatus}! ${msg}`);
    setTimeout(() => {
      setActionAlert('');
    }, 3000);
  };

  return (
    <div className="portal-app-detail-page animate-fade-in">
      <Link to="/owner/applications" className="back-link-text">
        <ArrowLeft size={16} /> Back to Applications Management
      </Link>

      {actionAlert && (
        <div className="auth-success-alert mb-16">{actionAlert}</div>
      )}

      {/* Main Student Review Header Banner */}
      <div className="student-review-header-card">
        <div className="student-header-left">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
            alt="Amina Khan"
            className="review-student-avatar"
          />
          <div>
            <div className="flex-between">
              <h1 className="review-student-name">Amina Khan</h1>
              <span className={`status-pill ${status.toLowerCase()}`}>{status}</span>
            </div>
            <p className="review-meta">Application ID: <strong>{id || 'EDN10234'}</strong> • Merit Scholarship 2026</p>
            <span className="score-badge-green">Academic Score: 94% Match</span>
          </div>
        </div>

        <div className="student-header-actions">
          <button onClick={() => handleDecision('Approved', 'Award funds queued.')} className="btn-decision-approve">
            <CheckCircle2 size={16} /> Approve Application
          </button>
          <button onClick={() => handleDecision('Rejected', 'Notification sent to candidate.')} className="btn-decision-reject">
            <XCircle size={16} /> Reject
          </button>
          <button onClick={() => handleDecision('Corrections Requested', 'Candidate asked to re-upload.')} className="btn-decision-corrections">
            <AlertTriangle size={16} /> Request Corrections
          </button>
        </div>
      </div>

      {/* 3 Overview Info Cards */}
      <div className="detail-key-stats-grid">
        <div className="key-stat-box">
          <span>Student Email</span>
          <strong>amina23@gmail.com</strong>
        </div>
        <div className="key-stat-box">
          <span>Course / Major</span>
          <strong>B.Tech Computer Science</strong>
        </div>
        <div className="key-stat-box">
          <span>Annual Family Income</span>
          <strong>₹ 1,80,000 / Year</strong>
        </div>
        <div className="key-stat-box">
          <span>Applied Date</span>
          <strong>10 June 2026</strong>
        </div>
      </div>

      {/* Grid: Details on Left, Submitted Documents on Right */}
      <div className="comm-app-detail-split">
        <div className="comm-app-detail-left">
          {/* Personal & Residential Info */}
          <div className="detail-section-card">
            <h3 className="detail-section-title"><User size={18} /> Personal & Residential Details</h3>
            <div className="display-fields-grid">
              <div className="display-field-item">
                <span>Date of Birth</span>
                <strong>07 August 2006</strong>
              </div>
              <div className="display-field-item">
                <span>Gender</span>
                <strong>Female</strong>
              </div>
              <div className="display-field-item">
                <span>Phone Number</span>
                <strong>+91 92839 02456</strong>
              </div>
              <div className="display-field-item">
                <span>Address</span>
                <strong>Salem, TamilNadu, India</strong>
              </div>
            </div>
          </div>

          {/* Educational Details */}
          <div className="detail-section-card mt-20">
            <h3 className="detail-section-title"><GraduationCap size={18} /> Educational Details</h3>
            <div className="display-fields-grid">
              <div className="display-field-item">
                <span>Higher Qualification</span>
                <strong>Undergraduate (B.Tech CSE)</strong>
              </div>
              <div className="display-field-item">
                <span>Institute Name</span>
                <strong>Coimbatore Institute of Technology</strong>
              </div>
              <div className="display-field-item">
                <span>CGPA / Percentage</span>
                <strong>8.8 CGPA (94% equivalent)</strong>
              </div>
              <div className="display-field-item">
                <span>Year of Passing</span>
                <strong>2026</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Submitted Documents & Remarks */}
        <div className="comm-app-detail-right">
          <div className="detail-section-card">
            <div className="flex-between">
              <h3 className="detail-section-title"><FileText size={18} /> Submitted Documents</h3>
              <button className="btn-download-all-docs"><Download size={14} /> Download All</button>
            </div>

            <div className="review-docs-list mt-16">
              <div className="review-doc-row">
                <FileText size={20} color="#564468" />
                <div className="doc-meta">
                  <strong>Aadhaar Card</strong>
                  <span>Verified • PDF</span>
                </div>
                <button className="btn-view-doc">View</button>
              </div>

              <div className="review-doc-row">
                <FileText size={20} color="#564468" />
                <div className="doc-meta">
                  <strong>12th Marksheet</strong>
                  <span>Verified • PDF</span>
                </div>
                <button className="btn-view-doc">View</button>
              </div>

              <div className="review-doc-row">
                <FileText size={20} color="#564468" />
                <div className="doc-meta">
                  <strong>Income Certificate</strong>
                  <span>Verified • PDF</span>
                </div>
                <button className="btn-view-doc">View</button>
              </div>
            </div>
          </div>

          {/* Reviewer Remarks Box */}
          <div className="detail-section-card mt-20">
            <h3 className="detail-section-title">Reviewer Remarks & Notes</h3>
            <textarea
              className="custom-textarea mt-12"
              rows={4}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add internal review notes..."
            ></textarea>
            <button onClick={() => setActionAlert('Remarks saved!')} className="btn-save-remarks-action mt-12">
              Save Remarks
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerApplicationDetail;
