import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Landmark, Building2, Calendar, Award, CheckCircle2, XCircle, Archive, FileText, RefreshCw, AlertCircle } from 'lucide-react';
import adminService from '../../../services/adminService';
import '../Organizations/AdminOrganizations.css';

const AdminScholarshipDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [scholarship, setScholarship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionAlert, setActionAlert] = useState('');

  const fetchDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getScholarshipDetail(id);
      setScholarship(data);
    } catch (err) {
      setError(err.message || `Failed to load scholarship details for ID #${id}.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDetail();
    }
  }, [id]);

  const handleUpdateStatus = async (newStatus) => {
    try {
      await adminService.updateScholarshipStatus(id, newStatus);
      setActionAlert(`Scholarship status successfully updated to ${newStatus}`);
      fetchDetail();
      setTimeout(() => setActionAlert(''), 3500);
    } catch (err) {
      alert(err.message || 'Failed to update scholarship status.');
    }
  };

  if (loading) {
    return (
      <div className="py-40 text-center text-muted">
        <RefreshCw className="animate-spin mb-12 mx-auto" size={24} color="#564468" />
        <p>Loading scholarship details from database...</p>
      </div>
    );
  }

  if (error || !scholarship) {
    return (
      <div className="py-30 text-center">
        <AlertCircle size={32} color="#DC2626" className="mb-8 mx-auto" />
        <h3 className="text-danger mb-8">Unable to load scholarship details</h3>
        <p className="text-muted mb-20">{error || `Scholarship #${id} not found.`}</p>
        <Link to="/admin/scholarships" className="btn-create-sch">Back to Scholarships</Link>
      </div>
    );
  }

  const {
    title = 'N/A',
    organizationName = 'N/A',
    awardAmount = 0,
    numberOfAwards = 0,
    startDate = 'N/A',
    endDate = 'N/A',
    status = 'DRAFT',
    description = 'N/A',
    eligibilityCriteria = 'N/A',
    createdAtFormatted = 'N/A'
  } = scholarship;

  return (
    <div className="admin-org-details-page animate-fade-in">
      <Link to="/admin/scholarships" className="back-link-text">
        <ArrowLeft size={16} /> Back to Scholarships
      </Link>

      {actionAlert && <div className="auth-success-alert mb-16">{actionAlert}</div>}

      {/* Hero Header Card */}
      <div className="profile-hero-card">
        <div className="profile-hero-info">
          <div className="name-role-row">
            <h1 className="profile-user-name">{title}</h1>
            <span className="user-role-badge">SCHOLARSHIP</span>
            <span className={`status-pill ${status ? status.toLowerCase() : 'draft'}`}>
              {status}
            </span>
          </div>
          <p className="auth-subtitle">
            Issued By: <strong>{organizationName} </strong> • Created: <strong>{createdAtFormatted}</strong>
          </p>
        </div>

        <div className="profile-hero-actions">
          {status !== 'PUBLISHED' && (
            <button onClick={() => handleUpdateStatus('PUBLISHED')} className="btn-decision-approve">
              <CheckCircle2 size={16} /> Publish Scholarship
            </button>
          )}
          {status !== 'CLOSED' && (
            <button onClick={() => handleUpdateStatus('CLOSED')} className="btn-decision-reject">
              <XCircle size={16} /> Close Applications
            </button>
          )}
          {status !== 'ARCHIVED' && (
            <button onClick={() => handleUpdateStatus('ARCHIVED')} className="btn-profile-edit">
              <Archive size={16} /> Archive
            </button>
          )}
        </div>
      </div>

      {/* 1. AWARD & DURATION OVERVIEW */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <Award size={18} color="#564468" /> Award & Duration Information
        </h3>
        <div className="form-grid-3 mt-16">
          <div><span>Award Amount per Grantee:</span> <strong>₹{awardAmount ? Number(awardAmount).toLocaleString() : 0}</strong></div>
          <div><span>Number of Available Awards:</span> <strong>{numberOfAwards || 'N/A'}</strong></div>
          <div><span>Total Financial Outlay:</span> <strong className="text-purple">₹{awardAmount && numberOfAwards ? (Number(awardAmount) * Number(numberOfAwards)).toLocaleString() : 0}</strong></div>
          <div><span>Application Start Date:</span> <strong>{startDate || 'N/A'}</strong></div>
          <div><span>Application End Date:</span> <strong>{endDate || 'N/A'}</strong></div>
          <div><span>Current Lifecycle Status:</span> <strong className="text-purple">{status}</strong></div>
        </div>
      </div>

      {/* 2. DESCRIPTION */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <FileText size={18} color="#564468" /> Scholarship Overview & Description
        </h3>
        <p className="auth-subtitle mt-12 text-main" style={{ whiteSpace: 'pre-line', lineHeight: '1.7' }}>
          {description}
        </p>
      </div>

      {/* 3. ELIGIBILITY CRITERIA */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <CheckCircle2 size={18} color="#564468" /> Eligibility Criteria & Requirements
        </h3>
        <p className="auth-subtitle mt-12 text-main" style={{ whiteSpace: 'pre-line', lineHeight: '1.7' }}>
          {eligibilityCriteria}
        </p>
      </div>

      {/* 4. ISSUING ORGANISATION */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <Building2 size={18} color="#564468" /> Issuing Organisation Details
        </h3>
        <div className="form-grid-3 mt-16">
          <div><span>Organisation Name:</span> <strong>{organizationName}</strong></div>
          <div><span>Issuing Organization:</span> <strong>{organizationName}</strong></div>
          <div><span>Organization ID:</span> <strong>#{scholarship.organizationId || 'N/A'}</strong></div>
        </div>
      </div>

      {/* 5. ADMIN LIFECYCLE ACTION FOOTER */}
      <div className="info-block-card mt-24 text-center">
        <h4 className="block-title">Admin Status Oversight</h4>
        <p className="auth-subtitle mt-4">
          Admin oversight allows modifying the visibility and status of scholarships issued by organizations.
        </p>
        <div className="flex-center gap-16 mt-20">
          <button onClick={() => handleUpdateStatus('DRAFT')} className="btn-profile-edit">
            Set to Draft
          </button>
          <button onClick={() => handleUpdateStatus('CLOSED')} className="btn-decision-reject">
            <XCircle size={16} /> Close Applications
          </button>
          <button onClick={() => handleUpdateStatus('PUBLISHED')} className="btn-decision-approve">
            <CheckCircle2 size={16} /> Publish Scholarship
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminScholarshipDetails;
