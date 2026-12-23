import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Share2, Globe, MessageCircle } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer-section">
      <div className="container footer-container">
        <div className="footer-brand-col">
          <div className="footer-logo">
            <ShieldCheck size={28} color="#564468" />
            <span className="footer-logo-title">EDEN</span>
          </div>
          <p className="footer-tagline">
            Bridging the gap between need and opportunity.
          </p>
          <div className="footer-socials">
            <a href="#facebook" className="social-icon-btn" aria-label="Facebook">
              <Globe size={18} />
            </a>
            <a href="#twitter" className="social-icon-btn" aria-label="Twitter">
              <Share2 size={18} />
            </a>
            <a href="#instagram" className="social-icon-btn" aria-label="Instagram">
              <MessageCircle size={18} />
            </a>
            <a href="#linkedin" className="social-icon-btn" aria-label="LinkedIn">
              <Globe size={18} />
            </a>
          </div>
        </div>

        <div className="footer-links-grid">
          <div className="footer-col">
            <h4 className="footer-col-title">Quick Links</h4>
            <ul className="footer-links-list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/how-it-works">How It Works</Link></li>
              <li><Link to="/trusted-boards">Trusted boards</Link></li>
              <li><Link to="/scholarships">Find Scholarship</Link></li>
              <li><Link to="/faq">FAQ</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Support & Legal</h4>
            <ul className="footer-links-list">
              <li><Link to="/help-center">Help Center</Link></li>
              <li><Link to="/contact-us">Contact Us</Link></li>
              <li><Link to="/terms-of-use">Terms of Use</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/refund-policy">Refund Policy</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-container">
          <p>© {new Date().getFullYear()} EDEN Scholarship Management System. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
