import React, { useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import PolicySidebar from '../../components/PolicySidebar';
import '../TermsOfUse/TermsOfUse.css';

const PrivacyPolicy = () => {
  const [activeSection, setActiveSection] = useState('collect');

  const sections = [
    { id: 'collect', title: 'Information We Collect' },
    { id: 'use', title: 'How We Use Information' },
    { id: 'cookies', title: 'Cookies and Tracking' },
    { id: 'sharing', title: 'Sharing of Information' },
    { id: 'security', title: 'Data Security' },
    { id: 'rights', title: 'Your Rights' },
    { id: 'children', title: "Children's Privacy" },
    { id: 'updates', title: 'Policy Updates' },
    { id: 'contact', title: 'Contact Us' }
  ];

  return (
    <div className="public-page-wrapper">
      <Navbar />
      <main className="policy-page-main animate-fade-in">
        <div className="container">
          <Breadcrumb items={[{ label: 'Privacy Policy', path: '/privacy-policy' }]} />
          <div className="policy-header-block">
            <h1 className="help-hero-title">Privacy Policy</h1>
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
                id="collect"
                className={`policy-section-item ${activeSection === 'collect' ? 'highlighted' : ''}`}
              >
                <h2>1. Information We Collect</h2>
                <p>
                  We collect personal information such as your name, email address, phone number, educational
                  details, and documents that you provide while using our Platform.
                </p>
              </section>

              <section
                id="use"
                className={`policy-section-item ${activeSection === 'use' ? 'highlighted' : ''}`}
              >
                <h2>2. How We Use Information</h2>
                <p>
                  We use your information to provide and improve our services, process applications, communicate with
                  you, and ensure the security of the Platform.
                </p>
              </section>

              <section
                id="cookies"
                className={`policy-section-item ${activeSection === 'cookies' ? 'highlighted' : ''}`}
              >
                <h2>3. Cookies and Tracking</h2>
                <p>
                  We use cookies and similar technologies to enhance user experience and analyze website performance.
                  You can manage cookie preferences in your browser settings.
                </p>
              </section>

              <section
                id="sharing"
                className={`policy-section-item ${activeSection === 'sharing' ? 'highlighted' : ''}`}
              >
                <h2>4. Sharing of Information</h2>
                <p>
                  We do not sell your personal information. We may share it with trusted partners only for the
                  purpose of providing our services or as required by law.
                </p>
              </section>

              <section
                id="security"
                className={`policy-section-item ${activeSection === 'security' ? 'highlighted' : ''}`}
              >
                <h2>5. Data Security</h2>
                <p>
                  We implement appropriate security measures to protect your data from unauthorized access,
                  disclosure, alteration, or destruction.
                </p>
              </section>

              <section
                id="rights"
                className={`policy-section-item ${activeSection === 'rights' ? 'highlighted' : ''}`}
              >
                <h2>6. Your Rights</h2>
                <p>
                  You have the right to access, edit, update, or request deletion of your personal data stored on
                  our servers at any time.
                </p>
              </section>

              <section
                id="children"
                className={`policy-section-item ${activeSection === 'children' ? 'highlighted' : ''}`}
              >
                <h2>7. Children's Privacy</h2>
                <p>
                  Our Platform is intended for students and educators. We protect minor applicants in full accordance
                  with regional data protection standards.
                </p>
              </section>

              <section
                id="updates"
                className={`policy-section-item ${activeSection === 'updates' ? 'highlighted' : ''}`}
              >
                <h2>8. Policy Updates</h2>
                <p>
                  We may periodically update this Privacy Policy to reflect changes in legal or operational practices.
                  Updates will be posted on this page.
                </p>
              </section>

              <section
                id="contact"
                className={`policy-section-item ${activeSection === 'contact' ? 'highlighted' : ''}`}
              >
                <h2>9. Contact Us</h2>
                <p>
                  For privacy-related inquiries, reach out to our compliance officer at{' '}
                  <strong>privacy@edenportal.org</strong>.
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

export default PrivacyPolicy;