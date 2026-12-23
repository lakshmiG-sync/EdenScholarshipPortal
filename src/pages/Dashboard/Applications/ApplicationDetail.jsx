import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FileText, Download, ShieldCheck, Clock, Award, AlertCircle, RefreshCw } from 'lucide-react';
import studentService from '../../../services/studentService';
import './Applications.css';

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadApplication = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getApplicationById(id);
      setApp(data);
    } catch (err) {
      console.error(`Failed to load application ${id}:`, err);
      setError(err.message || 'Failed to fetch application details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadApplication();
  }, [id]);

  if (loading) {
    return (
      <div className="application-detail-page animate-fade-in">
        <div className="sch-loading-state mt-24">
          <div className="spinner"></div>
          <p>Loading application details...</p>
        </div>
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="application-detail-page animate-fade-in">
        <Link to="/dashboard/applications/active" className="back-link-text">
          <ArrowLeft size={16} /> Back to Applications
        </Link>
        <div className="sch-error-card mt-24">
          <AlertCircle size={28} color="#D32F2F" />
          <div>
            <h3>Unable to load application #{id}</h3>
            <p>{error || 'Application not found or access denied.'}</p>
          </div>
          <button onClick={() => navigate('/dashboard/applications/active')} className="btn-retry-sch">
            Return to Active Applications
          </button>
        </div>
      </div>
    );
  }

  const formattedAppliedDate = app.appliedAt
    ? new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'N/A';

  const formattedUpdatedDate = app.updatedAt
    ? new Date(app.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'N/A';

  const amountText = app.awardAmount ? `₹${Number(app.awardAmount).toLocaleString('en-IN')}` : 'Financial Grant';

  return (
    <div className="application-detail-page animate-fade-in">
      <Link to="/dashboard/applications/active" className="back-link-text">
        <ArrowLeft size={16} /> Back to Applications
      </Link>

      {/* Main Header Banner */}
      <div className="app-detail-header-card">
        <div className="detail-header-info">
          <span className="app-id-pill">App #{app.applicationNumber}</span>
          <h1 className="app-detail-title">{app.scholarshipTitle}</h1>
          <span className="app-detail-provider">
            {app.organizationName || 'Verified Organization'} • Submitted on {formattedAppliedDate}
          </span>
        </div>

        <div className="detail-header-status">
          <span className="status-pill submitted">{app.status}</span>
        </div>
      </div>

      {/* Grid of Key Info */}
      <div className="app-detail-stats-grid">
        <div className="app-stat-box">
          <span>Award Amount</span>
          <strong>{amountText}</strong>
        </div>
        <div className="app-stat-box">
          <span>Applicant Name</span>
          <strong>{app.studentName}</strong>
        </div>
        <div className="app-stat-box">
          <span>Last Updated</span>
          <strong>{formattedUpdatedDate}</strong>
        </div>
        <div className="app-stat-box">
          <span>Application Status</span>
          <strong className="text-green">{app.status}</strong>
        </div>
      </div>

      {/* Application Timeline Section */}
      <div className="detail-panel-section">
        <h3 className="section-title">Application Timeline</h3>
        <div className="detail-full-timeline">
          <div className="timeline-step-item done">
            <div className="step-icon"><CheckCircle2 size={18} /></div>
            <div className="step-details">
              <strong>Application Submitted</strong>
              <span>{formattedAppliedDate}</span>
            </div>
          </div>
          {app.status !== 'SUBMITTED' && (
            <div className="timeline-step-item done">
              <div className="step-icon"><CheckCircle2 size={18} /></div>
              <div className="step-details">
                <strong>Current Evaluation Stage ({app.status})</strong>
                <span>{formattedUpdatedDate}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviewer Remarks Card */}
      <div className="portal-remarks-card">
        <h3 className="section-title">Reviewer Remarks & Review Notes</h3>
        <p className="remarks-text">
          {app.remarks || app.rejectionReason || 'Your application has been received and registered in the system. The verification team will review your identity and eligibility credentials.'}
        </p>
      </div>
    </div>
  );
};

export default ApplicationDetail;
