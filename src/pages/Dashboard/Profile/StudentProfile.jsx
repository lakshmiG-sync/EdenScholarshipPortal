import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User, Mail, Phone, MapPin, Edit2, CheckCircle2, AlertCircle, FileText, Lock, Camera, ArrowRight, ShieldCheck, Upload
} from 'lucide-react';
import studentService from '../../../services/studentService';
import LiveCameraModal from '../../../components/LiveCameraModal';
import './StudentProfile.css';

const StudentProfile = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState('personal');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [profile, setProfile] = useState(null);
  const [vStatus, setVStatus] = useState(null);
  const [financial, setFinancial] = useState(null);
  const [documents, setDocuments] = useState([]);

  const [showCameraModal, setShowCameraModal] = useState(false);
  const [selfieMsg, setSelfieMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, vRes, fRes, dRes] = await Promise.allSettled([
        studentService.getProfile(),
        studentService.getVerificationStatus(),
        studentService.getFinancialDetails(),
        studentService.getDocuments()
      ]);

      if (pRes.status === 'fulfilled') setProfile(pRes.value);
      if (vRes.status === 'fulfilled') setVStatus(vRes.value);
      if (fRes.status === 'fulfilled') setFinancial(fRes.value);
      if (dRes.status === 'fulfilled') setDocuments(dRes.value || []);
    } catch (err) {
      console.error('Failed to load profile data:', err);
      setError('Unable to load student profile details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelfieUpload = async (file) => {
    if (!file) return;
    setSelfieUploading(true);
    setSelfieMsg('');
    try {
      await studentService.uploadSelfie(file);
      setSelfieMsg('Live selfie uploaded successfully! Refreshing status...');
      await loadData();
    } catch (err) {
      setSelfieMsg(`Selfie Upload Error: ${err.message}`);
    } finally {
      setSelfieUploading(false);
    }
  };

  if (loading) {
    return <div className="p-24 text-center">Loading student profile...</div>;
  }

  const fullName = profile ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim() : 'Student Profile';
  const email = profile?.email || 'N/A';
  const phone = profile?.phone || 'N/A';
  const location = [profile?.city, profile?.state].filter(Boolean).join(', ') || 'India';

  // Calculate dynamic completion
  let completedSections = 0;
  if (profile?.firstName && profile?.lastName) completedSections++;
  if (vStatus?.aadhaarVerified) completedSections++;
  if (vStatus?.financialDetailsStatus === 'COMPLETED') completedSections++;
  if (vStatus?.liveSelfieStatus === 'SUBMITTED' || vStatus?.liveSelfieStatus === 'VERIFIED') completedSections++;
  if (vStatus?.documentsStatus === 'SUBMITTED' || vStatus?.documentsStatus === 'VERIFIED') completedSections++;
  const completionPercentage = Math.round((completedSections / 5) * 100);

  return (
    <div className="student-profile-page animate-fade-in">
      <div className="breadcrumb-trail">
        <Link to="/dashboard">Home</Link>
        <span>›</span>
        <strong>Profile</strong>
      </div>

      {/* Access Status & Verification Banner */}
      <div className="info-block-card mb-20 p-20" style={{ borderLeft: '4px solid #7C6C8E', backgroundColor: '#F9F8FA' }}>
        <div className="flex-items-center gap-12 mb-8">
          <ShieldCheck size={24} color="#2E7D32" />
          <h3 className="section-title text-lg font-bold" style={{ margin: 0 }}>
            Website Access: Available
          </h3>
        </div>
        <p className="text-sm text-muted mb-8">
          Your personal details and Aadhaar have been verified, so you can access your account and complete your profile.
        </p>
        <div className="p-12 rounded bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          <strong>Scholarship Applications Status: {vStatus?.identityReadiness ? 'Unlocked & Eligible' : 'Locked'}</strong>
          <p className="mt-4">
            {vStatus?.identityReadiness
              ? 'Your identity readiness is verified. You are eligible to apply for matching scholarships.'
              : 'Scholarship applications are currently locked. Complete your live selfie, required documents, and identity verification to become eligible to apply.'}
          </p>
        </div>
      </div>

      {/* Main Profile Header Card */}
      <div className="profile-hero-card">
        <div className="profile-avatar-wrapper">
          <div className="profile-hero-avatar flex-items-center justify-center bg-gray-200 text-gray-600 font-bold text-2xl">
            {profile?.firstName ? profile.firstName.charAt(0).toUpperCase() : 'S'}
          </div>
        </div>

        <div className="profile-hero-info">
          <div className="name-role-row">
            <h1 className="profile-user-name">{fullName || 'Student Account'}</h1>
            <span className="user-role-badge">Student</span>
          </div>

          <div className="contact-info-list">
            <span><Mail size={14} /> {email}</span>
            <span><Phone size={14} /> {phone}</span>
            <span><MapPin size={14} /> {location}</span>
          </div>

          <div className="profile-hero-actions">
            <button onClick={() => navigate('/dashboard/settings/profile')} className="btn-profile-edit">
              <Edit2 size={14} /> Edit Profile
            </button>
            <button onClick={() => navigate('/register')} className="btn-profile-complete">
              Complete Profile
            </button>
          </div>
        </div>

        {/* Profile Completion Circular Gauge */}
        <div className="completion-gauge-box">
          <div className="gauge-circle">
            <span className="gauge-perc">{completionPercentage}%</span>
          </div>
          <div className="gauge-text">
            <strong>{completionPercentage >= 80 ? 'Great progress!' : 'Keep going!'}</strong>
            <p>Complete your profile & live selfie to unlock scholarship applications</p>
          </div>
        </div>
      </div>

      {/* LIVE SELFIE / PHOTO SECTION */}
      <div className="info-block-card mb-24 p-20 border-accent">
        <div className="flex-between flex-wrap gap-12">
          <div className="flex-items-center gap-12">
            <Camera size={28} color="#564468" />
            <div>
              <h3 className="section-title text-lg font-bold">
                Live Selfie / Photo Section
              </h3>
              <p className="section-subtitle text-sm">
                {vStatus?.liveSelfieStatus === 'NOT_SUBMITTED'
                  ? 'Live Selfie has NOT been submitted yet. Required for facial recognition matching with Aadhaar.'
                  : 'Live selfie submitted and recorded for facial verification matching.'}
              </p>
            </div>
          </div>

          <div>
            {vStatus?.liveSelfieStatus === 'NOT_SUBMITTED' ? (
              <span className="status-pill pending flex-items-center gap-6"><AlertCircle size={14} /> NOT SUBMITTED</span>
            ) : (
              <span className="status-pill completed flex-items-center gap-6"><CheckCircle2 size={14} /> SUBMITTED</span>
            )}
          </div>
        </div>

        {selfieMsg && <div className="mt-12 text-xs font-medium text-purple-700">{selfieMsg}</div>}

        <div className="mt-16 flex-items-center gap-12">
          <button
            type="button"
            onClick={() => setShowCameraModal(true)}
            className="btn-create-sch cursor-pointer inline-flex items-center gap-8"
          >
            <Camera size={16} /> {vStatus?.liveSelfieStatus === 'NOT_SUBMITTED' ? 'Take Live Photo' : 'Retake / Take Live Photo'}
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="profile-stats-bar">
        <div className="prof-stat-item">
          <strong>{vStatus?.hasScholarshipApplication ? 1 : 0}</strong>
          <span>Applications</span>
        </div>
        <div className="prof-stat-item">
          <strong>0</strong>
          <span>Shortlisted</span>
        </div>
        <div className="prof-stat-item">
          <strong>{vStatus?.verificationCaseStatus === 'PENDING_REVIEW' ? 1 : 0}</strong>
          <span>In Review</span>
        </div>
        <div className="prof-stat-item">
          <strong>0</strong>
          <span>Awarded</span>
        </div>
      </div>

      {/* Complete Your Profile Stepper Box */}
      <div className="complete-profile-section">
        <div className="section-header-flex">
          <div>
            <h2 className="section-title">Verification & Profile Status</h2>
            <p className="section-subtitle">Real-time database status of your student verification checklist</p>
          </div>
          <span className="completion-tag">{completionPercentage}% completed</span>
        </div>

        <div className="profile-stepper-grid">
          {/* Step Selector List */}
          <div className="stepper-list">
            <button
              onClick={() => setActiveStep('personal')}
              className={`stepper-step-item ${activeStep === 'personal' ? 'active' : ''}`}
            >
              <CheckCircle2 size={18} color="#2E7D32" />
              <div>
                <strong>Personal Details</strong>
                <span>Basic information & Aadhaar</span>
              </div>
              <span className="status-badge completed">Completed</span>
            </button>

            <button
              onClick={() => setActiveStep('selfie')}
              className={`stepper-step-item ${activeStep === 'selfie' ? 'active' : ''}`}
            >
              {vStatus?.liveSelfieStatus === 'NOT_SUBMITTED' ? (
                <AlertCircle size={18} color="#D97706" />
              ) : (
                <CheckCircle2 size={18} color="#2E7D32" />
              )}
              <div>
                <strong>Live Selfie / Photo</strong>
                <span>Facial recognition check</span>
              </div>
              <span className={`status-badge ${vStatus?.liveSelfieStatus === 'NOT_SUBMITTED' ? 'pending' : 'completed'}`}>
                {vStatus?.liveSelfieStatus === 'NOT_SUBMITTED' ? 'Not Submitted' : 'Submitted'}
              </span>
            </button>

            <button
              onClick={() => setActiveStep('financial')}
              className={`stepper-step-item ${activeStep === 'financial' ? 'active' : ''}`}
            >
              {vStatus?.financialDetailsStatus === 'NOT_SUBMITTED' ? (
                <AlertCircle size={18} color="#D97706" />
              ) : (
                <CheckCircle2 size={18} color="#2E7D32" />
              )}
              <div>
                <strong>Financial Details</strong>
                <span>Income and financial info</span>
              </div>
              <span className={`status-badge ${vStatus?.financialDetailsStatus === 'NOT_SUBMITTED' ? 'pending' : 'completed'}`}>
                {vStatus?.financialDetailsStatus === 'NOT_SUBMITTED' ? 'Not Submitted' : 'Completed'}
              </span>
            </button>

            <button
              onClick={() => setActiveStep('documents')}
              className={`stepper-step-item ${activeStep === 'documents' ? 'active' : ''}`}
            >
              {vStatus?.documentsStatus === 'NOT_SUBMITTED' ? (
                <AlertCircle size={18} color="#D97706" />
              ) : (
                <CheckCircle2 size={18} color="#2E7D32" />
              )}
              <div>
                <strong>Document Uploads</strong>
                <span>Certificates & Marksheets</span>
              </div>
              <span className={`status-badge ${vStatus?.documentsStatus === 'NOT_SUBMITTED' ? 'pending' : 'completed'}`}>
                {vStatus?.documentsStatus === 'NOT_SUBMITTED' ? 'Not Submitted' : 'Submitted'}
              </span>
            </button>
          </div>

          {/* Active Step Field Preview Panel */}
          <div className="stepper-preview-panel">
            {activeStep === 'personal' && (
              <div className="step-preview-content animate-fade-in">
                <h3 className="preview-title">Personal & Aadhaar Verification</h3>
                <p className="preview-sub">Your personal profile and Aadhaar OTP verification are completed.</p>

                <div className="completed-fields-list">
                  <div className="field-check-item">
                    <CheckCircle2 size={16} color="#2E7D32" /> <span>Full Name: <strong>{fullName}</strong></span>
                  </div>
                  <div className="field-check-item">
                    <CheckCircle2 size={16} color="#2E7D32" /> <span>Aadhaar Verification: <strong>Verified</strong></span>
                  </div>
                  <div className="field-check-item">
                    <CheckCircle2 size={16} color="#2E7D32" /> <span>Email Address: <strong>{email}</strong></span>
                  </div>
                  <div className="field-check-item">
                    <CheckCircle2 size={16} color="#2E7D32" /> <span>Mobile Number: <strong>{phone}</strong></span>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 'selfie' && (
              <div className="step-preview-content animate-fade-in">
                <h3 className="preview-title">Live Selfie Photo</h3>
                <p className="preview-sub">Required for facial recognition matching with your document photo.</p>
                <div className="mb-16">
                  <strong>Status: {vStatus?.liveSelfieStatus || 'NOT_SUBMITTED'}</strong>
                  <br />
                  <strong>Face Verification: {vStatus?.faceVerificationStatus || 'NOT_COMPLETED'}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCameraModal(true)}
                  className="btn-create-sch cursor-pointer inline-flex items-center gap-8"
                >
                  <Camera size={16} /> Take Live Photo
                </button>
              </div>
            )}

            {activeStep === 'financial' && (
              <div className="step-preview-content animate-fade-in">
                <h3 className="preview-title">Financial Details</h3>
                <p className="preview-sub">Financial income and family support details.</p>
                <div className="completed-fields-list mb-16">
                  <div className="field-check-item">
                    <span>Financial Details: <strong>{vStatus?.financialDetailsStatus || 'Not Submitted'}</strong></span>
                  </div>
                  <div className="field-check-item">
                    <span>Financial Verification: <strong>{vStatus?.financialVerificationStatus || 'Not Submitted'}</strong></span>
                  </div>
                </div>
                <button onClick={() => navigate('/register')} className="btn-continue-educational">
                  Update Financial Details <ArrowRight size={16} />
                </button>
              </div>
            )}

            {activeStep === 'documents' && (
              <div className="step-preview-content animate-fade-in">
                <h3 className="preview-title">Required Documents</h3>
                <p className="preview-sub">Upload required documents to complete identity verification.</p>
                <div className="completed-fields-list mb-16">
                  <div className="field-check-item">
                    <span>Uploaded Documents Count: <strong>{documents.length}</strong></span>
                  </div>
                  <div className="field-check-item">
                    <span>Document Verification Status: <strong>{vStatus?.documentVerificationStatus || 'Not Completed'}</strong></span>
                  </div>
                </div>
                <button onClick={() => navigate('/register')} className="btn-continue-educational">
                  Upload Documents <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Account Details & Tips */}
      <div className="profile-bottom-grid">
        <div className="account-details-card">
          <h3 className="section-title">Account & Identity Summary</h3>
          <div className="acc-detail-item">
            <span>Email Address</span>
            <strong>{email}</strong>
            <span className={vStatus?.emailVerified ? "verified-pill" : "unverified-pill"}>
              {vStatus?.emailVerified ? "Verified" : "Unverified"}
            </span>
          </div>
          <div className="acc-detail-item">
            <span>Aadhaar OTP</span>
            <strong>Verified</strong>
            <span className="verified-pill">Verified</span>
          </div>
          <div className="acc-detail-item">
            <span>Identity Readiness</span>
            <strong>{vStatus?.identityReadiness ? "Verified" : "Not Ready"}</strong>
            <span className={vStatus?.identityReadiness ? "verified-pill" : "unverified-pill"}>
              {vStatus?.identityReadiness ? "Verified" : "Not Ready"}
            </span>
          </div>
        </div>

        <div className="profile-tips-card">
          <h3 className="section-title">Identity Verification Requirements</h3>
          <ul className="tips-list">
            <li><CheckCircle2 size={16} color="#7C6C8E" /> 1. Complete personal details and verify Aadhaar number (Done)</li>
            <li><CheckCircle2 size={16} color="#7C6C8E" /> 2. Take a clear Live Photo using camera</li>
            <li><CheckCircle2 size={16} color="#7C6C8E" /> 3. Upload Aadhaar Card & required certificates</li>
            <li><CheckCircle2 size={16} color="#7C6C8E" /> 4. AI InsightFace face match score $\ge 0.40$ establishes Identity Readiness</li>
          </ul>
        </div>
      </div>

      {/* Live Camera Modal */}
      {showCameraModal && (
        <LiveCameraModal
          onSelfieUploaded={async () => {
            setSelfieMsg('Live camera photo captured & uploaded successfully!');
            await loadData();
          }}
          onClose={() => setShowCameraModal(false)}
        />
      )}
    </div>
  );
};

export default StudentProfile;
