import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit2, Calendar, Award, FileText, CheckCircle2, Upload, Users, Globe } from 'lucide-react';
import InputField from '../../../components/InputField';
import './OwnerScholarships.css';

const OwnerScholarshipDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [published, setPublished] = useState(true);

  const [details, setDetails] = useState({
    name: 'Merit Scholarship 2026',
    awardAmount: '₹50,000',
    deadline: '2026-07-15',
    minCgpa: '8.0',
    maxIncome: '6,00,000',
    status: 'Active'
  });

  return (
    <div className="portal-scholarship-detail animate-fade-in">
      <Link to="/owner/scholarships" className="back-link-text">
        <ArrowLeft size={16} /> Back to Scholarships
      </Link>

      {/* Header Card */}
      <div className="comm-sch-detail-header">
        <div>
          <div className="flex-between">
            <h1 className="comm-subpage-title">{details.name}</h1>
            <span className={`status-pill ${published ? 'active' : 'pending'}`}>
              {published ? 'Published & Active' : 'Draft / Unpublished'}
            </span>
          </div>
          <p className="comm-subpage-subtitle">Offered by Cambridge Education Board • ID: {id || 'sch-101'}</p>
        </div>

        <div className="comm-sch-detail-actions">
          <button onClick={() => setPublished(!published)} className="btn-toggle-publish">
            {published ? 'Unpublish Scholarship' : 'Publish Program'}
          </button>
          <button onClick={() => setEditing(!editing)} className="btn-edit-sch">
            <Edit2 size={16} /> {editing ? 'Save Changes' : 'Edit Eligibility & Details'}
          </button>
        </div>
      </div>

      {/* Key Stats Bar */}
      <div className="detail-key-stats-grid mt-20">
        <div className="key-stat-box">
          <span>Award Amount</span>
          <strong>{details.awardAmount}</strong>
        </div>
        <div className="key-stat-box">
          <span>Applications Received</span>
          <strong>56 Candidates</strong>
        </div>
        <div className="key-stat-box">
          <span>Application Deadline</span>
          <strong>{details.deadline}</strong>
        </div>
        <div className="key-stat-box">
          <span>Status</span>
          <strong className="text-green">Active</strong>
        </div>
      </div>

      {/* Detail Sections */}
      <div className="detail-section-card mt-24">
        <h3 className="detail-section-title">Eligibility Requirements</h3>
        {editing ? (
          <div className="form-grid-2">
            <InputField
              label="Minimum CGPA / Score"
              value={details.minCgpa}
              onChange={(e) => setDetails({ ...details, minCgpa: e.target.value })}
            />
            <InputField
              label="Max Annual Family Income (₹)"
              value={details.maxIncome}
              onChange={(e) => setDetails({ ...details, maxIncome: e.target.value })}
            />
            <InputField
              label="Deadline"
              type="date"
              value={details.deadline}
              onChange={(e) => setDetails({ ...details, deadline: e.target.value })}
            />
          </div>
        ) : (
          <ul className="eligibility-check-list">
            <li><CheckCircle2 size={18} color="#2E7D32" /> Minimum CGPA requirement: {details.minCgpa} or 80%+ equivalent.</li>
            <li><CheckCircle2 size={18} color="#2E7D32" /> Maximum annual family income cap: ₹ {details.maxIncome}.</li>
            <li><CheckCircle2 size={18} color="#2E7D32" /> Verified 10th & 12th standard marksheets required.</li>
          </ul>
        )}
      </div>

      {/* Applicants List Link */}
      <div className="detail-section-card mt-24 flex-between">
        <div>
          <h3 className="detail-section-title">56 Submitted Applicants</h3>
          <p className="detail-paragraph">Review and manage candidates who applied for this program.</p>
        </div>
        <button onClick={() => navigate("/owner/applications")} className="btn-create-sch">
          <Users size={16} /> View Applicants
        </button>
      </div>
    </div>
  );
};

export default OwnerScholarshipDetail;
