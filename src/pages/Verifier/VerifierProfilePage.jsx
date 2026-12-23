import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Building2, ShieldCheck, CreditCard, Edit, CheckCircle2, AlertCircle } from 'lucide-react';
import organizationService from '../../services/organizationService';
import authService from '../../services/authService';

const VerifierProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const currentUser = authService.getCurrentUser();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await organizationService.getProfile();
      if (data) {
        setProfile(data);
        setFormData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          phone: data.phone || ''
        });
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.firstName.trim()) {
      setErrorMsg('First name is required.');
      return;
    }

    setSaving(true);
    try {
      const updatedData = await organizationService.updateProfile({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone.trim()
      });

      if (updatedData) {
        setProfile(updatedData);
        setSuccessMsg('Your profile name and credentials have been updated successfully in the database.');
        setIsEditing(false);
      }
    } catch (err) {
      console.error('Profile update failed:', err);
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const fullName = profile?.firstName
    ? `${profile.firstName} ${profile.lastName || ''}`.trim()
    : currentUser?.email?.split('@')[0] || 'Verifier Officer';

  const designation = profile?.designation || 'Verification Officer';
  const orgName = profile?.organizationName || 'Cambridge Education Board';
  const empId = profile?.employeeId || 'EMP-1001';

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#564468', margin: 0 }}>
            My Verifier Profile
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#7E7687', margin: '4px 0 0 0' }}>
            Personal verification credentials and assigned organization membership.
          </p>
        </div>

        {!loading && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: '#564468',
              color: '#FFFFFF',
              fontSize: '0.82rem',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <Edit size={14} /> Edit Profile Name
          </button>
        )}
      </div>

      {successMsg && (
        <div style={{ padding: '12px 16px', backgroundColor: '#E8F5E9', border: '1px solid #C8E6C9', borderRadius: '8px', color: '#2E7D32', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={16} /> {successMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ padding: '12px 16px', backgroundColor: '#FFEBEE', border: '1px solid #FFCDD2', borderRadius: '8px', color: '#C62828', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> {errorMsg}
        </div>
      )}

      {loading ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E6DFD5', padding: '40px', textAlign: 'center', color: '#7E7687' }}>
          Loading verifier profile...
        </div>
      ) : isEditing ? (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E6DFD5', padding: '28px', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#564468', margin: '0 0 16px 0' }}>
            Update Profile Information
          </h2>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '500px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#564468', marginBottom: '6px' }}>First Name</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                placeholder="e.g. Aashiha"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E6DFD5', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#564468', marginBottom: '6px' }}>Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                placeholder="e.g. Verma"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E6DFD5', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#564468', marginBottom: '6px' }}>Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="e.g. 9876543210"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E6DFD5', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  backgroundColor: '#564468',
                  color: '#FFFFFF',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  border: 'none',
                  cursor: saving ? 'wait' : 'pointer'
                }}
              >
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  color: '#4A4252',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  border: '1px solid #E6DFD5',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E6DFD5', padding: '28px', boxShadow: 'var(--shadow-sm)' }}>
          
          {/* Top Info Banner */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', paddingBottom: '24px', borderBottom: '1px solid #E6DFD5', marginBottom: '24px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, #7C6C8E 0%, #4B3B5B 100%)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.5rem' }}>
              {fullName[0]?.toUpperCase() || 'V'}
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#564468', margin: 0 }}>{fullName}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#564468', backgroundColor: '#F4EEF8', padding: '3px 10px', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px', border: '1px solid #D5C9DE' }}>
                  <ShieldCheck size={13} color="#7C6C8E" /> {designation}
                </span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#2E7D32', backgroundColor: '#E8F5E9', padding: '3px 10px', borderRadius: '12px' }}>
                  ● Active Member
                </span>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '0.85rem' }}>
            <div style={{ padding: '14px', backgroundColor: '#FAF6F0', borderRadius: '10px', border: '1px solid #E6DFD5' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7C6C8E', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', marginBottom: '4px' }}>
                <Building2 size={14} color="#7C6C8E" /> Assigned Organization
              </span>
              <strong style={{ color: '#564468', fontSize: '0.9rem' }}>{orgName}</strong>
            </div>

            <div style={{ padding: '14px', backgroundColor: '#FAF6F0', borderRadius: '10px', border: '1px solid #E6DFD5' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7C6C8E', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', marginBottom: '4px' }}>
                <CreditCard size={14} color="#7C6C8E" /> Employee / Office ID
              </span>
              <strong style={{ color: '#564468', fontSize: '0.9rem' }}>{empId}</strong>
            </div>

            <div style={{ padding: '14px', backgroundColor: '#FAF6F0', borderRadius: '10px', border: '1px solid #E6DFD5' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7C6C8E', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', marginBottom: '4px' }}>
                <Mail size={14} color="#7C6C8E" /> Email Address
              </span>
              <strong style={{ color: '#564468', fontSize: '0.9rem' }}>{currentUser?.email || profile?.email || 'N/A'}</strong>
            </div>

            <div style={{ padding: '14px', backgroundColor: '#FAF6F0', borderRadius: '10px', border: '1px solid #E6DFD5' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7C6C8E', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', marginBottom: '4px' }}>
                <Phone size={14} color="#7C6C8E" /> Phone Number
              </span>
              <strong style={{ color: '#564468', fontSize: '0.9rem' }}>{profile?.phone || '+91-9876543210'}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifierProfilePage;
