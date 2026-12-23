export const DOCUMENT_CATEGORIES = {
  PROFILE_PHOTO: {
    id: 'PROFILE_PHOTO',
    section: 'SECTION_2',
    title: 'Applicant Profile Photo',
    description: 'Clear front-facing passport-size photo of the applicant',
    acceptedFormats: '.jpg, .jpeg, .png',
    maxSizeMB: 5
  },
  GOVERNMENT_ID: {
    id: 'GOVERNMENT_ID',
    section: 'SECTION_2',
    title: 'Government ID',
    description: 'Aadhaar Card, Passport, Voter ID, or Govt Officer Card (Alternative to Employee ID)',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5,
    isAlternativeIdentity: true
  },
  EMPLOYEE_ID: {
    id: 'EMPLOYEE_ID',
    section: 'SECTION_2',
    title: 'Employee ID Card',
    description: 'Official Institution/Corporate Employee ID Card (Alternative to Government ID)',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5,
    isAlternativeIdentity: true
  },
  ROLE_PROOF: {
    id: 'ROLE_PROOF',
    section: 'SECTION_2',
    title: 'Proof of Current Position / Role',
    description: 'Appointment letter, employment confirmation, or official designation certificate',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5
  },
  ORGANIZATION_REGISTRATION_CERTIFICATE: {
    id: 'ORGANIZATION_REGISTRATION_CERTIFICATE',
    section: 'SECTION_3',
    title: 'Organization Registration Certificate',
    description: 'Society, Trust, Company, or Institution Legal Registration Certificate',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5
  },
  PAN_TAX_DOCUMENT: {
    id: 'PAN_TAX_DOCUMENT',
    section: 'SECTION_3',
    title: 'Organization PAN / Tax Document',
    description: 'Official Organization Permanent Account Number (PAN) or Tax Identifier Card',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5
  },
  ADDRESS_PROOF: {
    id: 'ADDRESS_PROOF',
    section: 'SECTION_3',
    title: 'Official Office Address Proof',
    description: 'Government Registration document, Utility Bill, or Office Lease Certificate',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5
  },
  ACCREDITATION_CERTIFICATE: {
    id: 'ACCREDITATION_CERTIFICATE',
    section: 'SECTION_3',
    title: 'Government Accreditation / Affiliation Certificate',
    description: 'UGC/NAAC/AICTE Affiliation, Ministry Recognition, or Regulatory Certificate',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5
  },
  AUTHORIZATION_LETTER: {
    id: 'AUTHORIZATION_LETTER',
    section: 'SECTION_4',
    title: 'Official Authorization Letter',
    description: 'Signed & stamped letter from Registrar/Board authorizing applicant on EDEN portal',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5
  },
  BOARD_RESOLUTION: {
    id: 'BOARD_RESOLUTION',
    section: 'SECTION_4',
    title: 'Board Resolution',
    description: 'Formal Board/Trust Resolution authorizing scholarship administration and fund approval',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5
  },
  CONSTITUTION_BYLAWS: {
    id: 'CONSTITUTION_BYLAWS',
    section: 'SECTION_4',
    title: 'Organization Constitution / Bylaws',
    description: 'Trust Deed, Memorandum of Association (MoA), or Institutional Bylaws',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5
  },
  BANK_ACCOUNT_PROOF: {
    id: 'BANK_ACCOUNT_PROOF',
    section: 'SECTION_5',
    title: 'Organization Bank Account Proof',
    description: 'Cancelled Cheque or Official Bank Certificate for Organization Disbursal Account',
    acceptedFormats: '.pdf, .jpg, .jpeg, .png',
    maxSizeMB: 5
  }
};

export const getDocumentRequirementLevel = (docTypeId, orgType) => {
  const norm = (orgType || 'OTHER_REGISTERED').toUpperCase().replace(/ /g, '_');

  // Base Requirements across all Organization Types
  if (docTypeId === 'PROFILE_PHOTO' || docTypeId === 'ROLE_PROOF' || docTypeId === 'AUTHORIZATION_LETTER') {
    return 'REQUIRED';
  }
  if (docTypeId === 'GOVERNMENT_ID' || docTypeId === 'EMPLOYEE_ID') {
    return 'REQUIRED'; // Alternative pair
  }

  if (norm.includes('EDUCATIONAL') || norm.includes('INSTITUTION') || norm.includes('UNIVERSITY') || norm.includes('COLLEGE')) {
    if (docTypeId === 'ORGANIZATION_REGISTRATION_CERTIFICATE' || docTypeId === 'ACCREDITATION_CERTIFICATE') return 'REQUIRED';
    if (docTypeId === 'PAN_TAX_DOCUMENT' || docTypeId === 'ADDRESS_PROOF') return 'RECOMMENDED';
    return 'CONDITIONAL';
  }

  if (norm.includes('CORPORATE') || norm.includes('CSR') || norm.includes('COMPANY')) {
    if (docTypeId === 'ORGANIZATION_REGISTRATION_CERTIFICATE' || docTypeId === 'PAN_TAX_DOCUMENT') return 'REQUIRED';
    if (docTypeId === 'ACCREDITATION_CERTIFICATE') return 'NOT_APPLICABLE';
    if (docTypeId === 'ADDRESS_PROOF') return 'RECOMMENDED';
    return 'CONDITIONAL';
  }

  if (norm.includes('NGO') || norm.includes('TRUST') || norm.includes('SOCIETY') || norm.includes('FOUNDATION')) {
    if (docTypeId === 'ORGANIZATION_REGISTRATION_CERTIFICATE' || docTypeId === 'PAN_TAX_DOCUMENT') return 'REQUIRED';
    if (docTypeId === 'ADDRESS_PROOF' || docTypeId === 'ACCREDITATION_CERTIFICATE') return 'RECOMMENDED';
    return 'CONDITIONAL';
  }

  if (norm.includes('GOVERNMENT')) {
    if (docTypeId === 'ACCREDITATION_CERTIFICATE') return 'REQUIRED';
    if (docTypeId === 'BOARD_RESOLUTION' || docTypeId === 'CONSTITUTION_BYLAWS') return 'NOT_APPLICABLE';
    if (docTypeId === 'ORGANIZATION_REGISTRATION_CERTIFICATE' || docTypeId === 'ADDRESS_PROOF') return 'RECOMMENDED';
    return 'CONDITIONAL';
  }

  // Default / Other Registered
  if (docTypeId === 'ORGANIZATION_REGISTRATION_CERTIFICATE') return 'REQUIRED';
  if (docTypeId === 'PAN_TAX_DOCUMENT' || docTypeId === 'ADDRESS_PROOF') return 'RECOMMENDED';
  return 'CONDITIONAL';
};
