import React, { useState } from 'react';
import { Code, X, Wrench } from 'lucide-react';

const TestModeToolbar = ({ activeScenario, onApplyScenario }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* FLOATING DEVELOPER TOOLS TRIGGER BUTTON */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="dev-tools-trigger-btn"
        title="Developer Test Mode Tools"
      >
        <Code size={16} color="#E4D5F2" />
        <span>Developer Tools</span>
      </button>

      {/* POPUP MODAL FOR SYNTHETIC TEST CONTROLS */}
      {isOpen && (
        <div className="dev-tools-overlay" onClick={() => setIsOpen(false)}>
          <div
            className="dev-tools-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dev-tools-header">
              <div className="dev-tools-title-group">
                <Wrench size={18} color="#10B981" />
                <span>Synthetic Dev Scenarios</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="dev-tools-close-btn"
              >
                <X size={18} />
              </button>
            </div>

            <p className="dev-tools-desc">
              Pre-fill synthetic test data to test OCR validation, field extraction, name/org mismatches, and document verification rules:
            </p>

            <div className="dev-tools-buttons-grid">
              <button
                type="button"
                onClick={() => { onApplyScenario('USER_A'); setIsOpen(false); }}
                className={`dev-scenario-btn ${activeScenario === 'USER_A' ? 'active' : ''}`}
              >
                ⚡ User A (Edu Inst)
              </button>
              <button
                type="button"
                onClick={() => { onApplyScenario('USER_B'); setIsOpen(false); }}
                className={`dev-scenario-btn ${activeScenario === 'USER_B' ? 'active' : ''}`}
              >
                🏢 User B (Corporate CSR)
              </button>
              <button
                type="button"
                onClick={() => { onApplyScenario('NAME_MISMATCH'); setIsOpen(false); }}
                className={`dev-scenario-btn ${activeScenario === 'NAME_MISMATCH' ? 'active' : ''}`}
              >
                ⚠️ Name Mismatch
              </button>

              <button
                type="button"
                onClick={() => { onApplyScenario('EXPIRED'); setIsOpen(false); }}
                className={`dev-scenario-btn ${activeScenario === 'EXPIRED' ? 'active' : ''}`}
              >
                ⏰ Expired Auth
              </button>
              <button
                type="button"
                onClick={() => { onApplyScenario('MISSING_DOC'); setIsOpen(false); }}
                className={`dev-scenario-btn ${activeScenario === 'MISSING_DOC' ? 'active' : ''}`}
              >
                📄 Missing Mandatory
              </button>
            </div>

            <div className="text-right mt-10">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="btn-wizard-secondary-clean py-6 px-16 text-xs"
              >
                Close Tools
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TestModeToolbar;
