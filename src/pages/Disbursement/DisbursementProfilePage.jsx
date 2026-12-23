import React, { useState, useEffect } from 'react';
import { User, ShieldCheck, Mail, Phone, Building, Save } from 'lucide-react';
import organizationService from '../../services/organizationService';
import authService from '../../services/authService';
import './DisbursementDashboard.css';

const DisbursementProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    organizationService.getProfile()
      .then(data => { if (data) setProfile(data); })
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  const firstName = profile?.firstName || profile?.name?.split(' ')[0] || '';
  const lastName = profile?.lastName || (profile?.name?.split(' ')[1] || '');
  const email = profile?.email || currentUser?.email || '';
  const phone = profile?.phone || '';
  const designation = profile?.designation || 'Disbursement Manager';
  const orgName = profile?.organizationName || 'Eden Scholarship Council';

  return (
    <div className="disbursement-dashboard-root">
      
      {/* HEADER BANNER */}
      <div className="disbursement-header-card">
        <div className="disbursement-header-left">
          <div className="header-icon-box">
            <User size={24} />
          </div>
          <div>
            <h1 className="disbursement-header-title">Officer Profile</h1>
            <p className="disbursement-header-sub">Manage your official Disbursement Manager account details</p>
          </div>
        </div>
      </div>

      {/* PROFILE DETAILS CARD */}
      <div className="disbursement-card">
        <div className="card-title-row">
          <h3 className="card-title">
            <ShieldCheck size={18} color="#2D1557" /> Personal & Account Information
          </h3>
        </div>

        <div className="profile-form-grid">
          <div className="form-group-custom">
            <label className="form-label-custom">First Name</label>
            <input type="text" readOnly value={firstName} className="form-input-custom" style={{ backgroundColor: '#FAF8F5' }} />
          </div>

          <div className="form-group-custom">
            <label className="form-label-custom">Last Name</label>
            <input type="text" readOnly value={lastName} className="form-input-custom" style={{ backgroundColor: '#FAF8F5' }} />
          </div>

          <div className="form-group-custom">
            <label className="form-label-custom">Official Email Address</label>
            <input type="email" readOnly value={email} className="form-input-custom" style={{ backgroundColor: '#FAF8F5' }} />
          </div>

          <div className="form-group-custom">
            <label className="form-label-custom">Phone Number</label>
            <input type="text" readOnly value={phone || '+91 9876543210'} className="form-input-custom" style={{ backgroundColor: '#FAF8F5' }} />
          </div>

          <div className="form-group-custom">
            <label className="form-label-custom">Official Designation</label>
            <input type="text" readOnly value={designation} className="form-input-custom" style={{ backgroundColor: '#FAF8F5' }} />
          </div>

          <div className="form-group-custom">
            <label className="form-label-custom">Organization</label>
            <input type="text" readOnly value={orgName} className="form-input-custom" style={{ backgroundColor: '#FAF8F5' }} />
          </div>
        </div>
      </div>

    </div>
  );
};

export default DisbursementProfilePage;
