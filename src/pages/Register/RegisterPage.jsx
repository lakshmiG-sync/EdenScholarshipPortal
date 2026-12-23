import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Step1PersonalDetails from './Step1PersonalDetails';
import Step2EducationalDetails from './Step2EducationalDetails';
import Step3FinancialDetails from './Step3FinancialDetails';
import Step4UploadDocuments from './Step4UploadDocuments';
import Step5VerificationProcess from './Step5VerificationProcess';
import authService from '../../services/authService';
import studentService from '../../services/studentService';
import { Check, ArrowRight, ArrowLeft, Save } from 'lucide-react';
import './RegisterPage.css';

const defaultFormData = {
  // Step 1: Personal
  firstName: '',
  lastName: '',
  dob: '',
  gender: 'Female',
  flatNo: '',
  address: '',
  pinCode: '',
  city: '',
  state: '',
  country: 'India',
  mobile: '',
  altMobile: '',
  email: '',
  emailVerified: false,
  password: '',
  confirmPassword: '',

  // Step 2: Education
  aadhaarNumber: '',
  aadhaarVerified: false,
  academicHistory: [],

  // Step 3: Financial
  supportSource: '',
  selfEmploymentStatus: '',
  selfEmployerName: '',
  selfOccupation: '',
  selfMonthlyIncome: '',
  selfAnnualIncome: '',
  guardians: [],
  hardshipReason: '',

  // Step 4: Documents
  documents: {},
  customDocuments: []
};

