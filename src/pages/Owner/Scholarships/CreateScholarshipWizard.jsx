import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Save, Check, Info, Shield, HelpCircle } from 'lucide-react';
import InputField from '../../../components/InputField';
import './OwnerScholarships.css';

const CreateScholarshipWizard = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    scholarshipName: 'Merit Scholarship 2026',
    description: 'For meritorious students with excellent academic records across multi-disciplines.',
    awardAmount: '50000',
    numberOfAwards: '50',
    startDate: '2026-06-01',
    deadline: '2026-07-15',
    announcementDate: '2026-08-01',
    minCgpa: '8.0',
    maxIncome: '600000',
    fieldOfStudy: 'Computer Science & Engineering',
    degreeLevel: 'Undergraduate'
  });

  const [savedMsg, setSavedMsg] = useState('');

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    } else {
      setSavedMsg('Scholarship program published successfully!');
      setTimeout(() => {
        navigate('/owner/scholarships');
      }, 1500);
    }
  };

  return (
    <div className="create-scholarship-wizard animate-fade-in">
      <Link to="/owner/scholarships" className="back-link-text">
        <ArrowLeft size={16} /> Back to Scholarships
      </Link>

      <div className="wizard-header">
        <h1 className="comm-subpage-title">Create New Scholarship</h1>
        <p className="comm-subpage-subtitle">Fill in the primary details to start building your scholarship program.</p>
      </div>

      {savedMsg && (
        <div className="auth-success-alert mb-16">{savedMsg}</div>
      )}

      {/* 5-Step Progress Header */}
      <div className="wizard-step-progress">
        <div className={`step-item ${currentStep === 1 ? 'active' : ''} ${currentStep > 1 ? 'done' : ''}`}>
          <div className="step-circle">{currentStep > 1 ? <Check size={16} /> : 1}</div>
          <span className="step-label">Basic Info</span>
        </div>
        <div className={`step-item ${currentStep === 2 ? 'active' : ''} ${currentStep > 2 ? 'done' : ''}`}>
          <div className="step-circle">{currentStep > 2 ? <Check size={16} /> : 2}</div>
          <span className="step-label">Eligibility</span>
        </div>
        <div className={`step-item ${currentStep === 3 ? 'active' : ''} ${currentStep > 3 ? 'done' : ''}`}>
          <div className="step-circle">{currentStep > 3 ? <Check size={16} /> : 3}</div>
          <span className="step-label">Documents</span>
        </div>
        <div className={`step-item ${currentStep === 4 ? 'active' : ''} ${currentStep > 4 ? 'done' : ''}`}>
          <div className="step-circle">{currentStep > 4 ? <Check size={16} /> : 4}</div>
          <span className="step-label">Funding</span>
        </div>
        <div className={`step-item ${currentStep === 5 ? 'active' : ''}`}>
          <div className="step-circle">5</div>
          <span className="step-label">Publish</span>
        </div>
      </div>

      {/* Main Wizard Form Card */}
      <div className="wizard-form-card">
        {currentStep === 1 && (
          <div className="wizard-step-content animate-fade-in">
            <h3 className="section-form-title">General Information</h3>

            <InputField
              label="Scholarship Name *"
              placeholder="e.g. Merit Scholarship 2026"
              value={formData.scholarshipName}
              onChange={(e) => setFormData({ ...formData, scholarshipName: e.target.value })}
              required
            />

            <div className="input-group-field">
              <label className="input-label">Description *</label>
              <textarea
                className="custom-textarea"
                rows={4}
                placeholder="Briefly describe the purpose and background of this scholarship program..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              ></textarea>
            </div>

            <div className="form-grid-2">
              <InputField
                label="Award Amount (₹) *"
                placeholder="50,000"
                value={formData.awardAmount}
                onChange={(e) => setFormData({ ...formData, awardAmount: e.target.value })}
                required
              />
              <InputField
                label="Number of Awards *"
                placeholder="e.g. 50"
                value={formData.numberOfAwards}
                onChange={(e) => setFormData({ ...formData, numberOfAwards: e.target.value })}
                required
              />
            </div>

            <div className="form-grid-3">
              <InputField
                label="Application Start Date *"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
              <InputField
                label="Application Deadline *"
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
              <InputField
                label="Announcement Date *"
                type="date"
                value={formData.announcementDate}
                onChange={(e) => setFormData({ ...formData, announcementDate: e.target.value })}
              />
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="wizard-step-content animate-fade-in">
            <h3 className="section-form-title">Eligibility Criteria Configuration</h3>
            <div className="form-grid-2">
              <InputField
                label="Minimum CGPA / Percentage *"
                placeholder="e.g. 8.0 or 80%"
                value={formData.minCgpa}
                onChange={(e) => setFormData({ ...formData, minCgpa: e.target.value })}
              />
              <InputField
                label="Maximum Annual Family Income (₹) *"
                placeholder="6,00,000"
                value={formData.maxIncome}
                onChange={(e) => setFormData({ ...formData, maxIncome: e.target.value })}
              />
            </div>

            <div className="form-grid-2">
              <InputField
                label="Field of Study *"
                type="select"
                options={['Computer Science & Engineering', 'Electrical Engineering', 'Medicine', 'Arts & Commerce']}
                value={formData.fieldOfStudy}
                onChange={(e) => setFormData({ ...formData, fieldOfStudy: e.target.value })}
              />
              <InputField
                label="Degree Level *"
                type="select"
                options={['Undergraduate', 'Postgraduate', 'High School', 'Doctorate']}
                value={formData.degreeLevel}
                onChange={(e) => setFormData({ ...formData, degreeLevel: e.target.value })}
              />
            </div>
          </div>
        )}

        {currentStep > 2 && (
          <div className="wizard-step-content animate-fade-in">
            <h3 className="section-form-title">Step {currentStep} Configuration</h3>
            <p className="auth-subtitle">Configure parameters for {currentStep === 3 ? 'Required Documents' : currentStep === 4 ? 'Funding Allocation' : 'Final Review & Publish'}.</p>
          </div>
        )}

        <div className="wizard-actions-bar">
          <button onClick={() => navigate('/owner/scholarships')} className="btn-wizard-cancel">
            Cancel
          </button>

          <div className="actions-right-group">
            <button className="btn-wizard-draft">
              <Save size={16} /> Save Draft
            </button>
            <button onClick={handleNext} className="btn-wizard-next">
              {currentStep === 5 ? 'Publish Scholarship Program' : 'Save & Continue →'}
            </button>
          </div>
        </div>
      </div>

      {/* Guidance Cards */}
      <div className="wizard-guidance-grid mt-24">
        <div className="guidance-card">
          <Info size={20} color="#564468" />
          <div>
            <strong>Naming Tip</strong>
            <p>Use clear, descriptive names that reflect eligibility or the year to help students find your program easily.</p>
          </div>
        </div>

        <div className="guidance-card">
          <Shield size={20} color="#564468" />
          <div>
            <strong>Funding Guardrails</strong>
            <p>Ensure the total budget matches the (Amount × Awards) calculation. You can update this in the Funding step later.</p>
          </div>
        </div>

        <div className="guidance-card">
          <HelpCircle size={20} color="#564468" />
          <div>
            <strong>Need Help?</strong>
            <p>Contact our institutional support team if you have questions about regional compliance or legal requirements.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateScholarshipWizard;
