import React from 'react';
import { Check } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Organization' },
  { id: 2, title: 'Applicant' },
  { id: 3, title: 'Documents' },
  { id: 4, title: 'Review' },
  { id: 5, title: 'Submit' }
];

const RegistrationStepper = ({ currentStep, onStepClick }) => {
  return (
    <div className="registration-stepper-card">
      <div className="stepper-track-wrapper">
        {STEPS.map((step, idx) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;

          let statusText = 'Upcoming';
          if (isCompleted) statusText = 'Completed';
          if (isCurrent) statusText = 'Current Step';

          return (
            <React.Fragment key={step.id}>
              <button
                type="button"
                onClick={() => onStepClick && onStepClick(step.id)}
                className={`stepper-node-item ${isCompleted ? 'is-completed' : ''} ${isCurrent ? 'is-current' : ''}`}
                title={`Go to ${step.title}`}
              >
                <div className="stepper-icon-circle">
                  {isCompleted ? <Check size={16} strokeWidth={3} /> : step.id}
                </div>
                <div className="stepper-text-group">
                  <span className="stepper-title-text">{step.title}</span>
                  <span className="stepper-status-subtext">{statusText}</span>
                </div>
              </button>

              {idx < STEPS.length - 1 && (
                <div className={`stepper-connector-line ${step.id < currentStep ? 'line-filled' : ''}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div className="stepper-pill-badge">
        <span>STEP {currentStep} OF {STEPS.length}</span>
      </div>
    </div>
  );
};

export default RegistrationStepper;
