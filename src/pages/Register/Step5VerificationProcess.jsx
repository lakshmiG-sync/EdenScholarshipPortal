import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, XCircle, AlertTriangle, ShieldCheck, ArrowRight, UserPlus, LogIn } from 'lucide-react';
import studentService from '../../services/studentService';
import authService from '../../services/authService';

const Step5VerificationProcess = ({ formData, onRegisterAnother }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    // Automatically submit registration on reaching Step 5 if not already submitted
    const submitApp = async () => {
      setLoading(true);
      setSubmitError('');
      try {
        await studentService.submitRegistration();

        // Clear all saved drafts upon successful registration submission
        const userId = localStorage.getItem('eden_user_id');
        if (userId) {
          localStorage.removeItem(`eden_student_registration_draft_${userId}`);
        }
        localStorage.removeItem('eden_student_registration_draft_guest');
        localStorage.removeItem('eden_student_registration_draft');
        setSubmitted(true);
      } catch (err) {
        setSubmitError(err.message || 'Failed to submit registration to server.');
      } finally {
        setLoading(false);
      }
    };

    if (!submitted) {
      submitApp();
    }
  }, []);

  const handleGoToLogin = () => {
    authService.logout();
    navigate('/login');
  };

  const hasFinInfo = Boolean(formData.selfAnnualIncome || (formData.guardians && formData.guardians.length > 0) || (formData.supportSource && formData.supportSource.trim() !== ''));

  const stages = [
    {
      id: 'identity',
      title: '1. Identity Verification',
      desc: 'Aadhaar Card, Full Name & DOB matching',
      status: formData.aadhaarVerified ? 'Verified' : 'Not Completed',
      reason: null
    },
    {
      id: 'educational',
      title: '2. Educational Verification',
      desc: 'College Enrollment, Marksheet & CGPA verification',
      status: (formData.academicHistory || []).length > 0 ? 'Verified' : 'Not Submitted',
      reason: null
    },
    {
      id: 'financial',
      title: '3. Financial Verification',
      desc: 'Family Income Certificate & Bank Statement check',
      status: hasFinInfo ? 'Completed' : 'Not Submitted',
      reason: null
    },
    {
      id: 'documents',
      title: '4. Document Verification',
      desc: 'OCR scanning of uploaded PDF/Image certificates',
      status: Object.keys(formData.documents || {}).length >= 1 ? 'Submitted' : 'Not Submitted',
      reason: null
    },
    {
      id: 'final',
      title: '5. Final Identity Readiness',
      desc: 'Supervisory approval for scholarship eligibility',
      status: 'Not Ready',
      reason: 'Live selfie and required document uploads pending'
    }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Verified':
      case 'Completed':
        return <span className="status-pill completed"><CheckCircle2 size={14} /> {status}</span>;
      case 'In Progress':
      case 'Submitted':
        return <span className="status-pill under-verification"><Clock size={14} /> {status}</span>;
      case 'Rejected':
        return <span className="status-pill rejected"><XCircle size={14} /> Rejected</span>;
      default:
        return <span className="status-pill pending"><Clock size={14} /> {status}</span>;
    }
  };

  return (
    <div className="step-content-wrapper animate-fade-in">
      <div className="text-center mb-28">
        <div className="verification-icon-circle mx-auto mb-12">
          <ShieldCheck size={48} color="#564468" />
        </div>
        <h2 className="help-hero-title" style={{ fontSize: '2rem' }}>Account Setup & Profile Readiness</h2>
        <p className="auth-subtitle mt-8" style={{ fontSize: '1rem' }}>
          Website Access: Available. Your personal details and Aadhaar have been verified.
        </p>
        <div className="mt-12">
          <span className="status-pill under-verification" style={{ fontSize: '0.95rem', padding: '6px 16px' }}>
            Website Access: Available | Scholarship Applications: Locked
          </span>
        </div>
      </div>

      {loading && <div className="auth-success-alert mb-16 text-center">Updating account status...</div>}
      {submitError && <div className="auth-error-alert mb-16">{submitError}</div>}
      {submitted && (
        <div className="auth-success-alert mb-16 text-center">
          ✓ Profile setup completed. You may now access your dashboard and complete your live selfie and document uploads.
        </div>
      )}

      <div className="verification-tracker-stack">
        {stages.map((stage) => (
          <div key={stage.id} className="ver-stage-card">
            <div className="flex-between">
              <div>
                <h4 className="ver-stage-title">{stage.title}</h4>
                <p className="ver-stage-desc">{stage.desc}</p>
              </div>
              {getStatusBadge(stage.status)}
            </div>

            {stage.status === 'Rejected' && stage.reason && (
              <div className="rejection-callout mt-12 animate-fade-in">
                <div className="flex-items-center gap-8 text-red">
                  <AlertTriangle size={16} />
                  <strong>Rejection Reason: {stage.reason}</strong>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <br></br>
      <div className="info-block-card text-center mt-32">
        <h4 className="block-title">What happens next?</h4>
        <p className="auth-subtitle mt-4">
          Once your account is verified by institutional officers (typically within 24 hours), you will receive full access to apply for high-value government & corporate scholarships on your Student Dashboard.
        </p>

        <div className="flex-between gap-16 mt-24 justify-center" style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={handleGoToLogin}
            className="btn-still-contact flex-items-center gap-8"
            style={{ width: 'auto', padding: '12px 28px' }}
            disabled={loading}
          >
            <LogIn size={16} /> Go to Login
          </button>

          <button
            onClick={onRegisterAnother}
            className="btn-create-sch flex-items-center gap-8"
            style={{ width: 'auto', padding: '12px 28px' }}
            disabled={loading}
          >
            <UserPlus size={16} /> Register Another Student
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step5VerificationProcess;
