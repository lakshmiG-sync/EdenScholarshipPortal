import React, { useState } from 'react';
import AddCustomDocModal from './AddCustomDocModal';
import LiveCameraModal from '../../components/LiveCameraModal';
import { Upload, FileText, CheckCircle2, Trash2, Eye, Plus, RefreshCw, Camera, AlertCircle } from 'lucide-react';
import documentService from '../../services/documentService';
import studentService from '../../services/studentService';

const Step4UploadDocuments = ({ formData, setFormData, errors }) => {
  const [showCustomDocModal, setShowCustomDocModal] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [uploadingDocId, setUploadingDocId] = useState(null);
  const [uploadError, setUploadError] = useState('');

  const handleSelfieUploadedSuccess = (selfieRes) => {
    const uploadedDocs = { ...(formData.documents || {}) };
    uploadedDocs['LIVE_SELFIE'] = {
      id: selfieRes.id,
      fileName: selfieRes.originalFileName || 'live_selfie.jpg',
      storedFilename: selfieRes.objectKey,
      size: `${((selfieRes.fileSize || 500000) / (1024 * 1024)).toFixed(2)} MB`,
      uploadDate: new Date().toLocaleDateString(),
      status: 'Uploaded'
    };
    setFormData({ ...formData, liveSelfieUploaded: true, documents: uploadedDocs });
  };

  const getRequiredDocsList = () => {
    const isSelfEarning = formData.supportSource === 'Self Earning Only' || formData.supportSource === 'Both Self and Parent/Guardian';
    const isParentSupport = formData.supportSource === 'Parent / Guardian Only' || formData.supportSource === 'Both Self and Parent/Guardian';
    const isHardship = formData.supportSource === 'No Regular Income';

    return [
      { id: 'PROFILE_PHOTO', name: 'Profile Photo', desc: 'Passport size photograph (JPG/PNG)', required: true },
      { id: 'AADHAAR', name: 'Aadhaar Card', desc: 'Front and Back copy (PDF/PNG)', required: true },
      { id: '10TH_MARKSHEET', name: '10th Marksheet', desc: 'Official SSLC Marksheet (PDF)', required: true },
      { id: '12TH_MARKSHEET', name: '12th Marksheet', desc: 'Official HSC Marksheet (PDF)', required: true },
      { id: 'INCOME_CERTIFICATE', name: 'Income Certificate', desc: 'Issued by Tahsildar / Revenue Officer', required: isParentSupport || isHardship },
      { id: 'SALARY_SLIP', name: 'Salary Slip / Income Proof', desc: 'Salary Slip / Offer Letter', required: isSelfEarning },
      { id: 'COMMUNITY_CERTIFICATE', name: 'Community Certificate', desc: 'Caste / Community Proof (PDF)', required: false },
      { id: 'DEGREE_CERTIFICATE', name: 'Degree Certificate', desc: 'Graduation Certificate (If applicable)', required: false }
    ];
  };

  const defaultDocsList = getRequiredDocsList();

  const handleFileUpload = async (docType, docName, file) => {
    if (!file) return;
    setUploadingDocId(docType);
    setUploadError('');

    try {
      const uploadedDoc = await documentService.uploadDocument(docType, docName, file);
      const uploadedDocs = { ...(formData.documents || {}) };
      uploadedDocs[docType] = {
        id: uploadedDoc.id,
        fileName: uploadedDoc.documentName || file.name,
        storedFilename: uploadedDoc.filePath,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        uploadDate: new Date().toLocaleDateString(),
        status: 'Uploaded'
      };
      setFormData({ ...formData, documents: uploadedDocs });
    } catch (err) {
      setUploadError(err.message || 'File upload failed.');
    } finally {
      setUploadingDocId(null);
    }
  };

  const handleDeleteFile = async (docId, dbId) => {
    setUploadError('');
    try {
      if (dbId) {
        await documentService.deleteDocument(dbId);
      }
      const uploadedDocs = { ...(formData.documents || {}) };
      delete uploadedDocs[docId];
      setFormData({ ...formData, documents: uploadedDocs });
    } catch (err) {
      setUploadError(err.message || 'Failed to delete document from backend.');
    }
  };

  const handleSaveCustomDoc = (customDocRecord) => {
    const customDocs = [...(formData.customDocuments || [])];
    customDocs.push(customDocRecord);
    setFormData({ ...formData, customDocuments: customDocs });
  };

  const handleDeleteCustomDoc = async (id) => {
    setUploadError('');
    try {
      if (id) {
        await documentService.deleteDocument(id);
      }
      const customDocs = (formData.customDocuments || []).filter(d => d.id !== id);
      setFormData({ ...formData, customDocuments: customDocs });
    } catch (err) {
      setUploadError(err.message || 'Failed to delete custom document from backend.');
    }
  };

  return (
    <div className="step-content-wrapper animate-fade-in">
      <h3 className="section-form-title flex-items-center gap-8">
        <Upload size={20} color="#564468" /> Upload Documents
      </h3>
      <p className="auth-subtitle mb-20">
        Please upload clear copies of all required documents (Max 10MB per file, supported formats: PDF, PNG, JPG, JPEG).
      </p>

      {uploadError && <div className="auth-error-alert mb-16">{uploadError}</div>}

      {/* LIVE SELFIE / PHOTO SECTION */}
      <div className="info-block-card mb-24 p-20 border-accent">
        <div className="flex-between flex-wrap gap-12">
          <div className="flex-items-center gap-12">
            <Camera size={28} color="#564468" />
            <div>
              <h4 className="doc-card-title text-lg font-bold">
                Live Selfie / Photo <span className="text-red">* Required for Identity Verification</span>
              </h4>
              <p className="doc-card-desc text-sm text-muted">
                {formData.liveSelfieUploaded || (formData.documents && formData.documents.LIVE_SELFIE)
                  ? 'Live selfie photo uploaded and recorded for biometric facial matching.'
                  : 'Selfie has NOT been submitted yet. Upload a clear, front-facing selfie photo.'}
              </p>
            </div>
          </div>

          <div>
            {formData.liveSelfieUploaded || (formData.documents && formData.documents.LIVE_SELFIE) ? (
              <span className="status-pill completed flex-items-center gap-6"><CheckCircle2 size={14} /> Submitted</span>
            ) : (
              <span className="status-pill pending flex-items-center gap-6"><AlertCircle size={14} /> Not Submitted</span>
            )}
          </div>
        </div>

        <div className="mt-16">
          <button
            type="button"
            onClick={() => setShowCameraModal(true)}
            className="btn-create-sch cursor-pointer inline-flex items-center gap-8"
          >
            <Camera size={16} /> {formData.liveSelfieUploaded || (formData.documents && formData.documents.LIVE_SELFIE) ? 'Retake / Take Live Photo' : 'Take Live Photo'}
          </button>
        </div>
      </div>

      {/* STANDARD DOCUMENT UPLOAD CARDS GRID */}
      <div className="doc-cards-grid">
        {defaultDocsList.map((doc) => {
          const fileData = (formData.documents || {})[doc.id];
          const isUploading = uploadingDocId === doc.id;

          return (
            <div key={doc.id} className={`doc-upload-card ${fileData ? 'uploaded' : ''}`}>
              <div className="doc-card-header">
                <div className="flex-items-center gap-8">
                  <FileText size={20} color="#564468" />
                  <div>
                    <h4 className="doc-card-title">
                      {doc.name} {doc.required && <span className="text-red">*</span>}
                    </h4>
                    <span className="doc-card-desc">{doc.desc}</span>
                  </div>
                </div>

                {doc.required && <span className="req-pill-badge">Required</span>}
              </div>

              {fileData ? (
                <div className="uploaded-file-info mt-16 animate-fade-in">
                  <div className="flex-items-center gap-10">
                    <CheckCircle2 size={20} color="#2E7D32" />
                    <div>
                      <strong className="file-name-text">{fileData.fileName}</strong>
                      <span className="sub-text-id">{fileData.size} • Uploaded {fileData.uploadDate}</span>
                    </div>
                  </div>

                  <div className="flex-items-center gap-8 mt-12">
                    <button type="button" onClick={() => alert(`Previewing ${fileData.fileName}`)} className="btn-view-doc">
                      <Eye size={14} /> Preview
                    </button>
                    <label className="btn-view-doc cursor-pointer">
                      <RefreshCw size={14} /> Replace
                      <input
                        type="file"
                        className="hidden-file-input"
                        onChange={(e) => handleFileUpload(doc.id, doc.name, e.target.files[0])}
                      />
                    </label>
                    <button type="button" onClick={() => handleDeleteFile(doc.id, fileData.id)} className="icon-action-btn danger">
                      <Trash2 size={14} color="#DC2626" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="upload-drop-zone mt-16">
                  <input
                    type="file"
                    id={`file-input-${doc.id}`}
                    className="hidden-file-input"
                    onChange={(e) => handleFileUpload(doc.id, doc.name, e.target.files[0])}
                  />
                  <label htmlFor={`file-input-${doc.id}`} className="drop-zone-label">
                    <Upload size={22} color="#7C6C8E" />
                    <span>{isUploading ? 'Uploading file...' : 'Click to Upload or Drag & Drop'}</span>
                  </label>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <br></br>
      {/* ADDITIONAL SUPPORTING DOCUMENTS */}
      <div className="flex-between mt-36 mb-16">
        <div>
          <h3 className="section-form-title">Additional Supporting Documents</h3>
          <p className="auth-subtitle">Attach optional certificates like Bonafide, Transfer, Sports, or Disability certificates.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCustomDocModal(true)}
          className="btn-create-sch"
        >
          <Plus size={16} /> Add Document
        </button>
      </div>

      <div className="doc-cards-grid">
        {(formData.customDocuments || []).length === 0 ? (
          <div className="w-full text-center py-20 text-muted info-block-card">
            No additional custom documents added yet. Click "+ Add Document" to attach certificates.
          </div>
        ) : (
          formData.customDocuments.map((cDoc) => (
            <div key={cDoc.id} className="doc-upload-card uploaded">
              <div className="doc-card-header">
                <div className="flex-items-center gap-8">
                  <FileText size={20} color="#564468" />
                  <div>
                    <h4 className="doc-card-title">{cDoc.name}</h4>
                    <span className="doc-card-desc">{cDoc.description || 'Custom attachment'}</span>
                  </div>
                </div>
                <span className="status-pill completed">Uploaded</span>
              </div>

              <div className="uploaded-file-info mt-12">
                <strong className="file-name-text">{cDoc.fileName}</strong>
                <span className="sub-text-id">{cDoc.size} • {cDoc.uploadDate}</span>

                <div className="flex-items-center gap-8 mt-12">
                  <button type="button" onClick={() => alert(`Previewing ${cDoc.fileName}`)} className="btn-view-doc">
                    <Eye size={14} /> View
                  </button>
                  <button type="button" onClick={() => handleDeleteCustomDoc(cDoc.id)} className="icon-action-btn danger">
                    <Trash2 size={14} color="#DC2626" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Custom Document Modal */}
      {showCustomDocModal && (
        <AddCustomDocModal
          onSave={handleSaveCustomDoc}
          onClose={() => setShowCustomDocModal(false)}
        />
      )}

      {/* Live Camera Photo Capture Modal */}
      {showCameraModal && (
        <LiveCameraModal
          onSelfieUploaded={handleSelfieUploadedSuccess}
          onClose={() => setShowCameraModal(false)}
        />
      )}
    </div>
  );
};

export default Step4UploadDocuments;
