import React, { useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import PolicySidebar from '../../components/PolicySidebar';
import './TermsOfUse.css';

const TermsOfUse = () => {
  const [activeSection, setActiveSection] = useState('acceptance');

  const sections = [
    { id: 'acceptance', title: 'Acceptance of Terms' },
    { id: 'responsibilities', title: 'User Responsibilities' },
    { id: 'applications', title: 'Scholarship Applications' },
    { id: 'security', title: 'Accounts and Security' },
    { id: 'prohibited', title: 'Prohibited Activities' },
    { id: 'intellectual', title: 'Intellectual Property' },
    { id: 'termination', title: 'Termination' },
    { id: 'limitation', title: 'Limitation of Liability' },
    { id: 'governing', title: 'Governing Law' },
    { id: 'contact', title: 'Contact Us' }
  ];

  return (
    <div className="public-page-wrapper">
      <Navbar />
      <main className="policy-page-main animate-fade-in">
        <div className="container">
          <Breadcrumb items={[{ label: 'Terms of Use', path: '/terms-of-use' }]} />
          <div className="policy-header-block">
            <h1 className="help-hero-title">Terms of Use</h1>
            <p className="policy-last-updated">Last updated: May 19, 2026</p>
          </div>
          <div className="policy-layout-grid">
            <PolicySidebar
              sections={sections}
              activeSection={activeSection}
              onSelectSection={setActiveSection}
            />
            <div className="policy-content-card">
              <section
                id="acceptance"
                className={`policy-section-item ${activeSection === 'acceptance' ? 'highlighted' : ''}`}
              >
                <h2>1. Acceptance of Terms</h2>
                <p>
                  By accessing or using the EDEN Scholarship Portal ("Platform"), you agree to be bound by these
                  Terms of Use and all applicable laws and regulations. If you do not agree with any part of these
                  terms, you may not access the Platform.
                </p>
              </section>

              <section
                id="responsibilities"
                className={`policy-section-item ${activeSection === 'responsibilities' ? 'highlighted' : ''}`}
              >
                <h2>2. User Responsibilities</h2>
                <p>
                  You agree to provide accurate, current, and complete information during registration and at all
                  other times. You are responsible for maintaining the confidentiality of your account credentials
                  and for all activities under your account.
                </p>
              </section>

              <section
                id="applications"
                className={`policy-section-item ${activeSection === 'applications' ? 'highlighted' : ''}`}
              >
                <h2>3. Scholarship Applications</h2>
                <p>
                  All scholarship applications must be submitted in accordance with the guidelines provided on the
                  Platform. Incomplete or false information may result in immediate disqualification.
                </p>
              </section>

              <section
                id="security"
                className={`policy-section-item ${activeSection === 'security' ? 'highlighted' : ''}`}
              >
                <h2>4. Accounts and Security</h2>
                <p>
                  You are responsible for safeguarding your account credentials and for all activities that occur
                  under your account. Promptly notify support of any unauthorized access.
                </p>
              </section>

              <section
                id="prohibited"
                className={`policy-section-item ${activeSection === 'prohibited' ? 'highlighted' : ''}`}
              >
                <h2>5. Prohibited Activities</h2>
                <p>
                  You agree not to use the Platform for any unlawful purpose or in any way that could damage,
                  disable, overburden, or impair the Platform.
                </p>
              </section>

              <section
                id="intellectual"
                className={`policy-section-item ${activeSection === 'intellectual' ? 'highlighted' : ''}`}
              >
                <h2>6. Intellectual Property</h2>
                <p>
                  All content, trademarks, logos, and features on EDEN belong exclusively to EDEN Scholarship Portal
                  and its licensed partners.
                </p>
              </section>

              <section
                id="termination"
                className={`policy-section-item ${activeSection === 'termination' ? 'highlighted' : ''}`}
              >
                <h2>7. Termination</h2>
                <p>
                  We reserve the right to suspend or terminate accounts that violate these Terms of Use without prior
                  notice.
                </p>
              </section>

              <section
                id="limitation"
                className={`policy-section-item ${activeSection === 'limitation' ? 'highlighted' : ''}`}
              >
                <h2>8. Limitation of Liability</h2>
                <p>
                  EDEN is not liable for indirect, incidental, or consequential damages resulting from platform use or
                  scholarship decisions.
                </p>
              </section>

              <section
                id="governing"
                className={`policy-section-item ${activeSection === 'governing' ? 'highlighted' : ''}`}
              >
                <h2>9. Governing Law</h2>
                <p>
                  These Terms of Use are governed by and construed in accordance with regional regulations and federal
                  education laws.
                </p>
              </section>

              <section
                id="contact"
                className={`policy-section-item ${activeSection === 'contact' ? 'highlighted' : ''}`}
              >
                <h2>10. Contact Us</h2>
                <p>
                  If you have any questions regarding these Terms of Use, please contact us at{' '}
                  <strong>support@edenportal.org</strong>.
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TermsOfUse;