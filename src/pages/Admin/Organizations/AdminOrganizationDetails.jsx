import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Building2, CheckCircle2, XCircle, RefreshCw, AlertCircle, FileText, User, ExternalLink } from 'lucide-react';
import adminService from '../../../services/adminService';
import './AdminOrganizations.css';

const AdminOrganizationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [orgData, setOrgData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionAlert, setActionAlert] = useState('');

  const fetchDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getOrganizationDetail(id);
      setOrgData(res);
    } catch (err) {
      setError(err.message || `Failed to load organisation details for ID #${id}.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDetail();
    }
  }, [id]);

  const handleUpdateVerification = async (newStatus) => {
    let reason = '';
    if (newStatus === 'REJECTED') {
      reason = window.prompt('Please enter a mandatory reason for rejecting this organisation accreditation:');
      if (reason === null) return; // User cancelled prompt
      if (!reason || !reason.trim()) {
        alert('A valid reason is required to reject an organisation accreditation.');
        return;
      }
    }

    try {
      await adminService.updateOrganizationVerification(id, newStatus, reason.trim());
      setActionAlert(`Organisation verification status successfully updated to ${newStatus}`);
      fetchDetail();
      setTimeout(() => setActionAlert(''), 3500);
    } catch (err) {
      alert(err.message || 'Failed to update organization verification status.');
    }
  };

  const formatDate = (dateVal) => {
    if (!dateVal) return 'N/A';
    try {
      if (Array.isArray(dateVal)) {
        return new Date(dateVal[0], dateVal[1] - 1, dateVal[2]).toLocaleDateString();
      }
      const parsed = new Date(dateVal);
      if (isNaN(parsed.getTime())) return String(dateVal);
      return parsed.toLocaleDateString();
    } catch (e) {
      return String(dateVal);
    }
  };

  const formatWebsite = (site) => {
    if (!site || site === 'N/A') return 'N/A';
    const siteStr = String(site);
    const url = siteStr.startsWith('http://') || siteStr.startsWith('https://') ? siteStr : `https://${siteStr}`;
    return (
      <a href={url} target="_blank" rel="noreferrer" className="text-purple underline inline-flex items-center gap-4">
        {siteStr} <ExternalLink size={12} />
      </a>
    );
  };

  if (loading) {
    return (
      <div className="py-40 text-center text-muted">
        <RefreshCw className="animate-spin mb-12 mx-auto" size={24} color="#564468" />
        <p>Loading complete organisation details from database...</p>
      </div>
    );
  }

  if (error || !orgData) {
    return (
      <div className="py-30 text-center">
        <AlertCircle size={32} color="#DC2626" className="mb-8 mx-auto" />
        <h3 className="text-danger mb-8">Unable to load organisation details</h3>
        <p className="text-muted mb-20">{error || `Organisation #${id} not found.`}</p>
        <Link to="/admin/organizations" className="btn-create-sch">Back to Organisations</Link>
      </div>
    );
  }

  const {
    organizationName = 'N/A',
    organizationType = 'N/A',
    registrationNumber = 'N/A',
    email = 'N/A',
    phone = 'N/A',
    website = 'N/A',
    officeAddress = 'N/A',
    verificationStatus = 'PENDING',
    accountStatus = 'PENDING',
    joinedDate = 'N/A',
    firstName = '',
    lastName = '',
    designation = 'N/A',
    employeeId = 'N/A',
    documents = []
  } = orgData;

  const safeDocuments = Array.isArray(documents) ? documents : [];

  return (
    <div className="admin-org-details-page animate-fade-in">
      <Link to="/admin/organizations" className="back-link-text">
        <ArrowLeft size={16} /> Back to Organisations
      </Link>

      {actionAlert && <div className="auth-success-alert mb-16">{actionAlert}</div>}

      {/* Hero Header Card */}
      <div className="profile-hero-card">
        <div className="profile-hero-info">
          <div className="name-role-row">
            <h1 className="profile-user-name">{organizationName}</h1>
            <span className="user-role-badge">{organizationType}</span>
            <span className={`status-pill ${verificationStatus ? verificationStatus.toLowerCase() : 'pending'}`}>
              {verificationStatus}
            </span>
          </div>
          <p className="auth-subtitle">
            Registration No: <strong>{registrationNumber}</strong> • Registered: <strong>{joinedDate}</strong> • Account Status: <strong>{accountStatus}</strong>
          </p>
        </div>

        <div className="profile-hero-actions">
          <button onClick={() => handleUpdateVerification('VERIFIED')} className="btn-decision-approve">
            <CheckCircle2 size={16} /> Verify & Approve
          </button>
          <button onClick={() => handleUpdateVerification('REJECTED')} className="btn-decision-reject">
            <XCircle size={16} /> Reject Accreditation
          </button>
        </div>
      </div>

      {/* SECTION A: ORGANISATION INFORMATION */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <Building2 size={18} color="#564468" /> Organisation Information
        </h3>
        <div className="form-grid-3 mt-16">
          <div><span>Organisation Name:</span> <strong>{organizationName}</strong></div>
          <div><span>Organisation Type:</span> <strong>{organizationType}</strong></div>
          <div><span>Registration Number:</span> <strong>{registrationNumber}</strong></div>
          <div><span>Official Email:</span> <strong>{email}</strong></div>
          <div><span>Phone Number:</span> <strong>{phone}</strong></div>
          <div><span>Website:</span> <strong>{formatWebsite(website)}</strong></div>
          <div><span>Office Address:</span> <strong>{officeAddress}</strong></div>
          <div><span>Verification Status:</span> <strong className="text-purple">{verificationStatus}</strong></div>
          <div><span>Account Status:</span> <strong>{accountStatus}</strong></div>
          <div><span>Joined / Registered Date:</span> <strong>{joinedDate}</strong></div>
        </div>
      </div>

      {/* SECTION B: PRIMARY CONTACT */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <User size={18} color="#564468" /> Primary Contact Person
        </h3>
        <div className="form-grid-3 mt-16">
          <div><span>First Name:</span> <strong>{firstName || 'N/A'}</strong></div>
          <div><span>Last Name:</span> <strong>{lastName || 'N/A'}</strong></div>
          <div><span>Designation:</span> <strong>{designation}</strong></div>
          <div><span>Organization Name:</span> <strong>{organizationName}</strong></div>
          <div><span>Employee ID:</span> <strong>{employeeId}</strong></div>
          <div><span>Contact Phone:</span> <strong>{phone}</strong></div>
          <div><span>Contact Email:</span> <strong>{email}</strong></div>
        </div>
      </div>

      {/* SECTION C: ACCREDITATION DOCUMENTS */}
      <div className="info-block-card mt-24">
        <h3 className="block-title flex-items-center gap-8">
          <FileText size={18} color="#564468" /> Accreditation Documents ({safeDocuments.length})
        </h3>
        {safeDocuments.length === 0 ? (
          <p className="text-muted py-12">No accreditation documents uploaded by organisation.</p>
        ) : (
          <div className="table-card-wrapper mt-12">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Document Type</th>
                  <th>Document Name</th>
                  <th>Required / Optional</th>
                  <th>Upload Status</th>
                  <th>Uploaded Date</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {safeDocuments.map((doc, idx) => (
                  <tr key={doc.id || idx}>
                    <td><strong>{doc.documentType || 'DOCUMENT'}</strong></td>
                    <td>{doc.documentName || 'N/A'}</td>
                    <td>{doc.isRequired ? 'Required' : 'Optional'}</td>
                    <td>
                      <span className={`status-pill ${doc.isUploaded ? 'verified' : 'draft'}`}>
                        {doc.isUploaded ? 'Uploaded' : 'Pending'}
                      </span>
                    </td>
                    <td>{formatDate(doc.uploadedAt)}</td>
                    <td>{doc.remarks || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SECTION D: VERIFICATION ACTION FOOTER */}
      <div className="info-block-card mt-24 text-center">
        <h4 className="block-title">Accreditation Decision</h4>
        <p className="auth-subtitle mt-4">
          Review the organisation credentials and uploaded accreditation documents above before making a decision.
        </p>
        <div className="flex-center gap-16 mt-20">
          <button onClick={() => handleUpdateVerification('REJECTED')} className="btn-decision-reject">
            <XCircle size={16} /> Reject Accreditation
          </button>
          <button onClick={() => handleUpdateVerification('VERIFIED')} className="btn-decision-approve">
            <CheckCircle2 size={16} /> Verify & Approve Organisation
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminOrganizationDetails;
