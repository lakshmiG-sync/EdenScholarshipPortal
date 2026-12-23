import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { ArrowLeft, CheckCircle2, AlertTriangle, ShieldCheck, FileText, ArrowRight, Lock, Shield, Search, Check, AlertCircle } from 'lucide-react';
import authService from '../../services/authService';
import { DOCUMENT_CATEGORIES, getDocumentRequirementLevel } from '../../utils/orgDocumentRules';
import ErrorBoundary from '../../components/common/ErrorBoundary';

import RegistrationStepper from './components/RegistrationStepper';
import OrganizationInfoCard from './components/OrganizationInfoCard';
import ApplicantInfoCard from './components/ApplicantInfoCard';
import DocumentUploadCard from './components/DocumentUploadCard';
import DocumentProgressSummary from './components/DocumentProgressSummary';
import DocumentPreviewModal from './components/DocumentPreviewModal';
import ReviewSummary from './components/ReviewSummary';
import TestModeToolbar from './components/TestModeToolbar';
import './OrganizationRegisterPage.css';

const OrganizationRegisterPage = () => {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);

  // Search & Filter state for Step 3 Documents
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [docFilterTab, setDocFilterTab] = useState('ALL'); // ALL, REQUIRED, UPLOADED, PENDING

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    organizationName: '',
    organizationType: 'Educational Institution',
    designation: '',
    employeeId: '',
    registrationNumber: '',
    taxIdentifier: '',
    website: '',
    officeAddress: '',
    environment: 'PRODUCTION'
  });

  const [documentFiles, setDocumentFiles] = useState({});
  const [documentFileNames, setDocumentFileNames] = useState({});
  const [previewDoc, setPreviewDoc] = useState(null);

  const [syntheticScenario, setSyntheticScenario] = useState('NORMAL');
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [validationSummary, setValidationSummary] = useState('');
  const [missingDocList, setMissingDocList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileSelect = (docType, file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert(`File size exceeds 10MB limit: ${file.name}`);
      return;
    }
    setDocumentFiles((prev) => ({ ...prev, [docType]: file }));
    setDocumentFileNames((prev) => ({ ...prev, [docType]: file.name }));
    setValidationSummary('');
    setMissingDocList([]);
  };

  const handleRemoveFile = (docType) => {
    setDocumentFiles((prev) => {
      const next = { ...prev };
      delete next[docType];
      return next;
    });
    setDocumentFileNames((prev) => {
      const next = { ...prev };
      delete next[docType];
      return next;
    });
  };

  // DYNAMIC DOCUMENT REQUIREMENT CALCULATIONS (SAFE DATA NORMALIZATION)
  const allDocKeys = DOCUMENT_CATEGORIES ? Object.keys(DOCUMENT_CATEGORIES) : [];
  const safeOrgType = formData?.organizationType || 'Educational Institution';
  const docNames = documentFileNames || {};
  const docObjs = documentFiles || {};
  
  const requiredDocKeys = allDocKeys.filter(key => {
    const reqLevel = getDocumentRequirementLevel(key, safeOrgType);
    return reqLevel === 'REQUIRED';
  });

  const optionalDocKeys = allDocKeys.filter(key => {
    const reqLevel = getDocumentRequirementLevel(key, safeOrgType);
    return reqLevel !== 'REQUIRED' && reqLevel !== 'NOT_APPLICABLE';
  });

  // Calculate dynamic stats
  const requiredCount = requiredDocKeys.length;
  
  // Account for Alternative Identity Pair (GOVERNMENT_ID or EMPLOYEE_ID)
  const hasGovtId = Boolean(docNames.GOVERNMENT_ID || docObjs.GOVERNMENT_ID);
  const hasEmpId = Boolean(docNames.EMPLOYEE_ID || docObjs.EMPLOYEE_ID);
  const hasIdentityProof = hasGovtId || hasEmpId;

  const uploadedRequiredCount = requiredDocKeys.filter(key => {
    if (key === 'GOVERNMENT_ID' || key === 'EMPLOYEE_ID') {
      return hasIdentityProof;
    }
    return Boolean(docNames[key] || docObjs[key]);
  }).length;

  const remainingCount = Math.max(0, requiredCount - uploadedRequiredCount);
  const optionalCount = optionalDocKeys.length;

  // Filtered documents list for dynamic render safely
  const filteredDocKeys = allDocKeys.filter(key => {
    const config = DOCUMENT_CATEGORIES[key];
    if (!config) return false;

    const reqLevel = getDocumentRequirementLevel(key, safeOrgType);
    const isUploaded = Boolean(docNames[key] || docObjs[key]);

    if (reqLevel === 'NOT_APPLICABLE') return false;

    // Search filter
    if (docSearchQuery && docSearchQuery.trim()) {
      const q = docSearchQuery.trim().toLowerCase();
      const titleMatch = config.title ? config.title.toLowerCase().includes(q) : false;
      const descMatch = config.description ? config.description.toLowerCase().includes(q) : false;
      if (!titleMatch && !descMatch) return false;
    }

    // Tab filter
    if (docFilterTab === 'REQUIRED') return reqLevel === 'REQUIRED';
    if (docFilterTab === 'UPLOADED') return isUploaded;
    if (docFilterTab === 'PENDING') return reqLevel === 'REQUIRED' && !isUploaded;

    return true;
  });

  // Apply Synthetic Developer Test Data
  const applySyntheticTestCase = (scenario) => {
    setSyntheticScenario(scenario);
    setGeneralError('');
    setValidationSummary('');
    setMissingDocList([]);
    setFieldErrors({});
    const uid = Math.floor(1000 + Math.random() * 9000);

    const baseSyntheticDocs = {
      PROFILE_PHOTO: `Synthetic_Photo_${uid}.jpg`,
      GOVERNMENT_ID: `Synthetic_Govt_ID_${uid}.pdf`,
      EMPLOYEE_ID: `Synthetic_Emp_ID_${uid}.pdf`,
      ROLE_PROOF: `Synthetic_Role_Proof_${uid}.pdf`,
      ORGANIZATION_REGISTRATION_CERTIFICATE: `Synthetic_Reg_Cert_${uid}.pdf`,
      PAN_TAX_DOCUMENT: `Synthetic_PAN_Card_${uid}.pdf`,
      ADDRESS_PROOF: `Synthetic_Address_Proof_${uid}.pdf`,
      ACCREDITATION_CERTIFICATE: `Synthetic_Accreditation_${uid}.pdf`,
      AUTHORIZATION_LETTER: `Synthetic_Auth_Letter_${uid}.pdf`,
      BOARD_RESOLUTION: `Synthetic_Board_Resolution_${uid}.pdf`,
      CONSTITUTION_BYLAWS: `Synthetic_Constitution_${uid}.pdf`,
      BANK_ACCOUNT_PROOF: `Synthetic_Bank_Cheque_${uid}.pdf`
    };

    if (scenario === 'MISSING_DOC') {
      delete baseSyntheticDocs.AUTHORIZATION_LETTER;
      delete baseSyntheticDocs.GOVERNMENT_ID;
      delete baseSyntheticDocs.EMPLOYEE_ID;
    }

    setDocumentFileNames(baseSyntheticDocs);

    if (scenario === 'USER_A') {
      setFormData({
        firstName: 'Alice',
        lastName: 'Vance',
        email: `owner.usera${uid}@demo.org`,
        phone: `98765${uid}10`.slice(0, 10),
        password: 'OwnerPass123!',
        confirmPassword: 'OwnerPass123!',
        organizationName: 'Apex Tech Education Board',
        organizationType: 'Educational Institution',
        designation: 'Chairperson & Director',
        employeeId: `APEX-EMP-${uid}`,
        registrationNumber: `APEX-REG-${uid}`,
        taxIdentifier: `PAN-APEX-${uid}`,
        website: 'https://apexeducation.org',
        officeAddress: '100 Tech Park, Silicon Valley, CA',
        environment: 'TEST'
      });
    } else if (scenario === 'USER_B') {
      setFormData({
        firstName: 'Bob',
        lastName: 'Miller',
        email: `owner.userb${uid}@demo.org`,
        phone: `98765${uid}11`.slice(0, 10),
        password: 'OwnerPass123!',
        confirmPassword: 'OwnerPass123!',
        organizationName: 'Beacon Corporate Foundation',
        organizationType: 'Corporate / CSR',
        designation: 'Senior Review Officer',
        employeeId: `BEACON-EMP-${uid}`,
        registrationNumber: `BEACON-REG-${uid}`,
        taxIdentifier: `PAN-BEACON-${uid}`,
        website: 'https://beaconcsr.com',
        officeAddress: '500 Corporate Ave, Boston, MA',
        environment: 'TEST'
      });
    } else if (scenario === 'NAME_MISMATCH') {
      setFormData({
        firstName: 'Charlie',
        lastName: 'Davis',
        email: `charlie.mismatch${uid}@demo.org`,
        phone: `98765${uid}12`.slice(0, 10),
        password: 'OwnerPass123!',
        confirmPassword: 'OwnerPass123!',
        organizationName: 'Global Scholar Foundation',
        organizationType: 'Trust / NGO / Society',
        designation: 'Reviewer',
        employeeId: `GSF-EMP-${uid}`,
        registrationNumber: `GSF-REG-${uid}`,
        taxIdentifier: `PAN-GSF-${uid}`,
        website: 'https://globalscholar.org',
        officeAddress: '12 Embassy Row, Washington DC',
        environment: 'TEST'
      });
    } else {
      setFormData({
        firstName: 'Fiona',
        lastName: 'Green',
        email: `fiona.missingdoc${uid}@demo.org`,
        phone: `98765${uid}15`.slice(0, 10),
        password: 'OwnerPass123!',
        confirmPassword: 'OwnerPass123!',
        organizationName: 'Nexus Foundation',
        organizationType: 'NGO / Trust',
        designation: 'Member',
        employeeId: `NEX-EMP-${uid}`,
        registrationNumber: `NEX-REG-${uid}`,
        taxIdentifier: `PAN-NEX-${uid}`,
        website: 'https://nexusfoundation.org',
        officeAddress: '10 Center Plaza, New York, NY',
        environment: 'TEST'
      });
    }
  };

  const handleStepClick = (targetStepId) => {
    // Going back to an earlier step is always allowed
    if (targetStepId <= currentStep) {
      setCurrentStep(targetStepId);
      setValidationSummary('');
      setGeneralError('');
      window.scrollTo({ top: 100, behavior: 'smooth' });
      return;
    }

    // Validate preceding steps when jumping forward
    const newErrors = {};

    if (targetStepId > 1) {
      if (!formData.organizationName.trim()) newErrors.organizationName = 'Organization name is required.';
      if (!formData.registrationNumber.trim()) newErrors.registrationNumber = 'Registration number is required.';
      if (!formData.officeAddress.trim()) newErrors.officeAddress = 'Office address is required.';
    }

    if (targetStepId > 2) {
      if (!formData.firstName.trim()) newErrors.firstName = 'First name is required.';
      if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required.';

      const emailRegex = /^[a-zA-Z0-9_+&*-]+(?:\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,15}$/;
      const emailVal = (formData.email || '').trim();
      if (!emailVal) {
        newErrors.email = 'Official email address is required.';
      } else if (emailVal.includes(' ') || emailVal.includes('..') || emailVal.startsWith('@') || emailVal.endsWith('@') || emailVal.endsWith('.') || !emailRegex.test(emailVal)) {
        newErrors.email = 'Please enter a valid email address.';
      }

      const phoneRegex = /^[6-9]\d{9}$/;
      if (!formData.phone.trim()) newErrors.phone = 'Phone number is required.';
      else if (!phoneRegex.test(formData.phone.trim())) newErrors.phone = 'Phone number must be a valid 10-digit mobile number.';

      if (!formData.designation.trim()) newErrors.designation = 'Official designation is required.';
      if (!formData.employeeId.trim()) newErrors.employeeId = 'Employee ID is required.';

      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?])[A-Za-z\d@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/;
      if (!formData.password) newErrors.password = 'Password is required.';
      else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters long.';
      else if (!passwordRegex.test(formData.password)) newErrors.password = 'Password must contain upper, lower, digit & special character.';

      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      setValidationSummary('Please fill out all required fields marked with * before proceeding to upcoming steps.');
      window.scrollTo({ top: 200, behavior: 'smooth' });
      return;
    }

    setCurrentStep(targetStepId);
    setValidationSummary('');
    setGeneralError('');
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleNextStep = () => {
    setGeneralError('');
    setValidationSummary('');
    setMissingDocList([]);
    setFieldErrors({});
    const newErrors = {};

    if (currentStep === 1) {
      if (!formData.organizationName.trim()) newErrors.organizationName = 'Organization name is required.';
      if (!formData.registrationNumber.trim()) newErrors.registrationNumber = 'Registration number is required.';
      if (!formData.officeAddress.trim()) newErrors.officeAddress = 'Office address is required.';
    } else if (currentStep === 2) {
      if (!formData.firstName.trim()) newErrors.firstName = 'First name is required.';
      if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required.';

      const emailRegex = /^[a-zA-Z0-9_+&*-]+(?:\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,15}$/;
      const emailVal = (formData.email || '').trim();
      if (!emailVal) {
        newErrors.email = 'Official email address is required.';
      } else if (emailVal.includes(' ') || emailVal.includes('..') || emailVal.startsWith('@') || emailVal.endsWith('@') || emailVal.endsWith('.') || !emailRegex.test(emailVal)) {
        newErrors.email = 'Please enter a valid email address.';
      }

      const phoneRegex = /^[6-9]\d{9}$/;
      if (!formData.phone.trim()) newErrors.phone = 'Phone number is required.';
      else if (!phoneRegex.test(formData.phone.trim())) newErrors.phone = 'Phone number must be a valid 10-digit mobile number.';

      if (!formData.designation.trim()) newErrors.designation = 'Official designation is required.';
      if (!formData.employeeId.trim()) newErrors.employeeId = 'Employee ID is required.';

      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?])[A-Za-z\d@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/;
      if (!formData.password) newErrors.password = 'Password is required.';
      else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters long.';
      else if (!passwordRegex.test(formData.password)) newErrors.password = 'Password must contain upper, lower, digit & special character.';

      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match.';
    } else if (currentStep === 3) {
      const missing = [];
      
      // Identity Proof Check (GOVERNMENT_ID or EMPLOYEE_ID)
      if (!hasIdentityProof) {
        missing.push('Identity Proof (Government ID or Employee ID)');
      }

      // Check all other REQUIRED documents dynamically
      requiredDocKeys.forEach(key => {
        if (key !== 'GOVERNMENT_ID' && key !== 'EMPLOYEE_ID') {
          if (!docNames[key] && !docObjs[key]) {
            missing.push(DOCUMENT_CATEGORIES[key]?.title || key);
          }
        }
      });

      if (missing.length > 0) {
        setValidationSummary(`${missing.length} required document${missing.length > 1 ? 's are' : ' is'} still missing.`);
        setMissingDocList(missing);
        window.scrollTo({ top: 400, behavior: 'smooth' });
        return;
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      setValidationSummary('Please fill out all required fields marked with * before continuing.');
      window.scrollTo({ top: 200, behavior: 'smooth' });
      return;
    }

    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 100, behavior: 'smooth' });
    } else {
      handleSubmitFinal();
    }
  };

  const handleSubmitFinal = async () => {
    setLoading(true);
    setGeneralError('');

    try {
      const payload = {
        ...formData,
        syntheticTestCase: syntheticScenario,
        profilePhotoFileName: docNames.PROFILE_PHOTO || 'Profile_Photo.jpg',
        governmentIdFileName: docNames.GOVERNMENT_ID,
        employeeIdFileName: docNames.EMPLOYEE_ID,
        roleProofFileName: docNames.ROLE_PROOF,
        registrationCertFileName: docNames.ORGANIZATION_REGISTRATION_CERTIFICATE,
        panTaxFileName: docNames.PAN_TAX_DOCUMENT,
        addressProofFileName: docNames.ADDRESS_PROOF,
        accreditationFileName: docNames.ACCREDITATION_CERTIFICATE,
        authorizationLetterFileName: docNames.AUTHORIZATION_LETTER || 'Authorization_Letter.pdf',
        boardResolutionFileName: docNames.BOARD_RESOLUTION,
        constitutionBylawsFileName: docNames.CONSTITUTION_BYLAWS,
        bankProofFileName: docNames.BANK_ACCOUNT_PROOF
      };

      const res = await authService.registerOrganization(payload);
      navigate('/register/organization/verify-email', {
        state: {
          email: formData.email,
          orgName: formData.organizationName,
          isRegistration: true
        }
      });
    } catch (err) {
      let msg = err.message || 'Failed to submit organization registration.';
      setGeneralError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (submittedSuccess) {
    return (
      <div className="public-page-wrapper">
        <Navbar />
        <div className="container py-60 animate-fade-in text-center max-w-650 mx-auto">
          <div className="wizard-card-white p-40">
            <div className="w-64 h-64 bg-emerald-50 rounded-full flex-center mx-auto mb-20">
              <CheckCircle2 size={36} color="#10B981" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-8">Registration Application Submitted</h2>
            <p className="text-slate-600 text-sm mb-24 leading-relaxed">
              Your organization profile for <strong>{formData.organizationName}</strong> and all verification documents have been submitted to EDEN Super Admin for approval.
            </p>
            <Link to="/login" className="btn-wizard-primary-clean w-full py-12 block text-center text-white text-decoration-none">
              Return to Portal Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="public-page-wrapper">
      <Navbar />

      {/* DISCREET DEVELOPER TOOLBAR */}
      <TestModeToolbar
        activeScenario={syntheticScenario}
        onApplyScenario={applySyntheticTestCase}
      />

      <div className="container py-40 animate-fade-in">
        {/* CENTERED SINGLE WIZARD CARD CONTAINER */}
        <div className="wizard-container-centered">
          
          {/* REGISTRATION PAGE HERO HEADER */}
          <div className="reg-page-header">
            <div className="reg-brand-badge">
              <ShieldCheck size={26} color="#563494" />
            </div>
            <h1 className="reg-page-title">Register your Organization</h1>
            <p className="reg-page-subtitle">
              Create an official organization profile to access Eden Community's scholarship governance platform.
            </p>
            <div className="reg-secure-pill">
              <ShieldCheck size={14} color="#563494" />
              <span>Secure Organization Onboarding</span>
            </div>
          </div>

          {/* PROGRESS STEPPER */}
          <RegistrationStepper
            currentStep={currentStep}
            onStepClick={handleStepClick}
          />

          {generalError && (
            <div className="auth-error-alert mb-20">
              <AlertTriangle size={16} /> {generalError}
            </div>
          )}

          {/* MAIN WIZARD CARD */}
          <div className="wizard-card-white">
            {/* STEP 1: ORGANIZATION */}
            {currentStep === 1 && (
              <OrganizationInfoCard
                formData={formData}
                onChange={handleInputChange}
                errors={fieldErrors}
              />
            )}

            {/* STEP 2: APPLICANT */}
            {currentStep === 2 && (
              <ApplicantInfoCard
                formData={formData}
                onChange={handleInputChange}
                errors={fieldErrors}
              />
            )}

            {/* STEP 3: DYNAMIC DOCUMENTS UPLOAD STEP */}
            {currentStep === 3 && (
              <ErrorBoundary fallbackTitle="Documents couldn't be loaded" fallbackMessage="Something went wrong while rendering the document upload step. Click retry below to reload.">
                <div className="doc-step-wrapper">
                  {/* 1. PAGE HEADER WITH DYNAMIC COMPACT PROGRESS COUNTER */}
                  <div className="doc-step-header">
                    <div className="doc-header-left">
                      <h3 className="card-title-clean">Organization Documents</h3>
                      <p className="card-subtitle-clean">
                        Upload the required accreditation and authorization documents for your organization.
                      </p>
                    </div>
                    <div className="doc-header-counter-badge">
                      {uploadedRequiredCount} of {requiredCount} required documents uploaded
                    </div>
                  </div>

                  {/* 2. DYNAMIC DOCUMENT COMPLETION KPI CARDS & PROGRESS BAR */}
                  <DocumentProgressSummary
                    requiredCount={requiredCount}
                    uploadedCount={uploadedRequiredCount}
                    remainingCount={remainingCount}
                    optionalCount={optionalCount}
                  />

                  {/* 3. SEARCH & FILTER UTILITY BAR */}
                  <div className="doc-filter-bar">
                    <div className="doc-search-wrapper">
                      <Search size={16} className="doc-search-icon" />
                      <input
                        type="text"
                        placeholder="Search documents..."
                        value={docSearchQuery}
                        onChange={(e) => setDocSearchQuery(e.target.value)}
                        className="doc-search-input"
                      />
                    </div>

                    <div className="doc-filter-tabs">
                      <button
                        type="button"
                        onClick={() => setDocFilterTab('ALL')}
                        className={`doc-filter-tab-btn ${docFilterTab === 'ALL' ? 'active' : ''}`}
                      >
                        All ({filteredDocKeys.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocFilterTab('REQUIRED')}
                        className={`doc-filter-tab-btn ${docFilterTab === 'REQUIRED' ? 'active' : ''}`}
                      >
                        Required ({requiredCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocFilterTab('UPLOADED')}
                        className={`doc-filter-tab-btn ${docFilterTab === 'UPLOADED' ? 'active' : ''}`}
                      >
                        Uploaded ({uploadedRequiredCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocFilterTab('PENDING')}
                        className={`doc-filter-tab-btn ${docFilterTab === 'PENDING' ? 'active' : ''}`}
                      >
                        Pending ({remainingCount})
                      </button>
                    </div>
                  </div>

                  {/* MISSING DOCUMENTS VALIDATION SUMMARY (IF APPLICABLE) */}
                  {missingDocList.length > 0 && (
                    <div className="missing-docs-detail-panel">
                      <div className="missing-docs-title">
                        <AlertCircle size={18} />
                        <span>{missingDocList.length} required document{missingDocList.length > 1 ? 's are' : ' is'} still missing:</span>
                      </div>
                      <ul className="missing-docs-list">
                        {missingDocList.map((docName, idx) => (
                          <li key={idx}>• {docName}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* EMPTY FILTER STATE IF SEARCH RETURNS ZERO RESULTS */}
                  {filteredDocKeys.length === 0 && (
                    <div className="p-32 text-center border rounded-2xl bg-white my-20">
                      <FileText size={24} color="#8C7F9E" className="mx-auto mb-8" />
                      <h4 className="text-sm font-bold text-dark mb-4">No documents match your filter</h4>
                      <p className="text-xs text-muted">Try clearing your search term or switching to the 'All' tab.</p>
                    </div>
                  )}

                  {/* 4. DYNAMIC RESPONSIVE GRID RENDERING ALL REQUIREMENTS */}
                  <div className="doc-cards-grid-dynamic">
                    {filteredDocKeys.map((docKey) => (
                      <DocumentUploadCard
                        key={docKey}
                        docKey={docKey}
                        orgType={safeOrgType}
                        fileName={docNames[docKey]}
                        fileObj={docObjs[docKey]}
                        onFileSelect={handleFileSelect}
                        onRemoveFile={handleRemoveFile}
                        onPreview={(key, name) => setPreviewDoc({ title: DOCUMENT_CATEGORIES[key]?.title || 'Document', name })}
                        showValidationError={missingDocList.length > 0}
                      />
                    ))}
                  </div>

                  {/* 5. BOTTOM DOCUMENT REVIEW & COMPLETION PANEL */}
                  <div className="doc-completion-bottom-panel">
                    <div className="doc-completion-info">
                      <div className="doc-completion-icon">
                        {remainingCount === 0 ? <Check size={20} color="#10B981" /> : <AlertTriangle size={20} color="#D97706" />}
                      </div>
                      <div>
                        <div className="doc-completion-text-title">
                          {remainingCount === 0 ? 'All required documents attached' : `${remainingCount} required document${remainingCount > 1 ? 's' : ''} remaining`}
                        </div>
                        <div className="doc-completion-text-sub">
                          {remainingCount === 0
                            ? 'Your document accreditation packet is ready for final review.'
                            : 'Please upload all mandatory documents to proceed to the review step.'}
                        </div>
                      </div>
                    </div>

                    {remainingCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setDocFilterTab('PENDING')}
                        className="btn-action-preview"
                      >
                        View Missing Documents
                      </button>
                    )}
                  </div>
                </div>
              </ErrorBoundary>
            )}

            {/* STEP 4: REVIEW */}
            {currentStep === 4 && (
              <ErrorBoundary fallbackTitle="Review summary couldn't be loaded" fallbackMessage="Something went wrong while loading the review summary. Click retry below to reload.">
                <ReviewSummary
                  formData={formData}
                  documentFileNames={docNames}
                  documentFiles={docObjs}
                  onEditStep={(step) => setCurrentStep(step)}
                />
              </ErrorBoundary>
            )}

            {/* STEP 5: FINAL SUBMIT */}
            {currentStep === 5 && (
              <div className="text-center py-32 space-y-16">
                <div className="w-56 h-56 bg-purple-50 rounded-full flex-center mx-auto">
                  <ShieldCheck size={32} color="#6B21A8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Confirm & Submit Accreditation</h3>
                <p className="text-slate-500 text-xs max-w-450 mx-auto leading-relaxed">
                  Your organization details and attached accreditation documents will be submitted for official Admin verification.
                </p>
                <button
                  type="button"
                  onClick={handleSubmitFinal}
                  disabled={loading}
                  className="btn-wizard-primary-clean mx-auto"
                >
                  {loading ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </div>
            )}

            {/* WIZARD ACTION FOOTER */}
            <div className="wizard-action-footer">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => { setCurrentStep((prev) => prev - 1); setValidationSummary(''); setMissingDocList([]); }}
                  className="btn-wizard-secondary-clean"
                >
                  <ArrowLeft size={16} /> Back
                </button>
              ) : <div />}

              <div className="action-button-group">
                {validationSummary && (
                  <span className="validation-summary-badge">
                    <AlertTriangle size={14} /> {validationSummary}
                  </span>
                )}

                {currentStep < 5 && (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="btn-wizard-primary-clean"
                  >
                    {currentStep === 4 ? 'Proceed to Submit' : 'Continue to Review'} <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* TRUST NOTICE BELOW CARD */}
            <div className="trust-notice-footer">
              <Lock size={14} color="#8C7F9E" />
              <span>Your information is securely processed by Eden Community.</span>
            </div>

          </div>

          {/* BOTTOM SECURITY ILLUSTRATION BANNER */}
          <div className="reg-footer-banner">
            <div className="reg-footer-text">
              <Shield size={20} color="#563494" />
              <span>Eden Community is committed to transparency, security, and empowering organizations to create real impact through scholarships.</span>
            </div>
          </div>

        </div>
      </div>

      {/* DOCUMENT PREVIEW MODAL */}
      {previewDoc && (
        <DocumentPreviewModal
          docTitle={previewDoc.title}
          fileName={previewDoc.name}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
};

export default OrganizationRegisterPage;
