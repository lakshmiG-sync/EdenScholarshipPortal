import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, Send, Activity, Award, ShieldCheck, Lock, Cpu, Headphones } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import './HowItWorksPage.css';

const HowItWorksPage = () => {
  const navigate = useNavigate();

  const steps = [
    {
      stepNum: 1,
      title: 'Create Your Profile',
      desc: 'Sign up and fill in your basic details, educational background, and interests to get started.',
      icon: UserPlus
    },
    {
      stepNum: 2,
      title: 'Discover Scholarships',
      desc: 'Explore thousands of scholarships that match your profile, goals, and eligibility.',
      icon: Search
    },
    {
      stepNum: 3,
      title: 'Apply with Confidence',
      desc: 'Submit your application along with required documents quickly and securely.',
      icon: Send
    },
    {
      stepNum: 4,
      title: 'Track Your Application',
      desc: 'Monitor your application status in real-time and stay updated at every step.',
      icon: Activity
    },
    {
      stepNum: 5,
      title: 'Get Awarded',
      desc: 'Receive the scholarship and take a step closer to achieving your dreams.',
      icon: Award
    }
  ];

  return (
    <div className="how-it-works-wrapper">
      <Navbar />

      {/* Header Banner */}
      <section className="how-header-banner text-center">
        <div className="container">
          <h1 className="page-header-title">How It Works</h1>
          <p className="page-header-subtitle">
            A simple step-by-step process to help you find and win the right scholarship.
          </p>
        </div>
      </section>

      {/* 5 Steps Timeline */}
      <section className="container section-padding">
        <div className="section-header text-center">
          <h2 className="section-title">Your Scholarship Journey in 5 Simple Steps</h2>
        </div>

        <div className="steps-timeline">
          {steps.map((s, idx) => {
            const StepIcon = s.icon;
            return (
              <div key={s.stepNum} className="timeline-step-card">
                <div className="step-number-circle">{s.stepNum}</div>
                <div className="step-connector"></div>
                <div className="step-content-box">
                  <div className="step-icon-wrapper">
                    <StepIcon size={24} color="#564468" />
                  </div>
                  <div className="step-text-wrapper">
                    <h3 className="step-title">{s.title}</h3>
                    <p className="step-desc">{s.desc}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Choose Us Matrix */}
      <section className="container section-padding">
        <div className="why-us-card text-center">
          <h2 className="why-us-title">Why EDEN?</h2>
          <p className="why-us-subtitle">
            We make scholarship hunting easier, smarter, and more transparent.
          </p>

          <div className="why-us-grid">
            <div className="why-item">
              <div className="why-icon-box">
                <ShieldCheck size={28} color="#564468" />
              </div>
              <h4 className="why-item-title">Verified Opportunities</h4>
              <p className="why-item-desc">Only genuine and verified scholarships.</p>
            </div>

            <div className="why-item">
              <div className="why-icon-box">
                <Lock size={28} color="#564468" />
              </div>
              <h4 className="why-item-title">Secure & Private</h4>
              <p className="why-item-desc">Your data is encrypted and always protected.</p>
            </div>

            <div className="why-item">
              <div className="why-icon-box">
                <Cpu size={28} color="#564468" />
              </div>
              <h4 className="why-item-title">Smart Matching</h4>
              <p className="why-item-desc">AI-powered matching to save your time.</p>
            </div>

            <div className="why-item">
              <div className="why-icon-box">
                <Headphones size={28} color="#564468" />
              </div>
              <h4 className="why-item-title">End-to-End Support</h4>
              <p className="why-item-desc">We're here to support you at every step.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="container section-padding">
        <div className="start-journey-cta text-center">
          <h2 className="cta-journey-title">Ready to start your journey?</h2>
          <p className="cta-journey-desc">
            Create your profile and unlock thousands of scholarship opportunities.
          </p>
          <button onClick={() => navigate('/register')} className="btn-start-journey">
            Sign in / Sign Up
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HowItWorksPage;
