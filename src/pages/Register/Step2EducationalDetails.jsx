import React, { useState } from 'react';
import InputField from '../../components/InputField';
import DevOtpModal from '../../components/DevOtpModal';
import AadhaarOtpModal from './AadhaarOtpModal';
import { GraduationCap, ShieldCheck, Plus, Edit2, Trash2, Eye, CheckCircle2 } from 'lucide-react';
import studentService from '../../services/studentService';
import authService from '../../services/authService';

const Step2EducationalDetails = ({ formData, setFormData, errors }) => {
  // Aadhaar State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [aadhaarVerified, setAadhaarVerified] = useState(formData.aadhaarVerified || false);
  const [devOtpCode, setDevOtpCode] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [aadhaarError, setAadhaarError] = useState('');

  // Single Form State for Adding / Editing Education
  const [formInput, setFormInput] = useState({
    qualification: 'Undergraduate',
    customQualification: '',
    boardUniversity: '',
    instituteName: '',
    course: '',
    specialization: '',
    enrollmentNumber: '',
    yearOfStudy: 'First Year',
    fromYear: '2023',
    toYear: '2027',
    score: '',
    status: 'Pursuing',
    achievements: '',
    references: '',
    marksheet: null
  });

  const [formError, setFormError] = useState('');
  const [editingIndex, setEditingIndex] = useState(null); // null = Add mode, number = Edit mode
  const [viewRecord, setViewRecord] = useState(null); // Read-only preview modal

  const handleSendOtp = async () => {
    setAadhaarError('');
    setFormError('');
    const rawAadhaar = (formData.aadhaarNumber || '').trim();

    if (!rawAadhaar) {
      setAadhaarError('Aadhaar number is required.');
      return;
    }

    if (!/^\d{12}$/.test(rawAadhaar)) {
      setAadhaarError('Please enter a valid 12-digit Aadhaar number.');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await authService.sendAadhaarOTP(rawAadhaar);
      if (res?.devOtp) {
        setDevOtpCode(res.devOtp);
      }
      setShowOtpModal(true);
    } catch (err) {
      setAadhaarError(err.message || 'Failed to generate Aadhaar OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleAadhaarVerifiedSuccess = () => {
    setAadhaarVerified(true);
    setFormData({ ...formData, aadhaarVerified: true });
    setShowOtpModal(false);
  };

  const resetFormInput = () => {
    setFormInput({
      qualification: 'Undergraduate',
      customQualification: '',
      boardUniversity: '',
      instituteName: '',
      course: '',
      specialization: '',
      enrollmentNumber: '',
      yearOfStudy: 'First Year',
      fromYear: '2023',
      toYear: '2027',
      score: '',
      status: 'Pursuing',
      achievements: '',
      references: '',
      marksheet: null
    });
    setEditingIndex(null);
    setFormError('');
  };

  const handleAddOrUpdateEducation = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!formInput.instituteName.trim() || !formInput.course.trim() || !formInput.score.trim() || !formInput.boardUniversity.trim()) {
      setFormError('Please fill in required fields: Board / University, Institute Name, Course, and CGPA / Percentage.');
      return;
    }

    const payload = {
      qualification: formInput.qualification === 'Other' ? formInput.customQualification || 'Other' : formInput.qualification,
      boardUniversity: formInput.boardUniversity,
      institution: formInput.instituteName,
      course: formInput.course,
      fieldOfStudy: formInput.specialization,
      enrollmentNumber: formInput.enrollmentNumber,
      fromYear: parseInt(formInput.fromYear) || 2023,
      toYear: parseInt(formInput.toYear) || 2027,
      currentlyStudying: formInput.status === 'Pursuing',
      cgpaPercentage: formInput.score,
      achievements: formInput.achievements,
      referencesText: formInput.references
    };

    let savedRecord = null;
    try {
      if (editingIndex !== null && formData.academicHistory[editingIndex]?.id) {
        savedRecord = await studentService.updateEducation(formData.academicHistory[editingIndex].id, payload);
      } else {
        savedRecord = await studentService.addEducation(payload);
      }
    } catch (err) {
      setFormError(err.message || 'Failed to save education record to backend.');
      return;
    }

    const newRecord = {
      ...formInput,
      qualification: payload.qualification,
      id: savedRecord?.id || Date.now()
    };

    let updatedHistory = [...(formData.academicHistory || [])];
    if (editingIndex !== null) {
      updatedHistory[editingIndex] = newRecord;
    } else {
      updatedHistory.push(newRecord);
    }

    setFormData({ ...formData, academicHistory: updatedHistory });
    resetFormInput();
  };

  const handleEditRow = (index) => {
    const record = formData.academicHistory[index];
    setFormInput({
      qualification: ['10th', '12th', 'Diploma', 'Undergraduate', 'Postgraduate', 'PhD'].includes(record.qualification)
        ? record.qualification
        : 'Other',
      customQualification: ['10th', '12th', 'Diploma', 'Undergraduate', 'Postgraduate', 'PhD'].includes(record.qualification)
        ? ''
        : record.qualification,
      boardUniversity: record.boardUniversity || '',
      instituteName: record.instituteName || '',
      course: record.course || '',
      specialization: record.specialization || '',
      enrollmentNumber: record.enrollmentNumber || '',
      yearOfStudy: record.yearOfStudy || 'First Year',
      fromYear: record.fromYear ? record.fromYear.toString() : '2023',
      toYear: record.toYear ? record.toYear.toString() : '2027',
      score: record.score || '',
      status: record.status || (record.currentlyStudying ? 'Pursuing' : 'Completed'),
      achievements: record.achievements || '',
      references: record.references || '',
      marksheet: record.marksheet || null
    });
    setEditingIndex(index);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleDeleteRow = async (index) => {
    if (window.confirm('Are you sure you want to delete this education record from Academic History?')) {
      const record = formData.academicHistory[index];
      try {
        if (record?.id) {
          await studentService.deleteEducation(record.id);
        }
        const updated = formData.academicHistory.filter((_, i) => i !== index);
        setFormData({ ...formData, academicHistory: updated });
        if (editingIndex === index) {
          resetFormInput();
        }
      } catch (err) {
        setFormError(err.message || 'Failed to delete education record from backend.');
      }
    }
  };

  return (
    <div className="step-content-wrapper animate-fade-in">
      {/* 1. AADHAAR VERIFICATION SECTION */}
      <div className="info-block-card mb-24">
        <h3 className="block-title flex-items-center gap-8">
          <ShieldCheck size={20} color="#564468" /> Aadhaar Verification
        </h3>

        {aadhaarVerified ? (
          <div className="aadhaar-verified-badge flex-items-center gap-8">
            <CheckCircle2 size={24} color="#2E7D32" />
            <div>
              <strong className="text-green">✓ Aadhaar Verified</strong>
              <span className="sub-text-id">Aadhaar No: XXXX-XXXX-{(formData.aadhaarNumber || '1234').slice(-4)}</span>
            </div>
          </div>
        ) : (
          <div className="aadhaar-verification-box">
            <div className="form-grid-2">
              <InputField
                label="Aadhaar Number (12 Digits)"
                placeholder="1234 5678 9012"
                value={formData.aadhaarNumber || ''}
                onChange={(e) => {
                  setFormData({ ...formData, aadhaarNumber: e.target.value });
                  if (aadhaarError) setAadhaarError('');
                }}
                error={aadhaarError || errors?.aadhaarNumber}
                id="aadhaarNumber"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                className="btn-create-sch align-self-end mb-4"
                disabled={otpLoading}
              >
                {otpLoading ? 'Generating...' : 'Generate OTP'}
              </button>
            </div>
          </div>
        )}
      </div>
      <br></br>

      {/* Aadhaar OTP Dialog Modal */}
      {showOtpModal && (
        <AadhaarOtpModal
          aadhaarNumber={formData.aadhaarNumber}
          onVerified={handleAadhaarVerifiedSuccess}
          onClose={() => setShowOtpModal(false)}
        />
      )}

      {/* Development Mode OTP Notification Modal */}
      {devOtpCode && (
        <DevOtpModal
          otpCode={devOtpCode}
          onClose={() => setDevOtpCode('')}
        />
      )}

      {/* 2. SINGLE INLINE EDUCATIONAL DETAILS DATA-ENTRY FORM */}
      <div className="info-block-card mb-24">
        <div className="flex-between mb-16">
          <h3 className="section-form-title flex-items-center gap-8 mb-0">
            <GraduationCap size={20} color="#564468" /> Educational Details
          </h3>
          {editingIndex !== null && (
            <span className="user-role-badge">Editing Row #{editingIndex + 1}</span>
          )}
        </div>

        {(formError || errors?.educationList) && (
          <div className="auth-error-alert mb-12" id="educationList">
            {formError || errors?.educationList}
          </div>
        )}

        <form onSubmit={handleAddOrUpdateEducation}>
          <div className="form-grid-2">
            <div className="input-field-wrapper">
              <InputField
                label="Qualification"
                required
                type="select"
                options={['10th', '12th', 'Diploma', 'Undergraduate', 'Postgraduate', 'PhD', 'Other']}
                value={formInput.qualification}
                onChange={(e) => setFormInput({ ...formInput, qualification: e.target.value })}
              />
              {formInput.qualification === 'Other' && (
                <InputField
                  label="Specify Qualification"
                  required
                  placeholder="e.g. Vocational Certification"
                  value={formInput.customQualification}
                  onChange={(e) => setFormInput({ ...formInput, customQualification: e.target.value })}
                />
              )}
            </div>

            <InputField
              label="Board / University"
              required
              placeholder="e.g. State Board / Anna University / CBSE"
              value={formInput.boardUniversity}
              onChange={(e) => setFormInput({ ...formInput, boardUniversity: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Institute Name"
              required
              placeholder="e.g. Coimbatore Institute of Technology"
              value={formInput.instituteName}
              onChange={(e) => setFormInput({ ...formInput, instituteName: e.target.value })}
            />

            <InputField
              label="Course"
              required
              placeholder="e.g. Higher Secondary / B.Tech"
              value={formInput.course}
              onChange={(e) => setFormInput({ ...formInput, course: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Specialization / Field of Study"
              placeholder="e.g. Computer Science / Science / Commerce"
              value={formInput.specialization}
              onChange={(e) => setFormInput({ ...formInput, specialization: e.target.value })}
            />

            <InputField
              label="Enrollment / Registration Number"
              placeholder="e.g. 23CSE104"
              value={formInput.enrollmentNumber}
              onChange={(e) => setFormInput({ ...formInput, enrollmentNumber: e.target.value })}
            />
          </div>

          <div className="form-grid-3">
            <InputField
              label="Year of Study"
              type="select"
              options={['First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Final Year', 'N/A (Completed)']}
              value={formInput.yearOfStudy}
              onChange={(e) => setFormInput({ ...formInput, yearOfStudy: e.target.value })}
            />

            <InputField
              label="Course Duration (From Year)"
              required
              placeholder="2023"
              value={formInput.fromYear}
              onChange={(e) => setFormInput({ ...formInput, fromYear: e.target.value })}
            />

            <InputField
              label="Course Duration (To Year)"
              required
              placeholder="2027"
              value={formInput.toYear}
              onChange={(e) => setFormInput({ ...formInput, toYear: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="CGPA / Percentage"
              required
              placeholder="e.g. 8.8 CGPA or 88%"
              value={formInput.score}
              onChange={(e) => setFormInput({ ...formInput, score: e.target.value })}
            />

            <InputField
              label="Status"
              required
              type="select"
              options={['Completed', 'Pursuing']}
              value={formInput.status}
              onChange={(e) => setFormInput({ ...formInput, status: e.target.value })}
            />
          </div>

          <div className="input-group-field mt-12">
            <label className="input-label">Academic Achievements</label>
            <textarea
              className="custom-textarea"
              rows={2}
              placeholder="Mention rank certificates, awards, hackathons..."
              value={formInput.achievements}
              onChange={(e) => setFormInput({ ...formInput, achievements: e.target.value })}
            ></textarea>
          </div>

          <div className="input-group-field mt-12">
            <label className="input-label">Academic References</label>
            <textarea
              className="custom-textarea"
              rows={2}
              placeholder="Professor Name, Department, Contact info..."
              value={formInput.references}
              onChange={(e) => setFormInput({ ...formInput, references: e.target.value })}
            ></textarea>
          </div>

          {/* DYNAMIC FORM BUTTON */}
          <div className="flex-between mt-20">
            {editingIndex !== null ? (
              <button type="button" onClick={resetFormInput} className="btn-wizard-cancel">
                Cancel Edit
              </button>
            ) : <div />}

            <button type="submit" className="btn-create-sch">
              <Plus size={16} /> {editingIndex !== null ? 'Update Education' : '+ Add Education'}
            </button>
          </div>
        </form>
      </div>
      <br></br>
      {/* 3. ACADEMIC HISTORY TABLE */}
      <h3 className="section-form-title mt-28">Academic History</h3>

      <div className="table-card-wrapper mb-24">
        <table className="comm-data-table">
          <thead>
            <tr>
              <th>Qualification</th>
              <th>Institute</th>
              <th>Course</th>
              <th>Duration</th>
              <th>CGPA / %</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(formData.academicHistory || []).length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-20 text-muted">
                  No education records added yet. Fill the Educational Details form above and click "+ Add Education".
                </td>
              </tr>
            ) : (
              formData.academicHistory.map((item, idx) => (
                <tr key={idx} className={editingIndex === idx ? 'row-editing-active' : ''}>
                  <td><strong>{item.qualification}</strong></td>
                  <td>{item.instituteName}</td>
                  <td>{item.course}</td>
                  <td>{item.fromYear} – {item.toYear}</td>
                  <td><span className="score-percentage-pill">{item.score}</span></td>
                  <td><span className={`status-pill ${item.status ? item.status.toLowerCase() : 'completed'}`}>{item.status || 'Completed'}</span></td>
                  <td>
                    <div className="table-actions-row flex-gap-8">
                      <button
                        type="button"
                        onClick={() => setViewRecord(item)}
                        className="icon-action-btn"
                        title="View Preview"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditRow(idx)}
                        className="icon-action-btn"
                        title="Edit Record"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(idx)}
                        className="icon-action-btn danger"
                        title="Delete Record"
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

      {/* READ-ONLY VIEW PREVIEW MODAL */}
      {viewRecord && (
        <div className="modal-backdrop animate-fade-in">
          <div className="modal-card" style={{ maxWidth: '540px' }}>
            <div className="flex-between mb-16">
              <h3 className="card-sub-title">Education Record Preview</h3>
            </div>

            <div className="display-fields-grid single-col">
              <div className="display-field-item">
                <span>Qualification:    </span>
                <strong>{viewRecord.qualification}</strong>
              </div>
              <div className="display-field-item">
                <span>Institute Name:   </span>
                <strong>{viewRecord.instituteName}</strong>
              </div>
              <div className="display-field-item">
                <span>Board / University:   </span>
                <strong>{viewRecord.boardUniversity}</strong>
              </div>
              <div className="display-field-item">
                <span>Course & Specialization:   </span>
                <strong>{viewRecord.course} {viewRecord.specialization ? `(${viewRecord.specialization})` : ''}</strong>
              </div>
              <div className="display-field-item">
                <span>Duration:   </span>
                <strong>{viewRecord.fromYear} to {viewRecord.toYear}</strong>
              </div>
              <div className="display-field-item">
                <span>CGPA / Percentage:    </span>
                <strong>{viewRecord.score}</strong>
              </div>
              <div className="display-field-item">
                <span>Status:   </span>
                <strong>{viewRecord.status || 'Completed'}</strong>
              </div>
              {viewRecord.achievements && (
                <div className="display-field-item">
                  <span>Achievements:   </span>
                  <strong>{viewRecord.achievements}</strong>
                </div>
              )}
            </div>
            <br></br>
            <button onClick={() => setViewRecord(null)} className="btn-create-sch mt-20 w-full">
              Close Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Step2EducationalDetails;
