import React, { useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import PolicySidebar from '../../components/PolicySidebar';
import '../TermsOfUse/TermsOfUse.css';

const RefundPolicy = () => {
  const [activeSection, setActiveSection] = useState('general');

  const sections = [
    { id: 'general', title: 'General Policy' },
    { id: 'eligibility', title: 'Eligibility for Refund' },
    { id: 'process', title: 'Refund Process' },
    { id: 'timeline', title: 'Refund Timeline' },
    { id: 'nonrefundable', title: 'Non-refundable Items' },
    { id: 'changes', title: 'Changes to Policy' },
    { id: 'contact', title: 'Contact Support' }
  ];

  return (
    <div className="public-page-wrapper">
      <Navbar />
      <main className="policy-page-main animate-fade-in">
        <div className="container">
          <Breadcrumb items={[{ label: 'Refund Policy', path: '/refund-policy' }]} />
          <div className="policy-header-block">
            <h1 className="help-hero-title">Refund Policy</h1>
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
                id="general"
                className={`policy-section-item ${activeSection === 'general' ? 'highlighted' : ''}`}
              >
                <h2>1. General Policy</h2>
                <p>
                  EDEN Scholarship Portal is a non-profit platform that connects students with scholarship
                  opportunities. We do not charge any fees for scholarship applications. Application submission is
                  100% free for all students.
                </p>
              </section>

              <section
                id="eligibility"
                className={`policy-section-item ${activeSection === 'eligibility' ? 'highlighted' : ''}`}
              >
                <h2>2. Eligibility for Refund</h2>
                <p>
                  If any payment is made for premium services (if introduced in the future), users may be eligible
                  for a refund under specific conditions.
                </p>
              </section>

              <section
                id="process"
                className={`policy-section-item ${activeSection === 'process' ? 'highlighted' : ''}`}
              >
                <h2>3. Refund Process</h2>
                <p>
                  To request a refund, please contact our support team with your transaction details. We will review
                  your request and respond within 7 business days.
                </p>
              </section>

              <section
                id="timeline"
                className={`policy-section-item ${activeSection === 'timeline' ? 'highlighted' : ''}`}
              >
                <h2>4. Refund Timeline</h2>
                <p>
                  Approved refunds will be processed within 7-10 business days to the original payment method.
                </p>
              </section>

              <section
                id="nonrefundable"
                className={`policy-section-item ${activeSection === 'nonrefundable' ? 'highlighted' : ''}`}
              >
                <h2>5. Non-refundable Items</h2>
                <p>
                  Certain services, processing fees, or third-party charges are non-refundable.
                </p>
              </section>

              <section
                id="changes"
                className={`policy-section-item ${activeSection === 'changes' ? 'highlighted' : ''}`}
              >
                <h2>6. Changes to Policy</h2>
                <p>
                  We reserve the right to amend this policy at any time. Any changes will be published immediately on
                  this page.
                </p>
              </section>

              <section
                id="contact"
                className={`policy-section-item ${activeSection === 'contact' ? 'highlighted' : ''}`}
              >
                <h2>7. Contact Support</h2>
                <p>
                  For payment queries or refund assistance, contact support at{' '}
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

export default RefundPolicy;