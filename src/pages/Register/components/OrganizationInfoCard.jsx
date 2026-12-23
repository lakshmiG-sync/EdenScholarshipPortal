import React from 'react';
import { Building2, Hash, Globe, MapPin, Users, FileText } from 'lucide-react';
import InputField from '../../../components/InputField';

const OrganizationInfoCard = ({ formData, onChange, errors }) => {
  return (
    <div className="form-card-clean">
      {/* CARD HEADER */}
      <div className="card-header-clean">
        <div className="card-header-icon-box">
          <Building2 size={22} color="#563494" />
        </div>
        <div className="card-header-text">
          <h3 className="card-title-clean">Organization Information</h3>
          <p className="card-subtitle-clean">Official legal details of the institution or foundation.</p>
        </div>
        <span className="card-step-badge">STEP 1 OF 5</span>
      </div>

      <div className="form-grid-clean">
        <InputField
          label="Organization Name *"
          name="organizationName"
          value={formData.organizationName}
          onChange={onChange}
          error={errors.organizationName}
          placeholder="Apex Tech Education Board"
          icon={Building2}
        />

        <InputField
          type="select"
          label="Organization Type *"
          name="organizationType"
          value={formData.organizationType}
          onChange={onChange}
          helperText="Adjusts required verification documents automatically."
          options={[
            { value: 'Educational Institution', label: 'Educational Institution (University / College / School)' },
            { value: 'NGO / Trust', label: 'NGO / Charitable Trust' },
            { value: 'Society', label: 'Registered Society / Non-Profit' },
            { value: 'Section 8 Company', label: 'Section 8 Company' },
            { value: 'Corporate / CSR', label: 'Corporate / CSR Foundation' },
            { value: 'Government Organization', label: 'Government Ministry / Department / Board' },
            { value: 'Other Registered', label: 'Other Registered Entity' }
          ]}
          icon={FileText}
        />

        <InputField
          label="Registration Number *"
          name="registrationNumber"
          value={formData.registrationNumber}
          onChange={onChange}
          error={errors.registrationNumber}
          placeholder="APEX-REG-9493"
          icon={Hash}
        />

        <InputField
          label="Tax Identifier"
          name="taxIdentifier"
          value={formData.taxIdentifier}
          onChange={onChange}
          placeholder="PAN-APEX-9493"
          icon={Hash}
        />

        <InputField
          label="Official Website URL"
          name="website"
          value={formData.website}
          onChange={onChange}
          placeholder="https://apexeducation.org"
          icon={Globe}
        />

        <div className="grid-full-width">
          <InputField
            label="Official Office Address *"
            name="officeAddress"
            value={formData.officeAddress}
            onChange={onChange}
            error={errors.officeAddress}
            placeholder="100 Tech Park, Silicon Valley, CA"
            icon={MapPin}
          />
        </div>
      </div>
    </div>
  );
};

export default OrganizationInfoCard;
