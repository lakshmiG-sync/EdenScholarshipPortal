import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import {
  Search,
  Users,
  Landmark,
  FileText,
  CheckSquare,
  Upload,
  Award,
  User,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  MessageSquare
} from 'lucide-react';
import './HelpCenter.css';

const HelpCenter = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const faqRef = useRef(null);

  const categories = [
    {
      id: 'getting-started',
      icon: Users,
      title: 'Getting Started',
      desc: 'Learn how to create an account and get started.'
    },
    {
      id: 'scholarships',
      icon: Landmark,
      title: 'Scholarships',
      desc: 'Find and apply for the right scholarships.'
    },
    {
      id: 'applications',
      icon: FileText,
      title: 'Applications',
      desc: 'Track, manage and update your applications.'
    },
    {
      id: 'verification',
      icon: CheckSquare,
      title: 'Verification',
      desc: 'Understand the verification process and requirements.'
    },
    {
      id: 'documents',
      icon: Upload,
      title: 'Documents',
      desc: 'Know which documents are required and how to upload.'
    },
    {
      id: 'payments',
      icon: Award,
      title: 'Payments & Awards',
      desc: 'Learn about scholarship awards and disbursements.'
    },
    {
      id: 'account',
      icon: User,
      title: 'Account & Profile',
      desc: 'Manage your profile and account settings.'
    },
    {
      id: 'security',
      icon: ShieldCheck,
      title: 'Security',
      desc: 'Tips to keep your account secure and safe.'
    }
  ];

  const faqs = [
    {
      question: 'How do I create an account on EDEN Scholarship Portal?',
      answer:
        'Click on the "Register" button in the top navigation bar. Select your user type (Student or Provider), fill in your basic personal and academic details, verify your email via OTP, and submit to activate your profile.'
    },
    {
      question: 'How can I apply for a scholarship?',
      answer:
        'Log in to your Student Dashboard, browse available scholarships under "Find Scholarships", click on your chosen scholarship to review eligibility criteria, and click "Apply Now". Complete the multi-step application form and attach required documents.'
    },
    {
      question: 'Why is my application still under verification?',
      answer:
        'Our automated AI system scans documents instantly, but manual reviews by institutional verification officers usually take 1 to 3 business days depending on application volume.'
    },
    {
      question: 'How can I upload my documents?',
      answer:
        'Navigate to "My Profile" or the specific application page. Upload clear PDF, PNG, or JPG files (under 5MB each) for your verification documents, Income Certificate, Caste Certificate, and academic marksheets.'
    },
    {
      question: 'Can I edit my application after submission?',
      answer:
        'Applications that are under "Pending" status can be edited. Once an application moves to "Under Review" or "Approved", edits can only be made if a reviewer issues a "Request Corrections" notice.'
    },
    {
      question: 'How do I contact support?',
      answer:
        'You can reach out to our dedicated support team 24/7 via the "Contact Us" page or send an email directly to support@edenportal.org.'
    }
  ];

  const handleCategoryClick = () => {
    if (faqRef.current) {
      faqRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="public-page-wrapper">
      <Navbar />
      <main className="help-center-main animate-fade-in">
        {/* HERO SECTION */}
        <section className="help-center-hero">
          <div className="container help-hero-container">
            <div className="help-hero-left">
              <h1 className="help-hero-title">Help Center</h1>
              <p className="help-hero-subtitle">
                Find answers to common questions or get help with your account and applications.
              </p>
              <div className="help-search-box">
                <Search size={20} className="search-icon" />
                <input
                  type="text"
                  placeholder="Search for articles, topics or keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button className="btn-help-search" type="button">
                  <Search size={18} />
                </button>
              </div>
            </div>
            <div className="help-hero-illustration">
              <div className="illustration-bubble bubble-1">?</div>
              <div className="illustration-bubble bubble-2">
                <MessageSquare size={16} />
              </div>
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80"
                alt="Support Illustration"
                className="support-hero-img"
              />
            </div>
          </div>
        </section>

        {/* POPULAR TOPICS SECTION */}
        <section className="container popular-topics-section">
          <h2 className="section-title">Popular Topics</h2>
          <div className="topics-cards-grid">
            {categories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <div key={cat.id} onClick={handleCategoryClick} className="topic-card">
                  <div className="topic-icon-circle">
                    <IconComp size={22} color="#564468" />
                  </div>
                  <div>
                    <h3 className="topic-title">{cat.title}</h3>
                    <p className="topic-desc">{cat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ & NEED HELP SECTION */}
        <section ref={faqRef} className="container faq-support-section">
          <div className="faq-support-grid">
            {/* Left FAQ Accordion */}
            <div className="faq-accordion-col">
              <div className="faq-header-row">
                <h2 className="section-title">Frequently Asked Questions</h2>
                <button onClick={() => navigate('/faq')} className="link-action-text" type="button">
                  View all FAQs →
                </button>
              </div>
              <div className="faq-accordion-stack">
                {faqs.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div key={index} className={`faq-accordion-card ${isOpen ? 'open' : ''}`}>
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                        className="faq-accordion-trigger"
                        type="button"
                      >
                        <span className="faq-question-text">{faq.question}</span>
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                      {isOpen && (
                        <div className="faq-accordion-body animate-fade-in">
                          <p>{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Still Need Help Box */}
            <div className="still-need-help-card">
              <h3 className="still-help-title">Still need help?</h3>
              <p className="still-help-desc">
                If you can't find the answer you're looking for, our support team is ready to help you.
              </p>
              <div className="still-help-actions-stack">
                <button onClick={() => navigate('/contact-us')} className="btn-still-contact" type="button">
                  Contact Us
                </button>
                <button onClick={() => navigate('/contact-us')} className="btn-still-ticket" type="button">
                  Raise Support Ticket
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default HelpCenter;