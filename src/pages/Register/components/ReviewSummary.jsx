import React from 'react';
import { Building2, User, FileText, CheckCircle2, AlertTriangle } from 'lucide-react';
import { DOCUMENT_CATEGORIES, getDocumentRequirementLevel } from '../../../utils/orgDocumentRules';

const ReviewSummary = ({ formData = {}, documentFileNames = {}, documentFiles = {}, onEditStep }) => {
  const allDocKeys = Object.keys(DOCUMENT_CATEGORIES);

  const docNames = documentFileNames || {};
  const docObjs = documentFiles || {};

  // Filter required documents based on orgType
  const requiredDocKeys = allDocKeys.filter(key => getDocumentRequirementLevel(key, formData.organizationType) === 'REQUIRED');

  // Identity Alternative Check
  const hasGovtId = Boolean(docNames.GOVERNMENT_ID || docObjs.GOVERNMENT_ID);
  const hasEmpId = Boolean(docNames.EMPLOYEE_ID || docObjs.EMPLOYEE_ID);
  const isIdentitySatisfied = hasGovtId || hasEmpId;

  return (
    <div className="review-summary-card animate-fade-in">
      <h3 className="text-xl font-bold text-dark mb-16">Review Application Details</h3>
      <p className="text-sm text-muted mb-24">
        Please review your organization profile, applicant details, and document upload checklist before final submission.
      </p>

      {/* 1. ORGANIZATION SUMMARY */}
      <div className="review-block mb-24 p-20 border rounded-xl bg-white shadow-sm">
        <div className="flex-between flex-items-center mb-12">
          <div className="flex-items-center gap-8 font-bold text-dark">
            <Building2 size={18} color="#6B21A8" />
            <span>Organization Profile</span>
          </div>
          <button type="button" onClick={() => onEditStep(1)} className="text-xs text-purple font-semibold hover:underline">
            Edit Organization
          </button>
        </div>
        <div className="form-grid-clean text-sm">
          <div><span className="text-muted block text-xs">Organization Name</span> <strong>{formData.organizationName || 'N/A'}</strong></div>
          <div><span className="text-muted block text-xs">Organization Type</span> <strong>{formData.organizationType}</strong></div>
          <div><span className="text-muted block text-xs">Registration Number</span> <strong>{formData.registrationNumber || 'N/A'}</strong></div>
          <div><span className="text-muted block text-xs">PAN / Tax ID</span> <strong>{formData.taxIdentifier || 'N/A'}</strong></div>
          <div><span className="text-muted block text-xs">Organization Name</span> <strong>{formData.organizationName || 'N/A'}</strong></div>
          <div><span className="text-muted block text-xs">Website</span> <strong>{formData.website || 'N/A'}</strong></div>
        </div>
      </div>

      {/* 2. APPLICANT SUMMARY */}
      <div className="review-block mb-24 p-20 border rounded-xl bg-white shadow-sm">
        <div className="flex-between flex-items-center mb-12">
          <div className="flex-items-center gap-8 font-bold text-dark">
            <User size={18} color="#6B21A8" />
            <span>Applicant & Officer Details</span>
          </div>
          <button type="button" onClick={() => onEditStep(2)} className="text-xs text-purple font-semibold hover:underline">
            Edit Applicant
          </button>
        </div>
        <div className="form-grid-clean text-sm">
          <div><span className="text-muted block text-xs">Full Name</span> <strong>{formData.firstName} {formData.lastName}</strong></div>
          <div><span className="text-muted block text-xs">Official Email</span> <strong>{formData.email}</strong></div>
          <div><span className="text-muted block text-xs">Mobile Phone</span> <strong>{formData.phone}</strong></div>
          <div><span className="text-muted block text-xs">Designation</span> <strong>{formData.designation}</strong></div>
          <div><span className="text-muted block text-xs">Employee / Officer ID</span> <strong>{formData.employeeId}</strong></div>
        </div>
      </div>

      {/* 3. DOCUMENT CHECKLIST */}
      <div className="review-block p-20 border rounded-xl bg-white shadow-sm">
        <div className="flex-between flex-items-center mb-12">
          <div className="flex-items-center gap-8 font-bold text-dark">
            <FileText size={18} color="#6B21A8" />
            <span>Accreditation Documents Checklist</span>
          </div>
          <button type="button" onClick={() => onEditStep(3)} className="text-xs text-purple font-semibold hover:underline">
            Edit Documents
          </button>
        </div>

        <div className="doc-checklist space-y-8">
          {requiredDocKeys.map(key => {
            const config = DOCUMENT_CATEGORIES[key];
            const isAltIdent = config.isAlternativeIdentity;

            if (isAltIdent) {
              return null; // Handled separately below for identity pair
            }

            const fileName = docNames[key] || (docObjs[key] ? docObjs[key].name : null);
            const isUploaded = Boolean(fileName);

            return (
              <div key={key} className="flex-between flex-items-center p-10 border-b last:border-none text-sm">
                <div className="flex-items-center gap-8">
                  {isUploaded ? (
                    <CheckCircle2 size={16} color="#16A34A" />
                  ) : (
                    <AlertTriangle size={16} color="#DC2626" />
                  )}
                  <span className="font-medium text-dark">{config.title}</span>
                </div>
                <span className={`text-xs font-semibold ${isUploaded ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {isUploaded ? (fileName || 'Attached ✓') : 'Missing — Required'}
                </span>
              </div>
            );
          })}

          {/* IDENTITY PAIR SUMMARY */}
          <div className="flex-between flex-items-center p-10 border-b text-sm bg-purple-50 rounded-md mt-8">
            <div className="flex-items-center gap-8">
              {isIdentitySatisfied ? (
                <CheckCircle2 size={16} color="#16A34A" />
              ) : (
                <AlertTriangle size={16} color="#DC2626" />
              )}
              <span className="font-medium text-purple-900">Identity Proof (Government ID OR Employee ID)</span>
            </div>
            <span className={`text-xs font-semibold ${isIdentitySatisfied ? 'text-emerald-700' : 'text-rose-700'}`}>
              {isIdentitySatisfied ? 'Satisfied ✓' : 'Missing Identity Document'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewSummary;
