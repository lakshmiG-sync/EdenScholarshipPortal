import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Laptop, Lock, Mail, KeyRound } from 'lucide-react';
import './AuthLayout.css';

const AuthLayout = ({
  children,
  illustrationType = 'signin'
}) => {
  return (
    <div className="auth-page-wrapper">
      <div className="auth-card-container">
        {/* Left Form Area */}
        <div className="auth-left-col">
          {children}
        </div>

        {/* Right Decorative Illustration Box */}
        <div className="auth-right-col">
          <div className="auth-illustration-box">
            {illustrationType === 'signin' && (
              <div className="illustration-content">
                <div className="illustration-badge">
                  <ShieldCheck size={48} color="#564468" />
                </div>
                <div className="illustration-screen-mockup">
                  <div className="mockup-top-bar">
                    <span className="dot dot-red"></span>
                    <span className="dot dot-yellow"></span>
                    <span className="dot dot-green"></span>
                  </div>
                  <div className="mockup-body">
                    <Laptop size={72} color="#7C6C8E" />
                    <div className="mockup-line"></div>
                    <div className="mockup-line short"></div>
                  </div>
                </div>
                <h3 className="illustration-title">Seamless Access to Verified Scholarships</h3>
                <p className="illustration-desc">Join thousands of students securing their future through AI-authenticated aid programs.</p>
              </div>
            )}

            {illustrationType === 'otp' && (
              <div className="illustration-content">
                <div className="illustration-badge shadow-badge">
                  <Lock size={56} color="#564468" />
                </div>
                <div className="illustration-screen-mockup key-mockup">
                  <div className="mockup-body align-center">
                    <Mail size={64} color="#7C6C8E" />
                    <div className="mockup-code-pill">
                      <span>• • • • • •</span>
                    </div>
                  </div>
                </div>
                <h3 className="illustration-title">Two-Factor Security Verification</h3>
                <p className="illustration-desc">Ensuring only genuine candidates access funding opportunities.</p>
              </div>
            )}

            {illustrationType === 'reset' && (
              <div className="illustration-content">
                <div className="illustration-badge shadow-badge">
                  <KeyRound size={56} color="#564468" />
                </div>
                <div className="illustration-screen-mockup key-mockup">
                  <div className="mockup-body align-center">
                    <ShieldCheck size={64} color="#7C6C8E" />
                  </div>
                </div>
                <h3 className="illustration-title">Password Reset Complete Protection</h3>
                <p className="illustration-desc">Your credentials are encrypted using bank-grade security protocols.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
