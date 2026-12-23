import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import './FAQAccordion.css';

const FAQAccordion = ({ question, answer, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`faq-accordion-card ${isOpen ? 'open' : ''}`}>
      <button className="faq-question-btn" onClick={() => setIsOpen(!isOpen)}>
        <span className="faq-question-text">{question}</span>
        <ChevronDown size={20} className="faq-chevron" />
      </button>

      {isOpen && (
        <div className="faq-answer-wrapper animate-fade-in">
          <p className="faq-answer-text">{answer}</p>
        </div>
      )}
    </div>
  );
};

export default FAQAccordion;
