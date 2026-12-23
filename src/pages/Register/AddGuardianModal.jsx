import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import InputField from '../../components/InputField';

const AddGuardianModal = ({ initialData, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    relationship: 'Father',
    occupation: '',
    employerName: '',
    employmentType: 'Salaried',
    monthlyIncome: '',
    annualIncome: '',
    contactNumber: '',
    email: '',
    address: '',
    salarySlip: null,
    incomeCert: null
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleMonthlyChange = (val) => {
    const monthly = parseFloat(val) || 0;
    const calculatedAnnual = monthly ? (monthly * 12).toString() : '';
    setFormData({
      ...formData,
      monthlyIncome: val,
      annualIncome: calculatedAnnual
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.occupation.trim() || !formData.monthlyIncome) {
      setError('Please fill in Guardian Name, Occupation, and Monthly Income.');
      return;
    }

    onSave({ ...formData, id: initialData?.id || Date.now() });
    onClose();
  };

  return (
    <div className="modal-backdrop animate-fade-in">
      <div className="modal-card" style={{ maxWidth: '640px' }}>
        <div className="flex-between mb-16">
          <h3 className="card-sub-title">{initialData ? 'Edit Guardian Info' : 'Add Guardian Info'}</h3>
          <button onClick={onClose} className="icon-action-btn"><X size={16} /></button>
        </div>

        {error && <div className="auth-error-alert mb-12">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-grid-2">
            <InputField
              label="Guardian Name *"
              placeholder="Enter guardian name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />

            <InputField
              label="Relationship *"
              type="select"
              options={['Father', 'Mother', 'Brother', 'Sister', 'Uncle', 'Aunt', 'Grandparent', 'Legal Guardian', 'Other']}
              value={formData.relationship}
              onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Occupation *"
              placeholder="e.g. Accountant / Business Owner"
              value={formData.occupation}
              onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
              required
            />

            <InputField
              label="Employer / Business Name"
              placeholder="Company or Firm Name"
              value={formData.employerName}
              onChange={(e) => setFormData({ ...formData, employerName: e.target.value })}
            />
          </div>

          <div className="form-grid-3">
            <InputField
              label="Employment Type"
              type="select"
              options={['Salaried', 'Self-Employed', 'Daily Wage', 'Retired', 'Unemployed']}
              value={formData.employmentType}
              onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })}
            />

            <InputField
              label="Monthly Income (₹) *"
              type="number"
              placeholder="25000"
              value={formData.monthlyIncome}
              onChange={(e) => handleMonthlyChange(e.target.value)}
              required
            />

            <InputField
              label="Annual Income (₹) Auto"
              type="number"
              placeholder="300000"
              value={formData.annualIncome}
              onChange={(e) => setFormData({ ...formData, annualIncome: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Contact Mobile Number *"
              placeholder="10 digit mobile"
              value={formData.contactNumber}
              onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
            />

            <InputField
              label="Email (Optional)"
              type="email"
              placeholder="guardian@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <div className="input-group-field">
              <label className="input-label">Upload Salary Slip / Proof</label>
              <input
                type="file"
                className="file-chooser-input"
                onChange={(e) => setFormData({ ...formData, salarySlip: e.target.files[0]?.name || 'salary_slip.pdf' })}
              />
            </div>

            <div className="input-group-field">
              <label className="input-label">Upload Income Certificate</label>
              <input
                type="file"
                className="file-chooser-input"
                onChange={(e) => setFormData({ ...formData, incomeCert: e.target.files[0]?.name || 'income_cert.pdf' })}
              />
            </div>
          </div>

          <div className="flex-between mt-20">
            <button type="button" onClick={onClose} className="btn-wizard-cancel">Cancel</button>
            <button type="submit" className="btn-create-sch">
              <Check size={16} /> Save Guardian Details
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddGuardianModal;
