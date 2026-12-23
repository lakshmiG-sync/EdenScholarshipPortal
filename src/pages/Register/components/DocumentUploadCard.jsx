import React, { useState } from 'react';
import { FileText, Upload, Eye, RefreshCw, Trash2, AlertCircle, AlertTriangle, Loader2, FileCheck } from 'lucide-react';
import { DOCUMENT_CATEGORIES, getDocumentRequirementLevel } from '../../../utils/orgDocumentRules';

const DocumentUploadCard = ({
  docKey,
  orgType,
  fileName,
  fileObj,
  onFileSelect,
  onRemoveFile,
  onPreview,
  status = null,
  rejectionReason = null,
  showValidationError = false
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const config = DOCUMENT_CATEGORIES[docKey];
  if (!config) return null;

  const reqLevel = getDocumentRequirementLevel(docKey, orgType);
  const isUploaded = Boolean(fileName || fileObj);
  const displayName = fileName || (fileObj ? fileObj.name : '');
  const fileSizeStr = fileObj ? `${(fileObj.size / (1024 * 1024)).toFixed(1)} MB` : '2.4 MB';

  // Compact card state for NOT_APPLICABLE documents
  if (reqLevel === 'NOT_APPLICABLE') {
    return (
      <div className="doc-card-container doc-card-not-applicable">
        <div className="doc-card-header-row">
          <div className="doc-card-info">
            <h4 className="doc-card-title text-muted">{config.title}</h4>
            <p className="doc-card-desc">Not required for {orgType}</p>
          </div>
          <span className="badge-level not_applicable">NOT APPLICABLE</span>
        </div>
      </div>
    );
  }

  const handleFileChange = (file) => {
    if (!file) return;
    setIsUploading(true);
    setUploadProgress(25);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          setTimeout(() => {
            setIsUploading(false);
            onFileSelect(docKey, file);
          }, 300);
          return 100;
        }
        return prev + 35;
      });
    }, 150);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const verificationBadgeText = status
    ? status.replace('_', ' ')
    : isUploaded
    ? 'UPLOADED / PENDING VERIFICATION'
    : 'NOT UPLOADED';

  const reqBadgeLabel = config.isAlternativeIdentity
    ? 'ONE OF TWO REQUIRED'
    : reqLevel.replace('_', ' ');

  return (
    <div
      className={`doc-card-container ${isUploaded ? 'has-uploaded-file' : ''} ${
        showValidationError && !isUploaded ? 'has-validation-error' : ''
      }`}
    >
      {/* HEADER ROW WITH TITLE & BADGES */}
      <div className="doc-card-header-row">
        <div className="doc-card-info">
          <div className="doc-card-title-group">
            <FileText size={18} color="#563494" className="doc-card-icon" />
            <h4 className="doc-card-title">{config.title}</h4>
          </div>
          <p className="doc-card-desc">{config.description}</p>
        </div>

        <div className="doc-card-badges-column">
          <span className={`badge-level ${config.isAlternativeIdentity ? 'conditional' : reqLevel.toLowerCase()}`}>
            {reqBadgeLabel}
          </span>
          <span className={`badge-status ${verificationBadgeText.toLowerCase().replace(/[^a-z0-9]/g, '_')}`}>
            {verificationBadgeText}
          </span>
        </div>
      </div>

      {/* REJECTION ALERT IF APPLICABLE */}
      {rejectionReason && (
        <div className="doc-rejection-alert">
          <AlertCircle size={15} className="rejection-icon" />
          <div>
            <strong>Rejection Reason:</strong> {rejectionReason}
          </div>
        </div>
      )}

      {/* INLINE VALIDATION WARNING */}
      {showValidationError && !isUploaded && (
        <div className="doc-validation-warning">
          <AlertTriangle size={13} />
          <span>Required document</span>
        </div>
      )}

      {/* UPLOADING PROGRESS ANIMATION STATE */}
      {isUploading ? (
        <div className="uploading-progress-state">
          <div className="uploading-status-row">
            <span className="uploading-text">
              <Loader2 size={14} className="spinner-icon" /> Uploading document...
            </span>
            <span className="uploading-percent">{uploadProgress}%</span>
          </div>
          <div className="uploading-track">
            <div className="uploading-fill" style={{ width: `${uploadProgress}%` }} />
          </div>
        </div>
      ) : isUploaded ? (
        /* AFTER UPLOADED STATE */
        <div className="uploaded-file-row">
          <div className="file-info-group">
            <div className="file-icon-badge">
              <FileCheck size={18} color="#10B981" />
            </div>
            <div className="file-name-block">
              <span className="file-display-name" title={displayName}>
                {displayName}
              </span>
              <span className="file-meta-text">{fileSizeStr} • PDF / Image</span>
            </div>
          </div>

          <div className="file-action-buttons">
            <button
              type="button"
              onClick={() => onPreview && onPreview(docKey, displayName)}
              className="btn-action-preview"
            >
              <Eye size={13} /> Preview
            </button>
            <label className="btn-action-replace cursor-pointer">
              <RefreshCw size={13} /> Replace
              <input
                type="file"
                accept={config.acceptedFormats}
                onChange={(e) => e.target.files[0] && handleFileChange(e.target.files[0])}
                className="hidden-file-input"
              />
            </label>
            <button
              type="button"
              onClick={() => onRemoveFile && onRemoveFile(docKey)}
              className="btn-action-remove"
              title="Remove document"
            >
              <Trash2 size={13} /> Remove
            </button>
          </div>
        </div>
      ) : (
        /* DROPZONE AREA BEFORE UPLOAD */
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`dropzone-container ${isDragOver ? 'drag-over' : ''}`}
        >
          <label className="dropzone-label">
            <Upload size={20} className="dropzone-icon" />
            <span className="dropzone-text-main">Upload your document</span>
            <span className="dropzone-text-sub">
              Drag & drop or <span className="browse-highlight">Browse</span>
            </span>
            <input
              type="file"
              accept={config.acceptedFormats}
              onChange={(e) => e.target.files[0] && handleFileChange(e.target.files[0])}
              className="hidden-file-input"
            />
          </label>
          <p className="dropzone-formats-hint">
            PDF, JPG, JPEG, PNG • Max {config.maxSizeMB || 5} MB
          </p>
        </div>
      )}
    </div>
  );
};

export default DocumentUploadCard;
