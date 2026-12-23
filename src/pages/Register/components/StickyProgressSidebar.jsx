import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';

const StickyProgressSidebar = ({ currentStep, totalSteps = 5, requiredCount = 5, uploadedCount = 0, onContinue, isSubmitting = false }) => {
  const percentage = Math.min(100, Math.round((uploadedCount / Math.max(1, requiredCount)) * 100));

  return (
    <div className="sticky-progress-card">
      <div className="flex-between flex-items-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-muted">Application Progress</span>
        <span className="text-sm font-extrabold text-purple">{percentage}%</span>
      </div>

      <div className="progress-bar-bg mb-16">
        <div className="progress-bar-fill" style={{ width: `${percentage}%` }} />
      </div>

      <div className="text-xs text-muted mb-16 flex-between">
        <span>Required Documents</span>
        <strong className="text-dark font-semibold">{uploadedCount} / {requiredCount} complete</strong>
      </div>

      <button
        type="button"
        onClick={onContinue}
        disabled={isSubmitting}
        className="btn-primary-purple w-full py-12 flex-center gap-8 text-sm font-semibold"
      >
        {currentStep === totalSteps ? (
          isSubmitting ? 'Submitting Registration...' : 'Submit Application'
        ) : (
          <>
            Continue Next Step <ArrowRight size={16} />
          </>
        )}
      </button>

      <div className="mt-16 pt-12 border-t text-center text-xs text-muted flex-center gap-6">
        <ShieldCheck size={14} color="#6B21A8" />
        <span>Official EDEN Verified Encryption</span>
      </div>
    </div>
  );
};

export default StickyProgressSidebar;
