import React from 'react';
import InputField from '../../components/InputField';
import EmailOtpVerificationField from '../../components/EmailOtpVerificationField';
import { User, MapPin, Lock } from 'lucide-react';

const Step1PersonalDetails = ({ formData, setFormData, errors }) => {
  return (
    <div className="step-content-wrapper animate-fade-in">
      <h3 className="section-form-title flex-items-center gap-8">
        <User size={20} color="#564468" /> Personal Information
      </h3>

      <div className="form-grid-2">
        <InputField
          label="First Name"
          required
          placeholder="Amina"
          value={formData.firstName}
          onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
          error={errors.firstName}
          id="firstName"
        />

        <InputField
          label="Last Name"
          required
          placeholder="Khan"
          value={formData.lastName}
          onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
          error={errors.lastName}
          id="lastName"
        />
      </div>

      <div className="form-grid-2">
        <InputField
          label="Date of Birth"
          required
          type="date"
          value={formData.dob}
          onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
          error={errors.dob}
          id="dob"
        />

        <InputField
          label="Gender"
          required
          type="select"
          options={['Select Gender', 'Female', 'Male', 'Other']}
          value={formData.gender}
          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
          error={errors.gender}
          id="gender"
        />
      </div>

      <h3 className="section-form-title flex-items-center gap-8 mt-24">
        <MapPin size={20} color="#564468" /> Address & Contact Details
      </h3>

      <InputField
        label="Residential Address"
        required
        placeholder="77 Massachusetts Ave, Suite 400"
        value={formData.address}
        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
        error={errors.address}
        id="address"
      />

      <div className="form-grid-3">
        <InputField
          label="Pin Code"
          required
          placeholder="636001"
          value={formData.pinCode}
          onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })}
          error={errors.pinCode}
          id="pinCode"
        />

        <InputField
          label="City"
          required
          placeholder="Salem"
          value={formData.city}
          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          error={errors.city}
          id="city"
        />

        <InputField
          label="State"
          required
          placeholder="Tamil Nadu"
          value={formData.state}
          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
          error={errors.state}
          id="state"
        />
      </div>

      <div className="form-grid-3">
        <InputField
          label="Country"
          required
          placeholder="India"
          value={formData.country}
          onChange={(e) => setFormData({ ...formData, country: e.target.value })}
          error={errors.country}
          id="country"
        />

        <InputField
          label="Mobile Number"
          required
          placeholder="10 digit mobile"
          value={formData.mobile}
          onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
          error={errors.mobile}
          id="mobile"
        />

        <InputField
          label="Alternate Mobile Number"
          placeholder="10 digit mobile"
          value={formData.altMobile}
          onChange={(e) => setFormData({ ...formData, altMobile: e.target.value })}
          error={errors.altMobile}
          id="altMobile"
        />
      </div>

      <h3 className="section-form-title flex-items-center gap-8 mt-24">
        <Lock size={20} color="#564468" /> Account Credentials
      </h3>

      <EmailOtpVerificationField
        email={formData.email || ''}
        onEmailChange={(val) => setFormData({ ...formData, email: val, emailVerified: false })}
        purpose="STUDENT_REGISTRATION"
        isVerified={formData.emailVerified}
        onVerificationSuccess={(status) => setFormData((prev) => ({ ...prev, emailVerified: status }))}
        error={errors.email}
        id="email"
      />

      <div className="form-grid-2">
        <InputField
          label="Password"
          required
          type="password"
          placeholder="At least 8 chars (e.g. Pass123!)"
          value={formData.password || ''}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          error={errors.password}
          id="password"
        />

        <InputField
          label="Confirm Password"
          required
          type="password"
          placeholder="Re-enter password"
          value={formData.confirmPassword || ''}
          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          error={errors.confirmPassword}
          id="confirmPassword"
        />
      </div>
    </div>
  );
};

export default Step1PersonalDetails;
