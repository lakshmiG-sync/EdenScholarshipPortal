import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Bot, CheckCircle2, Award, Users, Landmark, FileText, Search, ExternalLink } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page-wrapper">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-text-content">
            <h1 className="hero-title">
              Bridging the Gap Between Need and Opportunity
            </h1>
            <p className="hero-subtitle">
              Stop searching blindly. Let intelligent automation find and secure your ideal scholarship.
            </p>
            <div className="hero-actions">
              <button onClick={() => navigate('/scholarships')} className="btn-primary-hero">
                Apply Now <ArrowRight size={18} />
              </button>
            </div>
          </div>

          <div className="hero-visual-content">
            <div className="hero-card-frame">
              <div className="hero-illustration-placeholder">
                <div className="illustration-avatar-circle">
                  <GraduationCapIllustration />
                </div>
              </div>
              <div className="stat-badge-float">
                <ShieldCheck size={20} color="#564468" />
                <div className="stat-badge-text">
                  <span className="stat-val">98%</span>
                  <span className="stat-lbl">Verification Accuracy</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. AI-DRIVEN SECURITY & STREAMLINING BANNER */}
      <section className="container section-padding">
        <div className="ai-screening-banner">
          <div className="ai-screening-left">
            <h2 className="ai-banner-title">
              Securing Futures. Streamlining Support.
            </h2>
            <p className="ai-banner-desc">
              An AI-driven, fraud-proof screening partners with real-time tracking, EDEN ensures authenticity in discovering students and connecting them to life-changing scholarships.
            </p>
          </div>

          <div className="ai-screening-right">
            <div className="ai-metric-pill">
              <span className="metric-perc">98%</span>
              <div className="metric-info">
                <strong>Verification Accuracy</strong>
                <span>Ensuring only genuine profiles</span>
              </div>
            </div>

            <div className="ai-metric-pill">
              <span className="metric-perc">98%</span>
              <div className="metric-info">
                <strong>Instant</strong>
                <span>Document Processing</span>
              </div>
            </div>

            <div className="ai-metric-pill">
              <span className="metric-perc">98%</span>
              <div className="metric-info">
                <strong>Real-time</strong>
                <span>Application Tracking</span>
              </div>
            </div>

            <div className="ai-bot-avatar">
              <Bot size={40} color="#7C6C8E" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. ALL-IN-ONE SCHOLARSHIP PLATFORM FEATURE CARDS */}
      <section className="container section-padding">
        <div className="section-header text-center">
          <span className="section-kicker">Everything You Need</span>
          <h2 className="section-title">All-in-One Scholarship Platform</h2>
          <p className="section-subtitle">
            From discovery to application, we make the entire journey simple, secure and successful.
          </p>
        </div>

        <div className="platform-cards-grid">
          {/* Card 1 */}
          <div className="feature-nav-card">
            <div className="feature-card-icon">
              <FileText size={32} color="#564468" />
            </div>
            <h3 className="feature-card-title">How It Works</h3>
            <p className="feature-card-desc">
              Fast, fair, and fraud-proof. We instantly verify documents, catch duplicate profiles, and stop forgery so genuine aid reaches you without delays.
            </p>
            <Link to="/how-it-works" className="feature-card-link">
              Explore more +
            </Link>
          </div>

          {/* Card 2 */}
          <div className="feature-nav-card">
            <div className="feature-card-icon">
              <Landmark size={32} color="#564468" />
            </div>
            <h3 className="feature-card-title">Trusted Boards</h3>
            <p className="feature-card-desc">
              Connecting you with strictly verified national, state, and private funding organizations for secure, transparent tracking.
            </p>
            <Link to="/trusted-boards" className="feature-card-link">
              Explore more +
            </Link>
          </div>

          {/* Card 3 */}
          <div className="feature-nav-card">
            <div className="feature-card-icon">
              <Search size={32} color="#564468" />
            </div>
            <h3 className="feature-card-title">Find Scholarships</h3>
            <p className="feature-card-desc">
              Find the right fund in seconds. Filter multiple multi-tier scholarship opportunities seamlessly based on your exact background criteria.
            </p>
            <Link to="/scholarships" className="feature-card-link">
              Explore more +
            </Link>
          </div>
        </div>
      </section>

      {/* 4. EMPOWERING STUDENTS STATISTICS */}
      <section className="container section-padding">
        <div className="impact-stats-card">
          <div className="impact-left-col">
            <h2 className="impact-title">Empowering Students Across India</h2>
            <p className="impact-desc">
              Helping students discover, apply and secure scholarships with confidence.
            </p>
            <button onClick={() => navigate('/scholarships')} className="btn-secondary-impact">
              Explore Scholarships →
            </button>
          </div>

          <div className="impact-right-grid">
            <div className="stat-number-box">
              <Users className="stat-icon" size={24} />
              <div className="stat-val-text">10,000+</div>
              <div className="stat-lbl-text">Students Registered</div>
            </div>

            <div className="stat-number-box">
              <Award className="stat-icon" size={24} />
              <div className="stat-val-text">₹5 Cr+</div>
              <div className="stat-lbl-text">Funding Facilitated</div>
            </div>

            <div className="stat-number-box">
              <Landmark className="stat-icon" size={24} />
              <div className="stat-val-text">50+</div>
              <div className="stat-lbl-text">Trusted boards</div>
            </div>

            <div className="stat-number-box">
              <CheckCircle2 className="stat-icon" size={24} />
              <div className="stat-val-text">95%</div>
              <div className="stat-lbl-text">Match Accuracy</div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

// SVG Graphic Helper for Hero
const GraduationCapIllustration = () => (
  <svg width="220" height="220" viewBox="0 0 24 24" fill="none" stroke="#564468" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
    <path d="M6 12v5c3 3 9 3 12 0v-5" />
  </svg>
);

export default LandingPage;
