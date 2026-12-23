import React, { useState, useEffect } from 'react';
import { Search, HelpCircle, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FAQAccordion from '../../components/FAQAccordion';
import scholarshipService from '../../services/scholarshipService';
import './FAQPage.css';

const FAQPage = () => {
  const navigate = useNavigate();
  const [faqs, setFaqs] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'General', 'Applications', 'Scholarships', 'Documents', 'Account'];

  useEffect(() => {
    scholarshipService.getFAQs(activeCategory).then(data => setFaqs(data));
  }, [activeCategory]);

  const filteredFaqs = faqs.filter(f =>
    f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="faq-page-wrapper">
      <Navbar />

      {/* Header Banner */}
      <section className="faq-header-banner text-center">
        <div className="container">
          <div className="faq-badge-icon">
            <HelpCircle size={32} color="#564468" />
          </div>
          <h1 className="page-header-title">Frequently Asked Questions</h1>
          <p className="page-header-subtitle">
            Find answers to the most commonly asked questions
          </p>
        </div>
      </section>

      {/* Category Pills & Search */}
      <section className="container section-padding">
        <div className="faq-search-wrapper">
          <Search className="faq-search-icon" size={20} />
          <input
            type="text"
            className="faq-search-input"
            placeholder="Type your question or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="faq-categories-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`category-pill-btn ${activeCategory === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ Accordion List */}
        <div className="faq-accordions-list">
          {filteredFaqs.map((faqItem, idx) => (
            <FAQAccordion
              key={faqItem.id}
              question={faqItem.question}
              answer={faqItem.answer}
              defaultOpen={idx === 0}
            />
          ))}
        </div>
      </section>

      {/* Contact Support CTA Box */}
      <section className="container section-padding">
        <div className="faq-support-box">
          <div className="support-cta-left">
            <h2 className="support-cta-title">Can't find your answer?</h2>
            <p className="support-cta-subtitle">Our support team is here to help you</p>
          </div>
          <button onClick={() => navigate('/contact-us')} className="btn-contact-support">
            <MessageSquare size={18} /> Contact Support
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FAQPage;
