import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar-header">
      <div className="container navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-logo">
          <div className="logo-icon-wrapper">
            <ShieldCheck size={26} color="#7C6C8E" />
          </div>
          <div className="logo-text-wrapper">
            <span className="logo-title">EDEN</span>
            <span className="logo-subtitle">SCHOLARSHIPS</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            Home
          </Link>
          <Link to="/scholarships" className={`nav-link ${isActive('/scholarships') ? 'active' : ''}`}>
            Scholarships
          </Link>
          <Link to="/how-it-works" className={`nav-link ${isActive('/how-it-works') ? 'active' : ''}`}>
            How It Works
          </Link>
          <Link to="/trusted-boards" className={`nav-link ${isActive('/trusted-boards') ? 'active' : ''}`}>
            About Us
          </Link>
          <Link to="/help-center" className={`nav-link ${isActive('/help-center') ? 'active' : ''}`}>
            Help Center
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="navbar-actions">
          <Link to="/login" className="btn-login">
            Sign in
          </Link>
          <Link to="/register" className="btn-register">
            Register
          </Link>
        </div>

        {/* Mobile Toggle Button */}
        <button
          className="mobile-toggle-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer animate-fade-in">
          <nav className="mobile-nav">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className={`mobile-nav-link ${isActive('/') ? 'active' : ''}`}>
              Home
            </Link>
            <Link to="/scholarships" onClick={() => setMobileMenuOpen(false)} className={`mobile-nav-link ${isActive('/scholarships') ? 'active' : ''}`}>
              Scholarships
            </Link>
            <Link to="/how-it-works" onClick={() => setMobileMenuOpen(false)} className={`mobile-nav-link ${isActive('/how-it-works') ? 'active' : ''}`}>
              How It Works
            </Link>
            <Link to="/trusted-boards" onClick={() => setMobileMenuOpen(false)} className={`mobile-nav-link ${isActive('/trusted-boards') ? 'active' : ''}`}>
              About Us
            </Link>
            <Link to="/help-center" onClick={() => setMobileMenuOpen(false)} className={`mobile-nav-link ${isActive('/help-center') ? 'active' : ''}`}>
              Help Center
            </Link>
            <div className="mobile-actions">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn-login text-center w-full">
                Sign in
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="btn-register text-center w-full">
                Register
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
