import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Building2, ArrowRight, ArrowLeft } from 'lucide-react';
import AuthLayout from '../../components/AuthLayout';
import TermsConsentModal from '../../components/TermsConsentModal';
import './RegisterRoleSelection.css';

const RegisterRoleSelection = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null); // 'STUDENT' or 'ORGANIZATION'
  const [showTermsModal, setShowTermsModal] = useState(false);

  const handleRoleCardClick = (role) => {
    setSelectedRole(role);
    setShowTermsModal(true);
  };

  const handleContinueClick = () => {
    if (selectedRole) {
      setShowTermsModal(true);
    }
  };

  const handleProceedToForm = () => {
    setShowTermsModal(false);
    if (selectedRole === 'STUDENT') {
      navigate('/register/student');
    } else if (selectedRole === 'ORGANIZATION') {
      navigate('/register/organization');
    }
  };

  return (
    <AuthLayout illustrationType="signup">
      <div className="auth-header-row">
        <Link to="/" className="back-arrow-btn" aria-label="Back to home">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="auth-title">CREATE ACCOUNT</h1>
      </div>

      <p className="auth-subtitle mb-24">Select your account type to proceed with registration.</p>

      {/* Role Selection Options */}
      <div className="role-selection-stack mb-24">
        <div
          onClick={() => handleRoleCardClick('STUDENT')}
          className={`role-select-card ${selectedRole === 'STUDENT' ? 'selected' : ''}`}
        >
          <div className="role-icon-circle">
            <User size={24} color="#564468" />
          </div>
          <div className="role-text-info">
            <h3 className="role-card-title">Student Account</h3>
            <p className="role-card-desc">Apply for scholarships, track applications, and receive awards.</p>
          </div>
          <input
            type="radio"
            name="accountType"
            checked={selectedRole === 'STUDENT'}
            onChange={() => handleRoleCardClick('STUDENT')}
            className="role-radio-input"
          />
        </div>

        <div
          onClick={() => handleRoleCardClick('ORGANIZATION')}
          className={`role-select-card ${selectedRole === 'ORGANIZATION' ? 'selected' : ''}`}
        >
          <div className="role-icon-circle">
            <Building2 size={24} color="#564468" />
          </div>
          <div className="role-text-info">
            <h3 className="role-card-title">Organization Owner (Provider)</h3>
            <p className="role-card-desc">Create scholarship programs, review applications, and disburse awards.</p>
          </div>
          <input
            type="radio"
            name="accountType"
            checked={selectedRole === 'ORGANIZATION'}
            onChange={() => handleRoleCardClick('ORGANIZATION')}
            className="role-radio-input"
          />
        </div>
      </div>

      <button
        onClick={handleContinueClick}
        className="btn-auth-submit mt-12"
        disabled={!selectedRole}
      >
        Continue <ArrowRight size={18} />
      </button>

      <div className="auth-bottom-switch mt-20">
        <span>Already have an account? </span>
        <Link to="/login" className="switch-link">
          Sign In
        </Link>
      </div>

      {/* Terms & Conditions Centered Modal Overlay */}
      <TermsConsentModal
        isOpen={showTermsModal}
        roleTitle={selectedRole === 'ORGANIZATION' ? 'Organization Owner' : 'Student'}
        onClose={() => setShowTermsModal(false)}
        onProceed={handleProceedToForm}
      />
    </AuthLayout>
  );
};

export default RegisterRoleSelection;
