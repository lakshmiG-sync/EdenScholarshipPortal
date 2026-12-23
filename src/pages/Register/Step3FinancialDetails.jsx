import React, { useState } from 'react';
import InputField from '../../components/InputField';
import AddGuardianModal from './AddGuardianModal';
import { DollarSign, Plus, Edit2, Trash2, ShieldAlert, UserCheck, HeartHandshake } from 'lucide-react';
import studentService from '../../services/studentService';

const Step3FinancialDetails = ({ formData, setFormData, errors }) => {
  const [showGuardianModal, setShowGuardianModal] = useState(false);
  const [editingGuardianIndex, setEditingGuardianIndex] = useState(null);
  const [errorAlert, setErrorAlert] = useState('');

  const supportSource = formData.supportSource || 'Parent / Guardian Only';

  const handleSupportSourceChange = (val) => {
    setFormData({ ...formData, supportSource: val });
  };

  const handleSelfMonthlyChange = (val) => {
    const monthly = parseFloat(val) || 0;
    const calculatedAnnual = monthly ? (monthly * 12).toString() : '0';
    setFormData({
      ...formData,
      selfMonthlyIncome: val,
      selfAnnualIncome: calculatedAnnual
    });
  };

  const handleSaveGuardian = async (guardianRecord) => {
    setErrorAlert('');
    let saved = null;
    try {
      saved = await studentService.addGuardian({
        name: guardianRecord.name,
        relationship: guardianRecord.relationship,
        phone: guardianRecord.contactNumber,
        email: guardianRecord.email,
        occupation: guardianRecord.occupation,
        employer: guardianRecord.employerName,
        annualIncome: parseFloat(guardianRecord.annualIncome) || 0,
        address: guardianRecord.address || ''
      });
    } catch (err) {
      setErrorAlert(err.message || 'Failed to save guardian record to backend.');
      return;
    }

    const newGuardian = {
      ...guardianRecord,
      id: saved?.id || Date.now()
    };

    let updatedGuardians = [...(formData.guardians || [])];
    if (editingGuardianIndex !== null) {
      updatedGuardians[editingGuardianIndex] = newGuardian;
    } else {
      updatedGuardians.push(newGuardian);
    }
    setFormData({ ...formData, guardians: updatedGuardians });
    setEditingGuardianIndex(null);
  };

  const handleDeleteGuardian = async (index) => {
    setErrorAlert('');
    const guardianRecord = formData.guardians[index];
    try {
      if (guardianRecord?.id) {
        await studentService.deleteGuardian(guardianRecord.id);
      }
      const updated = formData.guardians.filter((_, i) => i !== index);
      setFormData({ ...formData, guardians: updated });
    } catch (err) {
      setErrorAlert(err.message || 'Failed to delete guardian record from backend.');
    }
  };

  // Compute Total Annual Family Income
  const calculateTotalFamilyIncome = () => {
    let total = 0;
    if (supportSource === 'Self Earning Only' || supportSource === 'Both Self and Parent/Guardian') {
      total += parseFloat(formData.selfAnnualIncome) || 0;
    }
    if (supportSource === 'Parent / Guardian Only' || supportSource === 'Both Self and Parent/Guardian') {
      (formData.guardians || []).forEach(g => {
        total += parseFloat(g.annualIncome) || 0;
      });
    }
    return total;
  };

  const totalFamilyIncome = calculateTotalFamilyIncome();

  return (
    <div className="step-content-wrapper animate-fade-in">
      <h3 className="section-form-title flex-items-center gap-8">
        <DollarSign size={20} color="#564468" /> Financial Information
      </h3>

      {errorAlert && <div className="auth-error-alert mb-16">{errorAlert}</div>}

      {/* SUPPORT SOURCE RADIO SELECTION */}
      <div className="info-block-card mb-24">
        <h4 className="block-title">Who financially supports your education? *</h4>
        <div className="radio-list-group mt-12">
          <label className="radio-option">
            <input
              type="radio"
              name="supportSource"
              value="Self Earning Only"
              checked={supportSource === 'Self Earning Only'}
              onChange={(e) => handleSupportSourceChange(e.target.value)}
            />
            <span>Self Earning Only (I pay for my education from my own job/income)</span>
          </label>

          <label className="radio-option">
            <input
              type="radio"
              name="supportSource"
              value="Parent / Guardian Only"
              checked={supportSource === 'Parent / Guardian Only'}
              onChange={(e) => handleSupportSourceChange(e.target.value)}
            />
            <span>Parent / Guardian Only (My parents or legal guardians support me)</span>
          </label>

          <label className="radio-option">
            <input
              type="radio"
              name="supportSource"
              value="Both Self and Parent/Guardian"
              checked={supportSource === 'Both Self and Parent/Guardian'}
              onChange={(e) => handleSupportSourceChange(e.target.value)}
            />
            <span>Both Self and Parent/Guardian (Combined income)</span>
          </label>

          <label className="radio-option">
            <input
              type="radio"
              name="supportSource"
              value="No Regular Income"
              checked={supportSource === 'No Regular Income'}
              onChange={(e) => handleSupportSourceChange(e.target.value)}
            />
            <span>No Regular Income / Financial Hardship (BPL / Orphan / Crisis)</span>
          </label>
        </div>
      </div>
      <br></br>
      {/* SECTION 1: SELF EARNING DETAILS */}
      {(supportSource === 'Self Earning Only' || supportSource === 'Both Self and Parent/Guardian') && (
        <div className="info-block-card mb-24 animate-fade-in">
          <h4 className="block-title flex-items-center gap-8">
            <UserCheck size={18} color="#564468" /> Self Earning Details
          </h4>

          <div className="form-grid-2 mt-12">
            <InputField
              label="Employment Status *"
              type="select"
              options={['Full-Time Employed', 'Part-Time Employed', 'Freelancer / Intern', 'Self-Employed / Business']}
              value={formData.selfEmploymentStatus || 'Part-Time Employed'}
              onChange={(e) => setFormData({ ...formData, selfEmploymentStatus: e.target.value })}
            />

            <InputField
              label="Employer / Company Name *"
              placeholder="e.g. Tech Solutions Pvt Ltd"
              value={formData.selfEmployerName || ''}
              onChange={(e) => setFormData({ ...formData, selfEmployerName: e.target.value })}
            />
          </div>

          <div className="form-grid-3">
            <InputField
              label="Occupation *"
              placeholder="Junior Developer / Intern"
              value={formData.selfOccupation || ''}
              onChange={(e) => setFormData({ ...formData, selfOccupation: e.target.value })}
            />

            <InputField
              label="Monthly Income (₹) *"
              type="number"
              placeholder="15000"
              value={formData.selfMonthlyIncome || ''}
              onChange={(e) => handleSelfMonthlyChange(e.target.value)}
            />

            <InputField
              label="Annual Income (₹) Auto"
              type="number"
              placeholder="180000"
              value={formData.selfAnnualIncome || ''}
              onChange={(e) => setFormData({ ...formData, selfAnnualIncome: e.target.value })}
            />
          </div>
        </div>
      )}

      {/* SECTION 2: PARENT / GUARDIAN DETAILS */}
      {(supportSource === 'Parent / Guardian Only' || supportSource === 'Both Self and Parent/Guardian') && (
        <div className="info-block-card mb-24 animate-fade-in">
          <div className="flex-between mb-16">
            <h4 className="block-title flex-items-center gap-8">
              <HeartHandshake size={18} color="#564468" /> Parent / Guardian Details
            </h4>
            <button
              type="button"
              onClick={() => { setEditingGuardianIndex(null); setShowGuardianModal(true); }}
              className="btn-create-sch"
            >
              <Plus size={16} /> Add Guardian
            </button>
          </div>

          <div className="table-card-wrapper">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th>Guardian Name</th>
                  <th>Relationship</th>
                  <th>Occupation</th>
                  <th>Monthly (₹)</th>
                  <th>Annual Income (₹)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(formData.guardians || []).length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-20 text-muted">
                      No guardians added yet. Click "+ Add Guardian" to add parent/guardian details.
                    </td>
                  </tr>
                ) : (
                  formData.guardians.map((g, idx) => (
                    <tr key={idx}>
                      <td><strong>{g.name}</strong></td>
                      <td>{g.relationship}</td>
                      <td>{g.occupation}</td>
                      <td>₹ {g.monthlyIncome}</td>
                      <td><strong>₹ {g.annualIncome}</strong></td>
                      <td>
                        <div className="table-actions-row flex-gap-8">
                          <button
                            type="button"
                            onClick={() => { setEditingGuardianIndex(idx); setShowGuardianModal(true); }}
                            className="icon-action-btn"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteGuardian(idx)}
                            className="icon-action-btn danger"
                          >
                            <Trash2 size={14} color="#DC2626" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <br></br>

      {/* SECTION 3: TOTAL FAMILY INCOME SUMMARY CARD */}
      {supportSource !== 'No Regular Income' && (
        <div className="income-summary-card mb-24 animate-fade-in">
          <span>Calculated Total Annual Family Income</span>
          <strong className="total-family-amount">₹ {totalFamilyIncome.toLocaleString('en-IN')} / Year</strong>
          <small>Includes student and all listed guardians' income</small>
        </div>
      )}

      {/* SECTION 4: NO REGULAR INCOME / HARDSHIP */}
      {supportSource === 'No Regular Income' && (
        <div className="info-block-card yellow-card mb-24 animate-fade-in">
          <h4 className="block-title flex-items-center gap-8 text-dark">
            <ShieldAlert size={20} color="#D97706" /> Financial Hardship Details
          </h4>

          <div className="input-group-field mt-12">
            <label className="input-label">Reason for Financial Hardship / No Income *</label>
            <textarea
              className="custom-textarea"
              rows={4}
              placeholder="Describe your family financial condition e.g. Unemployed, Single Parent, Medical Crisis..."
              value={formData.hardshipReason || ''}
              onChange={(e) => setFormData({ ...formData, hardshipReason: e.target.value })}
            ></textarea>
          </div>

          <div className="tip-callout-box mt-16">
            <strong>Mandatory Upload Required in Step 4:</strong> You must upload an Income Certificate, BPL Card, or Government Financial Hardship Certificate to prove eligibility.
          </div>
        </div>
      )}

      {/* Add Guardian Modal */}
      {showGuardianModal && (
        <AddGuardianModal
          initialData={editingGuardianIndex !== null ? formData.guardians[editingGuardianIndex] : null}
          onSave={handleSaveGuardian}
          onClose={() => setShowGuardianModal(false)}
        />
      )}
    </div>
  );
};

export default Step3FinancialDetails;
