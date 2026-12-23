import React from 'react';
import './PolicySidebar.css';

const PolicySidebar = ({ sections, activeSection, onSelectSection }) => {
  return (
    <aside className="policy-sidebar">
      <ul className="policy-nav-list">
        {sections.map((section, idx) => (
          <li key={section.id}>
            <button
              onClick={() => onSelectSection(section.id)}
              className={`policy-nav-btn ${activeSection === section.id ? 'active' : ''}`}
            >
              <span className="section-num">{idx + 1}.</span>
              <span className="policy-section-title">{section.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default PolicySidebar;
