import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { MailCheck, ShieldCheck, AlertTriangle, ArrowRight, UserCheck, Lock, User, Phone, BadgeCheck, Building2, Mail } from 'lucide-react';
import authService, { normalizeRole } from '../../services/authService';
import InputField from '../../components/InputField';

const AcceptInvitationPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
    phone: '',
    employeeId: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!token) {
      setError('No invitation token provided. Please use the invitation link sent to your email.');
      setLoading(false);
      return;
    }

    const fetchInvitation = async () => {
      try {
        setLoading(true);
        const data = await authService.getInvitationDetails(token);
        setInvitation(data);
        if (data) {
          setFormData(prev => ({
            ...prev,
            firstName: data.firstName || prev.firstName,
            lastName: data.lastName || prev.lastName,
            phone: data.phone || prev.phone,
            employeeId: data.employeeId || prev.employeeId
          }));
        }
      } catch (err) {
        setError(err.message || 'Invalid or expired organization invitation token.');
      } finally {
        setLoading(false);
      }
    };

    fetchInvitation();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required.';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required.';

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?])[A-Za-z\d@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/;
    if (!formData.password) newErrors.password = 'Password is required.';
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters long.';
    else if (!passwordRegex.test(formData.password)) newErrors.password = 'Password must contain upper, lower, digit & special character.';

    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match.';

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      return;
    }

    try {
      setSubmitting(true);
      const res = await authService.acceptInvitation(token, {
        token,
        email: invitation?.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        password: formData.password,
        phone: formData.phone,
        employeeId: formData.employeeId,
        employeeOfficeId: formData.employeeId
      });

      const role = normalizeRole(res?.role || invitation?.role);
      setSuccess(true);

      setTimeout(() => {
        if (role === 'VERIFIER') {
          navigate('/verifier/dashboard');
        } else if (role === 'TRANSACTION_MANAGER' || role === 'FINANCIAL_MANAGER') {
          navigate('/transaction/dashboard');
        } else {
          navigate('/owner/dashboard');
        }
      }, 1800);
    } catch (err) {
      setError(err.message || 'Failed to accept organization invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="public-page-wrapper">
        <Navbar />
        <div className="container py-60 text-center max-w-500 mx-auto" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div className="p-40 bg-white rounded-2xl border shadow-sm" style={{ padding: '40px', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E6DFD5' }}>
            <p className="text-sm font-semibold text-slate-700">Verifying Organization Invitation Token...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !invitation) {
    return (
      <div className="public-page-wrapper">
        <Navbar />
        <div className="container py-60 text-center max-w-550 mx-auto" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div className="p-40 bg-white rounded-2xl border border-rose-200 shadow-sm" style={{ padding: '40px', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #FCA5A5' }}>
            <AlertTriangle size={48} color="#DC2626" style={{ margin: '0 auto 16px auto' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1F2937', marginBottom: '8px' }}>Invitation Verification Failed</h2>
            <p style={{ color: '#4B5563', fontSize: '0.875rem', marginBottom: '24px' }}>{error}</p>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 24px', background: '#564468', color: '#FFFFFF', borderRadius: '8px', fontWeight: 700, fontSize: '0.875rem', textDecoration: 'none' }}>
              Return to Login Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const roleNormalized = normalizeRole(invitation?.role);
  const roleDisplay = (roleNormalized === 'VERIFIER' || roleNormalized === 'REVIEWER') ? 'Verification Officer' : 'Disbursement Officer';

  if (success) {
    return (
      <div className="public-page-wrapper">
        <Navbar />
        <div className="container py-60 text-center max-w-550 mx-auto" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div className="p-40 bg-white rounded-2xl border border-emerald-200 shadow-sm" style={{ padding: '40px', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #A7F3D0' }}>
            <div style={{ width: '56px', height: '56px', backgroundColor: '#ECFDF5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
              <UserCheck size={32} color="#10B981" />
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1F2937', marginBottom: '8px' }}>Account Activated Successfully!</h2>
            <p style={{ color: '#4B5563', fontSize: '0.875rem', marginBottom: '20px' }}>
              Your account has been activated successfully. You have been added as a <strong>{roleDisplay}</strong> for <strong>{invitation?.organizationName || 'your organization'}</strong>.
            </p>
            <p style={{ fontSize: '0.8rem', color: '#6D28D9', fontWeight: 600 }}>Redirecting to {roleDisplay} Dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="public-page-wrapper">
      <Navbar />

      <div className="container py-40 animate-fade-in" style={{ padding: '40px 20px', maxWidth: '800px', margin: '0 auto' }}>
        <div className="wizard-container-centered">
          
          {/* HEADER */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ width: '52px', height: '52px', backgroundColor: '#F3E8FF', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto' }}>
              <MailCheck size={26} color="#564468" />
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple)', margin: 0 }}>Accept Member Invitation</h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              You have been invited to join <strong>{invitation?.organizationName}</strong> as an authorized <strong>{roleDisplay}</strong>.
            </p>
          </div>

          {/* MAIN WIZARD CARD */}
          <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '32px', boxShadow: 'var(--shadow-sm)' }}>
            
            {/* INVITATION SUMMARY CALLOUT PANEL */}
            <div style={{ padding: '20px', backgroundColor: '#FAF5FF', border: '1px solid #E9D5FF', borderRadius: '12px', marginBottom: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#1F2937', fontSize: '0.875rem' }}>
                  <Building2 size={18} color="#564468" />
                  <span>Invitation Details</span>
                </div>
                <span style={{ backgroundColor: '#564468', color: '#FFFFFF', fontWeight: 700, padding: '4px 12px', borderRadius: '12px', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {roleDisplay}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#FFFFFF', padding: '12px', borderRadius: '10px', border: '1px solid #F3E8FF' }}>
                  <Mail size={16} color="#564468" />
                  <div>
                    <span style={{ color: '#6B7280', display: 'block', fontSize: '0.65rem', textTransform: 'uppercase' }}>Invited Email (Locked)</span>
                    <strong style={{ color: '#1F2937' }}>{invitation?.email}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#FFFFFF', padding: '12px', borderRadius: '10px', border: '1px solid #F3E8FF' }}>
                  <Building2 size={16} color="#564468" />
                  <div>
                    <span style={{ color: '#6B7280', display: 'block', fontSize: '0.65rem', textTransform: 'uppercase' }}>Organization</span>
                    <strong style={{ color: '#1F2937' }}>{invitation?.organizationName}</strong>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div style={{ backgroundColor: '#FEE2E2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '12px 16px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            {/* FORM INPUTS */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <InputField
                  label="First Name *"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  error={fieldErrors.firstName}
                  placeholder="First Name"
                  icon={User}
                />

                <InputField
                  label="Last Name *"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  error={fieldErrors.lastName}
                  placeholder="Last Name"
                  icon={User}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <InputField
                  label="Mobile Phone Number"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  error={fieldErrors.phone}
                  placeholder="10-digit mobile number"
                  icon={Phone}
                />

                <InputField
                  label="Employee / Officer ID"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  error={fieldErrors.employeeId}
                  placeholder="e.g. EMP-1029"
                  icon={BadgeCheck}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', paddingTop: '16px', borderTop: '1px solid #F3F4F6' }}>
                <InputField
                  label="Account Password *"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  error={fieldErrors.password}
                  placeholder="••••••••••••••••"
                  helperText="Must contain upper, lower, digit & special char"
                  icon={Lock}
                />

                <InputField
                  label="Confirm Password *"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={fieldErrors.confirmPassword}
                  placeholder="••••••••••••••••"
                  icon={Lock}
                />
              </div>

              {/* ACTION FOOTER */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '20px', borderTop: '1px solid #F3F4F6' }}>
                <Link to="/login" style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #D1D5DB', background: '#FFFFFF', color: '#374151', textDecoration: 'none', fontWeight: 600, fontSize: '0.875rem' }}>
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 24px', borderRadius: '8px', border: 'none', background: '#564468', color: '#FFFFFF', fontWeight: 700, fontSize: '0.875rem', cursor: submitting ? 'not-allowed' : 'pointer' }}
                >
                  {submitting ? 'Activating Account...' : 'Accept Invitation & Activate Account'} <ArrowRight size={16} />
                </button>
              </div>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AcceptInvitationPage;
