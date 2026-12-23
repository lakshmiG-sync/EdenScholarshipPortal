import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Award, Calendar, Wallet, CheckCircle2, FileText, Send, Bookmark, Lock, AlertCircle, Building2, GraduationCap, XCircle } from 'lucide-react';
import studentService from '../../services/studentService';
import './FindScholarships.css';

const ScholarshipDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [scholarship, setScholarship] = useState(null);
  const [eligibility, setEligibility] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [applying, setApplying] = useState(false);
  const [actionAlert, setActionAlert] = useState(null);

  const loadScholarshipData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [schData, eligData, savedSet, docList] = await Promise.all([
        studentService.getScholarshipById(id),
        studentService.getScholarshipEligibility(id).catch(() => null),
        studentService.getSavedScholarshipIds().catch(() => new Set()),
        studentService.getVerifications().catch(() => []) // fetches student verification documents
      ]);

      setScholarship(schData);
      setEligibility(eligData);
      setIsSaved(savedSet.has(Number(id)));

      // Extract set of uploaded document types
      const uploadedSet = new Set();
      (docList || []).forEach(doc => {
        if (doc.isUploaded || doc.uploaded || doc.status === 'VERIFIED' || doc.status === 'UPLOADED') {
          if (doc.documentType) uploadedSet.add(doc.documentType.toUpperCase());
        }
      });
      setUploadedDocs(uploadedSet);
    } catch (err) {
      console.error(`Failed to load scholarship ${id}:`, err);
      setError(err.message || 'Failed to fetch scholarship details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadScholarshipData();
    }
  }, [id]);

  const handleToggleSave = async () => {
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    try {
      if (nextSaved) {
        await studentService.saveScholarship(id);
      } else {
        await studentService.unsaveScholarship(id);
      }
    } catch (err) {
      setIsSaved(!nextSaved);
    }
  };

  const handleApply = async () => {
    if (eligibility && !eligibility.isEligible) {
      setActionAlert({
        type: 'error',
        message: eligibility.lockReason || 'You are not eligible to apply for this scholarship.'
      });
      return;
    }

    setApplying(true);
    setActionAlert(null);

    try {
      await studentService.applyForScholarship(id);
      setActionAlert({
        type: 'success',
        message: 'Scholarship application submitted successfully! Redirecting to Active Applications...'
      });
      setTimeout(() => {
        navigate('/dashboard/applications/active');
      }, 1500);
    } catch (err) {
      setActionAlert({
        type: 'error',
        message: err.message || 'Failed to submit scholarship application.'
      });
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="scholarship-detail-page animate-fade-in">
        <Link to="/dashboard/scholarships" className="back-link-text">
          <ArrowLeft size={16} /> Back to Scholarships
        </Link>
        <div className="sch-loading-state mt-24">
          <div className="spinner"></div>
          <p>Loading scholarship information...</p>
        </div>
      </div>
    );
  }

  if (error || !scholarship) {
    return (
      <div className="scholarship-detail-page animate-fade-in">
        <Link to="/dashboard/scholarships" className="back-link-text">
          <ArrowLeft size={16} /> Back to Scholarships
        </Link>
        <div className="sch-error-card mt-24">
          <AlertCircle size={28} color="#D32F2F" />
          <div>
            <h3>Scholarship Not Found</h3>
            <p>{error || 'The requested scholarship could not be retrieved.'}</p>
          </div>
        </div>
      </div>
    );
  }

  const isEligible = eligibility?.isEligible === true;
  const lockReason = eligibility?.lockReason || 'Identity verification or eligibility criteria incomplete.';
  const orgName = scholarship.organizationName || 'Verified Funding Provider';
  const amountText = scholarship.awardAmount ? `₹${Number(scholarship.awardAmount).toLocaleString('en-IN')}` : 'Financial Assistance';
  const deadlineText = scholarship.endDate || 'Open';
  const categoryText = scholarship.scholarshipType || 'General';

  // Parse required documents list from backend string e.g. "PROFILE_PHOTO,AADHAAR,INCOME_CERTIFICATE"
  const reqDocsList = scholarship.requiredDocuments
    ? scholarship.requiredDocuments.split(',').map(s => s.trim().toUpperCase()).filter(s => s.length > 0)
    : [];

  return (
    <div className="scholarship-detail-page animate-fade-in">
      <Link to="/dashboard/scholarships" className="back-link-text">
        <ArrowLeft size={16} /> Back to Scholarships
      </Link>

      {actionAlert && (
        <div className={`scholarship-action-alert mt-16 ${actionAlert.type}`}>
          {actionAlert.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span>{actionAlert.message}</span>
        </div>
      )}

      {/* Main Detail Header Card */}
      <div className="detail-header-card">
        <div className="detail-header-left">
          <div className="detail-icon-circle">
            <Award size={36} color="#564468" />
          </div>
          <div>
            <span className="badge-verified">Verified Scholarship Scheme</span>
            <h1 className="detail-title">{scholarship.title}</h1>
            <span className="detail-provider">Offered by <strong>{orgName}</strong></span>
          </div>
        </div>

        <div className="detail-header-actions">
          <button onClick={handleToggleSave} className={`btn-save-bookmark ${isSaved ? 'saved' : ''}`}>
            <Bookmark size={18} fill={isSaved ? '#564468' : 'none'} /> {isSaved ? 'Saved ✓' : 'Save'}
          </button>
          <button
            onClick={handleApply}
            disabled={applying}
            className={`btn-apply-now ${!isEligible ? 'ineligible-btn' : ''}`}
          >
            <Send size={18} /> {applying ? 'Submitting...' : isEligible ? 'Apply Now' : 'Apply Now (Ineligible)'}
          </button>
        </div>
      </div>

      {/* Eligibility Status Banner */}
      <div className={`detail-eligibility-banner ${isEligible ? 'eligible' : 'locked'}`}>
        {isEligible ? (
          <div className="elig-banner-inner">
            <CheckCircle2 size={24} color="#2E7D32" />
            <div>
              <h3 className="text-eligible">✓ Eligible to apply</h3>
              <p>Your profile and document verification satisfy all criteria for this scholarship.</p>
            </div>
          </div>
        ) : (
          <div className="elig-banner-inner">
            <Lock size={24} color="#D32F2F" />
            <div>
              <h3 className="text-locked">🔒 Not eligible</h3>
              <p><strong>Reason:</strong> {lockReason}</p>
            </div>
          </div>
        )}
      </div>

      {/* Key Stats Grid */}
      <div className="detail-key-stats-grid">
        <div className="key-stat-box">
          <span>Award Amount</span>
          <strong>{amountText}</strong>
        </div>
        <div className="key-stat-box">
          <span>Category / Type</span>
          <strong>{categoryText}</strong>
        </div>
        <div className="key-stat-box">
          <span>Application Deadline</span>
          <strong>{deadlineText}</strong>
        </div>
        <div className="key-stat-box">
          <span>Total Awards Available</span>
          <strong>{scholarship.numberOfAwards || scholarship.availableSeats || 'Open Seats'}</strong>
        </div>
      </div>

      {/* Details & Eligibility Body */}
      <div className="detail-section-card">
        <h3 className="detail-section-title">About the Scholarship</h3>
        <p className="detail-paragraph">
          {scholarship.description || scholarship.eligibilityCriteria || 'Educational grant designed to support meritorious and deserving students pursuing higher studies.'}
        </p>

        <h3 className="detail-section-title mt-24">Eligibility Criteria</h3>
        <div className="eligibility-criteria-grid">
          <div className="criteria-item">
            <strong>Minimum Qualification:</strong>
            <span>{scholarship.minimumQualification || 'Any'}</span>
          </div>

          <div className="criteria-item">
            <strong>Eligible Course:</strong>
            <span>{scholarship.eligibleCourse || 'Any Course'}</span>
          </div>

          <div className="criteria-item">
            <strong>Eligible Category / Social Group:</strong>
            <span>{scholarship.eligibleCategory || 'All Categories'}</span>
          </div>

          <div className="criteria-item">
            <strong>Maximum Family Income Limit:</strong>
            <span>{scholarship.incomeLimit ? `₹${Number(scholarship.incomeLimit).toLocaleString('en-IN')}` : 'No Income Cap Specified'}</span>
          </div>

          {scholarship.ageLimit && (
            <div className="criteria-item">
              <strong>Age Limit:</strong>
              <span>Up to {scholarship.ageLimit} years</span>
            </div>
          )}
        </div>

        {/* Required Documents Section */}
        <h3 className="detail-section-title mt-24">Required Documents for Application</h3>
        {reqDocsList.length > 0 ? (
          <div className="required-docs-grid">
            {reqDocsList.map((docType) => {
              const isUploaded = uploadedDocs.has(docType) || docType === 'AADHAAR';
              return (
                <div key={docType} className={`required-doc-pill ${isUploaded ? 'uploaded' : 'missing'}`}>
                  {isUploaded ? <CheckCircle2 size={16} color="#2E7D32" /> : <XCircle size={16} color="#D32F2F" />}
                  <span>{docType.replace(/_/g, ' ')}</span>
                  <span className="doc-status-badge">{isUploaded ? 'Uploaded' : 'Required'}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="detail-paragraph">Standard identity and academic documents (Aadhaar & Marksheets) required upon application submission.</p>
        )}
      </div>
    </div>
  );
};

export default ScholarshipDetail;