const DRAFT_KEY = 'eden_student_registration_draft_guest';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [saveAlert, setSaveAlert] = useState('');
  const [apiError, setApiError] = useState('');
  const [errors, setErrors] = useState({});

  // Unified Form State initialized strictly with default empty values for NEW REGISTRATION
  const [formData, setFormData] = useState(defaultFormData);

  // Initialize new registration flow on mount; check ONLY for explicit unsent local draft
  useEffect(() => {
    const savedDraft = localStorage.getItem(DRAFT_KEY);
    if (savedDraft) {
      const userWantsDraft = window.confirm("An unsent registration draft was found. Would you like to continue editing it?");
      if (userWantsDraft) {
        try {
          setFormData(JSON.parse(savedDraft));
        } catch (e) {
          console.error('Failed to parse local draft:', e);
          localStorage.removeItem(DRAFT_KEY);
          setFormData(defaultFormData);
        }
      } else {
        localStorage.removeItem(DRAFT_KEY);
        setFormData(defaultFormData);
      }
    } else {
      setFormData(defaultFormData);
    }
  }, []);

  // Action to reset state completely for a fresh new student registration
  const handleRegisterAnother = () => {
    authService.logout();
    setFormData(defaultFormData);
    setCurrentStep(1);
    setErrors({});
    setApiError('');
    setSaveAlert('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Validation function per step with Field-Level Errors & Auto Focus/Scroll
  const validateCurrentStep = () => {
    const errs = {};
    if (currentStep === 1) {
      if (!formData.firstName.trim()) errs.firstName = 'First Name is required.';
      if (!formData.lastName.trim()) errs.lastName = 'Last Name is required.';
      if (!formData.dob) errs.dob = 'Date of Birth is required.';
      else if (new Date(formData.dob) > new Date()) errs.dob = 'DOB cannot be a future date.';

      if (!formData.gender || formData.gender === 'Select Gender') errs.gender = 'Gender is required.';
      if (!formData.address.trim()) errs.address = 'Address is required.';
      if (!formData.pinCode || formData.pinCode.length !== 6 || !/^\d{6}$/.test(formData.pinCode)) {
        errs.pinCode = 'Valid 6-digit Pin Code required.';
      }
      if (!formData.city.trim()) errs.city = 'City is required.';
      if (!formData.state.trim()) errs.state = 'State is required.';
      if (!formData.country.trim()) errs.country = 'Country is required.';

      const phoneRegex = /^[6-9]\d{9}$/;
      if (!formData.mobile || !phoneRegex.test(formData.mobile)) {
        errs.mobile = 'Phone number must be a valid 10-digit mobile number starting with 6-9.';
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!formData.email || !emailRegex.test(formData.email.trim())) {
        errs.email = 'Please enter a valid email address.';
      } else if (!formData.emailVerified) {
        errs.email = 'Email address has not been verified via OTP. Please click "Send OTP" to verify your email.';
      }

      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?])[A-Za-z\d@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/;
      if (!formData.password) {
        errs.password = 'Password is required.';
      } else if (formData.password.length < 8) {
        errs.password = 'Password must be at least 8 characters long.';
      } else if (!passwordRegex.test(formData.password)) {
        errs.password = 'Password must contain uppercase, lowercase, digit, and special character.';
      }

      if (!formData.confirmPassword) {
        errs.confirmPassword = 'Please confirm your password.';
      } else if (formData.password !== formData.confirmPassword) {
        errs.confirmPassword = 'Confirm Password does not match Password.';
      }
    }

    if (currentStep === 2) {
      const rawAadhaar = (formData.aadhaarNumber || '').trim();
      if (!rawAadhaar) {
        errs.aadhaarNumber = 'Aadhaar number is required.';
      } else if (!/^\d{12}$/.test(rawAadhaar)) {
        errs.aadhaarNumber = 'Please enter a valid 12-digit Aadhaar number.';
      } else if (!formData.aadhaarVerified) {
        errs.aadhaarNumber = 'Aadhaar card verification via OTP is required before proceeding to Step 3.';
      }

      if (!formData.academicHistory || formData.academicHistory.length === 0) {
        errs.educationList = 'Please add at least one education record before proceeding.';
      }
    }

    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      const firstErrorKey = Object.keys(errs)[0];
      const el = document.getElementById(firstErrorKey);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
      return false;
    }
    return true;
  };

  const handleNextStep = async () => {
    setApiError('');
    if (validateCurrentStep()) {
      try {
        if (currentStep === 1) {
          const payload = {
            email: formData.email,
            password: formData.password,
            firstName: formData.firstName,
            lastName: formData.lastName,
            dob: formData.dob,
            gender: formData.gender,
            address: formData.address,
            pinCode: formData.pinCode,
            city: formData.city,
            state: formData.state,
            country: formData.country,
            mobile: formData.mobile,
            altMobile: formData.altMobile,
            aadhaarNumber: formData.aadhaarNumber
          };
          
          // Register a NEW student account
          const response = await authService.registerStudent(payload);
          if (response) {
            setSaveAlert('Account registered successfully! Proceeding to Step 2.');
            setTimeout(() => setSaveAlert(''), 2500);
          }
        } else if (currentStep === 2) {
          await studentService.updateProfile({
            firstName: formData.firstName,
            lastName: formData.lastName,
            dob: formData.dob,
            gender: formData.gender,
            flatNo: formData.flatNo,
            streetAddress: formData.address,
            pinCode: formData.pinCode,
            city: formData.city,
            state: formData.state,
            country: formData.country,
            phone: formData.mobile,
            alternatePhone: formData.altMobile,
            aadhaarNumber: formData.aadhaarNumber,
            aadhaarVerified: formData.aadhaarVerified
          });
        } else if (currentStep === 3) {
          const fundingScenarioMap = {
            'Self Earning Only': 'SELF',
            'Parent / Guardian Only': 'PARENT',
            'Both Self and Parent/Guardian': 'BOTH',
            'No Regular Income': 'NONE'
          };

          await studentService.updateFinancialDetails({
            fundingScenario: fundingScenarioMap[formData.supportSource] || 'PARENT',
            studentEmploymentStatus: formData.selfEmploymentStatus || '',
            studentEmployer: formData.selfEmployerName || '',
            studentOccupation: formData.selfOccupation || '',
            studentAnnualIncome: parseFloat(formData.selfAnnualIncome) || 0,
            hardshipReason: formData.hardshipReason || ''
          });
        }

        if (currentStep < 5) {
          setCurrentStep(currentStep + 1);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } catch (err) {
        const msg = err.message || 'Action failed.';
        // Field Level Error Mapping for Duplicate Account Conflicts
        const newErrs = {};
        if (msg.toLowerCase().includes('email')) {
          newErrs.email = msg;
        } else if (msg.toLowerCase().includes('mobile') || msg.toLowerCase().includes('phone')) {
          newErrs.mobile = msg;
        } else if (msg.toLowerCase().includes('aadhaar')) {
          newErrs.aadhaarNumber = msg;
        } else {
          setApiError(msg);
        }

        if (Object.keys(newErrs).length > 0) {
          setErrors(newErrs);
          const firstKey = Object.keys(newErrs)[0];
          const el = document.getElementById(firstKey);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.focus();
          }
        }
      }
    }
  };

  const handleSidebarStepClick = (targetStep) => {
    if (targetStep === currentStep) return;

    // Allow navigating back to previously completed steps
    if (targetStep < currentStep) {
      setCurrentStep(targetStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Block forward sidebar jumps to uncompleted future steps
    setApiError('Forward sidebar navigation is locked. Please complete all required fields on the current step and click "Next Step" to proceed.');
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSaveDraft = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
    setSaveAlert('Progress saved to draft successfully!');
    setTimeout(() => setSaveAlert(''), 2500);
  };

  return (
    <div className="register-page-wrapper">
      <Navbar />

      <div className="container register-main-container py-36">
        {/* Left Vertical Progress Sidebar */}
        <aside className="register-sidebar">
          <h2 className="sidebar-main-title">Student Registration</h2>
          <p className="sidebar-subtitle mb-24">Complete 5 steps to verify your account</p>
          <br></br>
          <div className="sidebar-steps-list">
            <div
              className={`sidebar-step ${currentStep === 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}
              onClick={() => handleSidebarStepClick(1)}
            >
              <div className="step-badge">{currentStep > 1 ? <Check size={16} /> : 1}</div>
              <span className="step-name">Personal Details</span>
            </div>

            <div
              className={`sidebar-step ${currentStep === 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''} ${currentStep < 2 ? 'disabled' : ''}`}
              onClick={() => handleSidebarStepClick(2)}
              title={currentStep < 2 ? "Complete Step 1 first" : "Educational Details"}
            >
              <div className="step-badge">{currentStep > 2 ? <Check size={16} /> : 2}</div>
              <span className="step-name">Educational Details</span>
            </div>

            <div
              className={`sidebar-step ${currentStep === 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''} ${currentStep < 3 ? 'disabled' : ''}`}
              onClick={() => handleSidebarStepClick(3)}
              title={currentStep < 3 ? "Complete previous steps first" : "Financial Details"}
            >
              <div className="step-badge">{currentStep > 3 ? <Check size={16} /> : 3}</div>
              <span className="step-name">Financial Details</span>
            </div>

            <div
              className={`sidebar-step ${currentStep === 4 ? 'active' : ''} ${currentStep > 4 ? 'completed' : ''} ${currentStep < 4 ? 'disabled' : ''}`}
              onClick={() => handleSidebarStepClick(4)}
              title={currentStep < 4 ? "Complete previous steps first" : "Upload Documents"}
            >
              <div className="step-badge">{currentStep > 4 ? <Check size={16} /> : 4}</div>
              <span className="step-name">Upload Documents</span>
            </div>

            <div
              className={`sidebar-step ${currentStep === 5 ? 'active' : ''} ${currentStep < 5 ? 'disabled' : ''}`}
              onClick={() => handleSidebarStepClick(5)}
              title={currentStep < 5 ? "Complete registration steps first" : "Verification Process"}
            >
              <div className="step-badge">5</div>
              <span className="step-name">Verification Process</span>
            </div>
          </div>
        </aside>

        {/* Main Content Form Panel */}
        <main className="register-form-panel">
          {saveAlert && <div className="auth-success-alert mb-16">{saveAlert}</div>}
          {apiError && <div className="auth-error-alert mb-16">{apiError}</div>}

          {/* STEP 1: PERSONAL DETAILS */}
          {currentStep === 1 && (
            <Step1PersonalDetails
              formData={formData}
              setFormData={setFormData}
              errors={errors}
            />
          )}

          {/* STEP 2: EDUCATIONAL DETAILS */}
          {currentStep === 2 && (
            <Step2EducationalDetails
              formData={formData}
              setFormData={setFormData}
              errors={errors}
            />
          )}

          {/* STEP 3: FINANCIAL DETAILS */}
          {currentStep === 3 && (
            <Step3FinancialDetails
              formData={formData}
              setFormData={setFormData}
              errors={errors}
            />
          )}

          {/* STEP 4: UPLOAD DOCUMENTS */}
          {currentStep === 4 && (
            <Step4UploadDocuments
              formData={formData}
              setFormData={setFormData}
              errors={errors}
            />
          )}

          {/* STEP 5: VERIFICATION PROCESS */}
          {currentStep === 5 && (
            <Step5VerificationProcess
              formData={formData}
              onRegisterAnother={handleRegisterAnother}
            />
          )}
          <br></br>
          {/* NAVIGATION BUTTONS BAR */}
          {currentStep < 5 && (
            <div className="form-actions-between mt-32">
              <div>
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={currentStep === 1}
                  className="btn-wizard-cancel flex-items-center gap-8"
                >
                  <ArrowLeft size={16} /> Previous
                </button>
              </div>

              <div className="flex-items-center gap-8">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="btn-still-ticket flex-items-center gap-8"
                  style={{
                    padding: "10px 25px",
                    fontSize: "0.88rem",
                    width: "fit-content",
                  }}
                >
                  <Save size={16} /> Save Draft
                </button>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="btn-create-sch flex-items-center gap-8"
                >
                  Save & Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default RegisterPage;
