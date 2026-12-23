import React from 'react';
import { User, Mail, Phone, Briefcase, BadgeCheck, Lock, ShieldCheck } from 'lucide-react';
import InputField from '../../../components/InputField';

const ApplicantInfoCard = ({ formData, onChange, errors }) => {
  return (
    <div className="form-card-clean">
      {/* CARD HEADER */}
      <div className="card-header-clean">
        <div className="card-header-icon-box">
          <User size={22} color="#563494" />
        </div>
        <div className="card-header-text">
          <h3 className="card-title-clean">Applicant Information</h3>
          <p className="card-subtitle-clean">Primary authorized representative registering on behalf of the organization.</p>
        </div>
        <span className="card-step-badge">STEP 2 OF 5</span>
      </div>

      {/* SENIOR REPRESENTATIVE AUTHORIZATION CALLOUT PANEL */}
      <div className="senior-admin-role-callout">
        <div className="callout-icon-shield">
          <ShieldCheck size={24} color="#563494" />
        </div>
        <div className="callout-content-text">
          <h4 className="callout-title">Senior Representative Authorization</h4>
          <p className="callout-body">
            Only an authorized senior representative such as a Director, Chairperson, Registrar, Executive Officer, or Managing Trustee may submit an organization registration.
          </p>
          <p className="callout-sub-body">
            This representative must be authorized to submit accreditation documents on behalf of the organization.
          </p>
        </div>
      </div>

      {/* FORM INPUTS GRID */}
      <div className="form-grid-clean">
        <InputField
          label="First Name *"
          name="firstName"
          value={formData.firstName}
          onChange={onChange}
          error={errors.firstName}
          placeholder="Alice"
          icon={User}
        />

        <InputField
          label="Last Name *"
          name="lastName"
          value={formData.lastName}
          onChange={onChange}
          error={errors.lastName}
          placeholder="Vance"
          icon={User}
        />

        <div className="grid-full-width">
          <InputField
            label="Official Email Address *"
            name="email"
            type="email"
            value={formData.email}
            onChange={onChange}
            error={errors.email}
            placeholder="owner@gmail.com"
            helperText="This email will be used for OTP verification and official Eden Community notifications."
            icon={Mail}
          />
        </div>

        <InputField
          label="Mobile Phone Number *"
          name="phone"
          value={formData.phone}
          onChange={onChange}
          error={errors.phone}
          placeholder="9876594931"
          icon={Phone}
        />

        <InputField
          label="Official Designation *"
          name="designation"
          type="select"
          value={formData.designation}
          onChange={onChange}
          error={errors.designation}
          placeholder="Select Designation"
          options={[
            'Chairperson & Director',
            'Director / Registrar',
            'Managing Trustee',
            'Executive Officer',
            'Dean / Principal',
            'Senior Administrator'
          ]}
          icon={Briefcase}
        />

        <div className="grid-full-width">
          <InputField
            label="Employee / Officer ID *"
            name="employeeId"
            value={formData.employeeId}
            onChange={onChange}
            error={errors.employeeId}
            placeholder="APEX-EMP-9493"
            helperText="Senior administrative role required"
            icon={BadgeCheck}
          />
        </div>

        <InputField
          label="Password *"
          name="password"
          type="password"
          value={formData.password}
          onChange={onChange}
          error={errors.password}
          placeholder="••••••••••••••••"
          icon={Lock}
        />

        <InputField
          label="Confirm Password *"
          name="confirmPassword"
          type="password"
          value={formData.confirmPassword}
          onChange={onChange}
          error={errors.confirmPassword}
          placeholder="••••••••••••••••"
          icon={Lock}
        />
      </div>
    </div>
  );
};

export default ApplicantInfoCard;
