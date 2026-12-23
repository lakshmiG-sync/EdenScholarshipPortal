import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Edit2, ShieldCheck, CheckCircle2, Upload, Plus, FileText, ChevronRight, Award, Landmark, AlertTriangle } from 'lucide-react';
import organizationService from '../../../services/organizationService';
import './OrganizationProfile.css';

const OrganizationProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [members, setMembers] = useState([]);
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      organizationService.getOrganizationDetail(),
      organizationService.getMembers(),
      organizationService.getOwnerScholarships()
    ]).then(([p, m, s]) => {
      if (cancelled) return;
      if (p.status === 'fulfilled') setProfile(p.value?.profile || p.value);
      else setError('Failed to load organization profile.');
      if (m.status === 'fulfilled') setMembers(Array.isArray(m.value) ? m.value : []);
      if (s.status === 'fulfilled') setScholarships(Array.isArray(s.value) ? s.value : []);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="dashboard-loading">Loading Organization Profile...</div>;

  if (!profile) {
    return (
      <div className="org-profile-page animate-fade-in">
        <p className="comm-error-text">{error || 'Organization profile could not be loaded.'}</p>
      </div>
    );
  }

  const verificationStatus = (profile.verificationStatus || 'PENDING').toUpperCase();
  const isVerified = verificationStatus === 'APPROVED' || verificationStatus === 'VERIFIED';

  return (
    <div className="org-profile-page animate-fade-in">
      <div className="comm-subpage-header">
        <div>
          <h1 className="comm-subpage-title">Organization Profile</h1>
          <p className="comm-subpage-subtitle">Dashboard &gt; Organization Profile</p>
        </div>
        <button onClick={() => navigate('/owner/organization')} className="btn-create-sch" disabled>
          <Edit2 size={16} /> Edit Profile
        </button>
      </div>

      {/* TOP BANNER CARD */}
      <div className="org-top-banner-card">
        <div className="org-banner-left">
          <div className="org-logo-emblem">
            <Landmark size={36} color="#564468" />
          </div>
          <div className="org-title-col">
            <div className="name-badges-row">
              <h2 className="org-name-text">{profile.organizationName}</h2>
              <span className={`verified-org-pill ${isVerified ? '' : 'pending-org-pill'}`}>
                <ShieldCheck size={14} /> {isVerified ? 'Verified Organization' : `Verification ${verificationStatus}`}
              </span>
            </div>

            <div className="meta-tags-row">
              <span className="meta-tag"><Building2 size={14} /> {profile.organizationType || 'Registered Provider'}</span>
              <span className="meta-tag">• {profile.state || ''}{profile.district ? `, ${profile.district}` : ''}</span>
            </div>
          </div>
        </div>

        <div className="org-banner-right">
          <div className="reg-info-item">
            <span>Registration No.</span>
            <strong>{profile.registrationNumber || 'N/A'}</strong>
          </div>
          <div className="reg-info-item">
            <span>Joined</span>
            <strong>{profile.joinedDate || '—'}</strong>
          </div>
          <span className={`status-pill ${isVerified ? 'completed' : 'pending'}`}>{isVerified ? 'Active' : verificationStatus}</span>
        </div>
      </div>

      {/* MAIN GRID 3 COLUMNS */}
      <div className="org-main-sections-grid">
        {/* Organization Information */}
        <div className="org-card-box">
          <div className="flex-between mb-16">
            <h3 className="card-sub-title">Organization Information</h3>
          </div>

          <div className="display-fields-grid single-col">
            <div className="display-field-item">
              <span>Organization Name</span>
              <strong>{profile.organizationName}</strong>
            </div>
            <div className="display-field-item">
              <span>Organization Type</span>
              <strong>{profile.organizationType || 'N/A'}</strong>
            </div>
            <div className="display-field-item">
              <span>Official Email</span>
              <strong>{profile.officialEmail || profile.email || 'N/A'}</strong>
            </div>
            <div className="display-field-item">
              <span>Official Phone</span>
              <strong>{profile.officialPhone || profile.phone || 'N/A'}</strong>
            </div>
            <div className="display-field-item">
              <span>Website</span>
              <strong className="text-purple">{profile.website || 'N/A'}</strong>
            </div>
            <div className="display-field-item">
              <span>Address</span>
              <strong>{profile.officeAddress || 'N/A'}</strong>
            </div>
            <div className="display-field-item">
              <span>Tax Identifier (PAN)</span>
              <strong>{profile.panNumber || 'N/A'}</strong>
            </div>
          </div>
        </div>

        {/* Verification & Documents */}
        <div className="org-card-box">
          <h3 className="card-sub-title mb-16">Verification & Documents</h3>
          <div className="verification-items-list">
            {(profile.documents || []).length === 0 && (
              <p className="comm-loading-text">No documents on record.</p>
            )}
            {(profile.documents || []).slice(0, 6).map((doc) => (
              <div className="ver-item-row" key={doc.id}>
                <span>
                  {doc.verificationStatus === 'APPROVED'
                    ? <CheckCircle2 size={16} color="#2E7D32" />
                    : <AlertTriangle size={16} color="#B26A00" />}
                  {' '}{doc.documentName || doc.documentType}
                </span>
                <span className={`status-pill ${doc.verificationStatus === 'APPROVED' ? 'completed' : 'pending'}`}>
                  {doc.verificationStatus || 'PENDING'}
                </span>
              </div>
            ))}
          </div>

          <div className="ver-actions-row mt-20">
            <button className="btn-view-all-docs" disabled><FileText size={14} /> View All Documents</button>
            <button className="btn-upload-new-doc" disabled><Upload size={14} /> Upload New Document</button>
          </div>
        </div>

        {/* Organization Members */}
        <div className="org-card-box">
          <div className="flex-between mb-16">
            <h3 className="card-sub-title">Organization Members</h3>
            <button onClick={() => navigate('/owner/members')} className="btn-edit-link"><Plus size={12} /> Manage Members</button>
          </div>

          <div className="members-stack-list">
            {members.slice(0, 6).map((m) => (
              <div key={m.id} className="member-stack-item">
                <div className="member-avatar-img member-initials">
                  {`${m.firstName || ''} ${m.lastName || ''}`.trim().split(' ').map(w => w[0]).slice(0, 2).join('')}
                </div>
                <div className="member-info">
                  <strong>{m.firstName} {m.lastName}</strong>
                  <span>{(m.role || '').replace(/_/g, ' ')}{m.isPrimaryRepresentative ? ' · Primary' : ''}</span>
                </div>
                <span className={`status-pill ${m.status === 'ACTIVE' ? 'completed' : 'pending'}`}>{m.status || 'ACTIVE'}</span>
              </div>
            ))}
            {members.length === 0 && <p className="comm-loading-text">No members on record.</p>}
          </div>
        </div>
      </div>

      {/* LOWER GRID: MANAGED SCHOLARSHIPS & QUICK ACTIONS */}
      <div className="org-lower-sections-grid mt-24">
        {/* Managed Scholarships */}
        <div className="org-card-box">
          <div className="flex-between mb-16">
            <h3 className="card-sub-title">Managed Scholarships</h3>
            <button onClick={() => navigate('/owner/scholarships')} className="btn-edit-link">View All →</button>
          </div>

          <div className="managed-sch-list">
            {scholarships.slice(0, 5).map((sch) => (
              <div key={sch.id} className="managed-sch-item">
                <Award size={18} color="#564468" />
                <strong>{sch.title}</strong>
                <span className={`status-pill ${(sch.status || '').toLowerCase().replace(/\s+/g, '-')}`}>
                  {(sch.status || '').replace(/_/g, ' ')}
                </span>
              </div>
            ))}
            {scholarships.length === 0 && <p className="comm-loading-text">No scholarships yet.</p>}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="org-card-box">
          <h3 className="card-sub-title mb-16">Quick Actions</h3>
          <div className="quick-actions-column">
            <button onClick={() => navigate('/owner/scholarships/create')} className="quick-action-row-btn">
              <span>Create New Scholarship</span> <ChevronRight size={16} />
            </button>
            <button onClick={() => navigate('/owner/members')} className="quick-action-row-btn">
              <span>Invite Organization Member</span> <ChevronRight size={16} />
            </button>
            <button onClick={() => navigate('/owner/reports')} className="quick-action-row-btn">
              <span>Download Organization Report</span> <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationProfile;
