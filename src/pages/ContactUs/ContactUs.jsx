import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import InputField from '../../components/InputField';
import { Mail, Phone, Clock, MapPin, CheckCircle2, Globe, Share2, MessageCircle } from 'lucide-react';
import './ContactUs.css';

const ContactUs = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    subject: 'Select a subject',
    message: '',
    attachment: null
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) errs.fullName = 'Full Name is required.';
    if (!formData.email.trim() || !formData.email.includes('@')) errs.email = 'Valid Email Address is required.';
    if (formData.subject === 'Select a subject') errs.subject = 'Please select a subject.';
    if (!formData.message.trim()) errs.message = 'Message is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      setSubmitted(true);
    }
  };

  return (
    <div className="public-page-wrapper">
      <Navbar />
      <main className="contact-us-main animate-fade-in py-16">
        <div className="container">
          <Breadcrumb items={[{ label: 'Contact Us', path: '/contact-us' }]} />
          <div className="contact-header-block my-6">
            <h1 className="help-hero-title">Contact Us</h1>
            <p className="help-hero-subtitle">
              We're here to help! Reach out to us for any questions or support.
            </p>
          </div>

          {submitted ? (
            <div className="contact-success-card text-center animate-fade-in">
              <div className="status-icon-badge">
                <CheckCircle2 size={48} color="#2E7D32" />
              </div>
              <h2 className="status-title mt-16">Your message has been sent successfully.</h2>
              <p className="status-desc">
                Our support team will review your query and reply to <strong>{formData.email}</strong> within 24 hours.
              </p>
              <div className="success-buttons-row mt-24">
                <button
                  onClick={() => navigate('/')}
                  className="btn-still-contact"
                  style={{ width: 'auto', padding: '12px 32px' }}
                >
                  Return Home
                </button>
                <button
                  onClick={() => navigate('/help-center')}
                  className="btn-still-ticket"
                  style={{ width: 'auto', padding: '12px 32px' }}
                >
                  Back to Help Center
                </button>
              </div>
            </div>
          ) : (
            <div className="contact-main-grid">
              {/* Left Contact Form */}
              <div className="contact-form-card">
                <h2 className="card-sub-title mb-20">Send us a Message</h2>
                <form onSubmit={handleSubmit} className="support-form">
                  <div className="input-field-wrapper">
                    <InputField
                      label="Full Name *"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    />
                    {errors.fullName && <span className="field-error-text">{errors.fullName}</span>}
                  </div>

                  <div className="input-field-wrapper">
                    <InputField
                      label="Email Address *"
                      type="email"
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                    {errors.email && <span className="field-error-text">{errors.email}</span>}
                  </div>

                  <div className="input-field-wrapper">
                    <InputField
                      label="Subject *"
                      type="select"
                      options={[
                        'Select a subject',
                        'Account & Registration',
                        'Scholarship Application',
                        'Verification Status',
                        'Document Upload',
                        'Payment Issue',
                        'General Inquiry'
                      ]}
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    />
                    {errors.subject && <span className="field-error-text">{errors.subject}</span>}
                  </div>

                  <div className="input-group-field input-field-wrapper">
                    <label className="input-label">Message *</label>
                    <textarea
                      className="custom-textarea"
                      rows={5}
                      placeholder="Type your message here..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    ></textarea>
                    {errors.message && <span className="field-error-text">{errors.message}</span>}
                  </div>

                  <div className="input-group-field mt-12">
                    <label className="input-label">Attachment (Optional)</label>
                    <input
                      type="file"
                      className="file-chooser-input"
                      onChange={(e) => setFormData({ ...formData, attachment: e.target.files[0] })}
                    />
                  </div>

                  <button type="submit" className="btn-send-message mt-20">
                    Send Message
                  </button>
                </form>
              </div>

              {/* Right Contact Information */}
              <div className="contact-info-card">
                <h3 className="card-sub-title mb-20">Contact Information</h3>
                <div className="contact-info-stack">
                  <div className="contact-info-item">
                    <div className="info-icon-circle">
                      <Mail size={18} color="#564468" />
                    </div>
                    <div>
                      <strong>Email</strong>
                      <p>support@edenportal.org</p>
                    </div>
                  </div>

                  <div className="contact-info-item">
                    <div className="info-icon-circle">
                      <Phone size={18} color="#564468" />
                    </div>
                    <div>
                      <strong>Phone</strong>
                      <p>+1 (617) 555-0199</p>
                    </div>
                  </div>

                  <div className="contact-info-item">
                    <div className="info-icon-circle">
                      <Clock size={18} color="#564468" />
                    </div>
                    <div>
                      <strong>Office Hours</strong>
                      <p>Monday - Friday 9:00 AM - 4:00 PM (EST)</p>
                    </div>
                  </div>

                  <div className="contact-info-item">
                    <div className="info-icon-circle">
                      <MapPin size={18} color="#564468" />
                    </div>
                    <div>
                      <strong>Address</strong>
                      <p>123 Education Way, Suite 400, Cambridge, MA 02138, USA</p>
                    </div>
                  </div>
                </div>

                <div className="follow-us-block mt-32">
                  <h4 className="card-sub-title mb-12">Follow Us</h4>
                  <div className="social-icons-row">
                    <button type="button" className="social-circle-btn">
                      <Globe size={16} />
                    </button>
                    <button type="button" className="social-circle-btn">
                      <Share2 size={16} />
                    </button>
                    <button type="button" className="social-circle-btn">
                      <MessageCircle size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ContactUs;