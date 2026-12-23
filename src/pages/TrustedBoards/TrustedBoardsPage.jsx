import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import scholarshipService from '../../services/scholarshipService';
import './TrustedBoardsPage.css';

const TrustedBoardsPage = () => {
  const navigate = useNavigate();
  const [boards, setBoards] = useState([]);

  useEffect(() => {
    scholarshipService.getTrustedBoards().then(data => setBoards(data));
  }, []);

  return (
    <div className="trusted-boards-wrapper">
      <Navbar />

      {/* Header Banner */}
      <section className="trusted-header-banner text-center">
        <div className="container">
          <div className="banner-icon-badge">
            <Landmark size={36} color="#564468" />
          </div>
          <h1 className="page-header-title">Trusted Boards You Can Rely On</h1>
          <p className="page-header-subtitle">
            We collaborate with verified education boards and institutions to bring you authentic scholarship opportunities.
          </p>
        </div>
      </section>

      {/* Partner Network Grid */}
      <section className="container section-padding">
        <div className="section-header text-center">
          <h2 className="section-title">Our Partner Board Network</h2>
          <p className="section-subtitle">
            We work only with government recognised and trusted education boards and institutions
          </p>
        </div>

        <div className="partner-boards-grid">
          {boards.map((board) => {
            // Real API rows have numeric ids (org id); legacy fallback rows have
            // string ids like 'aicte'. Derive the emblem text safely for both.
            const emblemText =
              typeof board.id === 'string' && board.id
                ? board.id.toUpperCase()
                : (board.name || '?')
                    .split(' ')
                    .filter((w) => /^[A-Za-z]/.test(w))
                    .slice(0, 3)
                    .map((w) => w[0].toUpperCase())
                    .join('');
            return (
            <div key={board.id} className="board-card">
              <div className="board-emblem-circle">
                <span className="emblem-text">{emblemText}</span>
              </div>
              <h3 className="board-title">{board.name}</h3>
              <p className="board-desc">{board.description}</p>
              <div className="board-card-footer">
                <span className="board-status">
                  <CheckCircle2 size={16} color="#27C93F" /> Verified Partner
                </span>
                <button onClick={() => navigate('/login')} className="board-learn-more">
                  Learn more →
                </button>
              </div>
            </div>
            );
          })}
        </div>
      </section>

      {/* Full List CTA Banner */}
      <section className="container section-padding">
        <div className="trusted-full-list-cta">
          <div className="cta-left-content">
            <h2 className="cta-title">Want to see the full list of our trusted partners?</h2>
            <p className="cta-desc">
              Sign in to view all partnered boards and institutions we collaborate with.
            </p>
          </div>
          <button onClick={() => navigate('/login')} className="btn-signin-continue">
            Sign in to Continue
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default TrustedBoardsPage;
