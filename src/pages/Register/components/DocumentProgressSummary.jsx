import React from 'react';
import { FileText, Clock, FileCheck, Layers } from 'lucide-react';

const DocumentProgressSummary = ({
  requiredCount = 0,
  uploadedCount = 0,
  remainingCount = 0,
  optionalCount = 0
}) => {
  const percentage = Math.min(100, Math.round((uploadedCount / Math.max(1, requiredCount)) * 100));

  return (
    <div className="doc-summary-master-container">
      {/* 4 DYNAMIC KPI CARDS ROW */}
      <div className="doc-kpi-grid">
        <div className="doc-kpi-card kpi-required">
          <div className="kpi-icon-badge">
            <Layers size={18} />
          </div>
          <div className="kpi-info">
            <span className="kpi-number">{requiredCount}</span>
            <span className="kpi-label">Required</span>
          </div>
        </div>

        <div className="doc-kpi-card kpi-uploaded">
          <div className="kpi-icon-badge">
            <FileCheck size={18} />
          </div>
          <div className="kpi-info">
            <span className="kpi-number">{uploadedCount}</span>
            <span className="kpi-label">Uploaded</span>
          </div>
        </div>

        <div className="doc-kpi-card kpi-remaining">
          <div className="kpi-icon-badge">
            <Clock size={18} />
          </div>
          <div className="kpi-info">
            <span className="kpi-number">{remainingCount}</span>
            <span className="kpi-label">Remaining</span>
          </div>
        </div>

        <div className="doc-kpi-card kpi-optional">
          <div className="kpi-icon-badge">
            <FileText size={18} />
          </div>
          <div className="kpi-info">
            <span className="kpi-number">{optionalCount}</span>
            <span className="kpi-label">Optional</span>
          </div>
        </div>
      </div>

      {/* DYNAMIC PROGRESS BAR */}
      <div className="doc-progress-bar-card">
        <div className="progress-bar-header">
          <div className="progress-bar-title-group">
            <h4 className="progress-bar-title">Document completion</h4>
            <span className="progress-bar-subtext">
              {uploadedCount} / {requiredCount} required documents uploaded
            </span>
          </div>
          <span className="progress-percentage-pill">{percentage}%</span>
        </div>

        <div className="progress-track-bg">
          <div
            className="progress-fill-bar"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="progress-status-note">
          {remainingCount === 0 ? (
            <span className="text-success-bold">✓ All required documents attached ({uploadedCount} of {requiredCount} completed)</span>
          ) : (
            <span className="text-pending-note">{remainingCount} mandatory document{remainingCount > 1 ? 's' : ''} remaining</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentProgressSummary;
