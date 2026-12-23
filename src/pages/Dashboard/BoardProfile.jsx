import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, Building, Award, AlertCircle, MapPin, Globe, Mail, Phone, Lock, Unlock, RefreshCw } from 'lucide-react';
import studentService from '../../services/studentService';
import './DashboardBoards.css';

const BoardProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [organisation, setOrganisation] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [searchSchQuery, setSearchSchQuery] = useState('');
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrganisationData();
  }, [id]);

  const fetchOrganisationData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [orgData, vStatus] = await Promise.all([
        studentService.getOrganisationById(id),
        studentService.getVerificationStatus().catch(() => null)
      ]);

      setOrganisation(orgData);
      setVerificationStatus(vStatus);
      setScholarships(orgData?.offeredScholarships || []);
    } catch (err) {
      console.error(`Failed to load organisation ${id}:`, err);
      setError('Unable to load organisation details from server.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading animate-fade-in" style={{ padding: '60px', textAlign: 'center' }}>
        <RefreshCw className="spin-icon" size={28} />
        <p style={{ marginTop: '12px', color: '#6B7280' }}>Loading organisation profile and scholarships...</p>
      </div>
    );
  }

  if (error || !organisation) {
    return (
      <div className="dashboard-error-container" style={{ padding: '60px', textAlign: 'center' }}>
        <AlertCircle size={32} color="#EF4444" />
        <h3 style={{ marginTop: '12px' }}>Organisation Not Found</h3>
        <p style={{ color: '#6B7280' }}>{error || 'The requested organisation could not be found.'}</p>
        <button onClick={() => navigate('/dashboard/organisations')} className="btn-complete-verif" style={{ marginTop: '16px' }}>
          Back to Organisations
        </button>
      </div>
    );
  }

  const isIdentityReady = verificationStatus?.identityReadiness === true;

  const filteredScholarships = scholarships.filter(sch => {
    if (!searchSchQuery.trim()) return true;
    const q = searchSchQuery.toLowerCase().trim();
    return (
      (sch.title && sch.title.toLowerCase().includes(q)) ||
      (sch.scholarshipType && sch.scholarshipType.toLowerCase().includes(q)) ||
      (sch.eligibleCourse && sch.eligibleCourse.toLowerCase().includes(q)) ||
      (sch.minimumQualification && sch.minimumQualification.toLowerCase().includes(q))
    );
  });

  return (
    <div className="board-profile-page animate-fade-in">
      {/* Breadcrumb Navigation */}
      <div className="breadcrumb-trail">
        <Link to="/dashboard/organisations">Organisations</Link>
        <span>›</span>
        <strong>{organisation.name}</strong>
      </div>

      {/* Organisation Header Hero Card */}
      <div className="board-hero-card">
        <div className="board-hero-left">
          <img src={organisation.logo} alt={organisation.name} className="hero-logo-img" />
          <div className="hero-info">
            <div className="hero-name-row">
              <h1 className="hero-board-title">{organisation.name}</h1>
              <span className="hero-verified-badge"><CheckCircle2 size={16} /> Verified Organisation</span>
            </div>
            <span className="hero-location">
              <MapPin size={14} /> {organisation.location || `${organisation.district || 'Mumbai'}, ${organisation.state || 'Maharashtra'}`}
            </span>
            <p className="hero-desc">{organisation.description}</p>
            
            <div className="hero-tags">
              <span className="hero-tag-pill"><Building size={12} /> {organisation.category || organisation.organizationType || 'Foundation'}</span>
              {organisation.website && (
                <span className="hero-tag-pill"><Globe size={12} /> {organisation.website}</span>
              )}
              {organisation.officialEmail && (
                <span className="hero-tag-pill"><Mail size={12} /> {organisation.officialEmail}</span>
              )}
              {organisation.officialPhone && (
                <span className="hero-tag-pill"><Phone size={12} /> {organisation.officialPhone}</span>
              )}
            </div>
          </div>
        </div>

        <div className="board-hero-right">
          <img
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=800"
            alt={organisation.name}
            className="hero-cover-img"
          />
        </div>
      </div>

      {/* Verification & Identity Readiness Alert Banner */}
      {!isIdentityReady && (
        <div className="profile-verification-alert">
          <AlertCircle size={20} color="#7C6C8E" />
          <div>
            <strong>Identity Verification Required to Apply for Scholarships.</strong>
            <p>You can browse organisations and view scholarships freely. Complete live selfie & document verification to submit applications.</p>
          </div>
          <button onClick={() => navigate('/dashboard/profile')} className="btn-complete-verif">
            Complete Verification
          </button>
        </div>
      )}

      {/* Scholarships Offered Section */}
      <div className="board-scholarships-section">
        <div className="section-header-flex">
          <div>
            <h2 className="section-title">Scholarships offered by this organisation</h2>
            <p className="section-subtitle">Explore active financial aid and merit programs published by {organisation.name}.</p>
          </div>
          <div className="search-sort-row">
            <input
              type="text"
              placeholder="Search offered scholarships..."
              value={searchSchQuery}
              onChange={(e) => setSearchSchQuery(e.target.value)}
              className="mini-search-input"
            />
          </div>
        </div>

        {filteredScholarships.length === 0 ? (
          <div className="boards-empty-state" style={{ padding: '40px', background: '#FFFFFF', borderRadius: '12px', textAlign: 'center' }}>
            <Award size={40} color="#9CA3AF" />
            <h3 style={{ marginTop: '12px' }}>No scholarships match query</h3>
            <p style={{ color: '#6B7280' }}>This organisation currently has no matching published scholarships.</p>
          </div>
        ) : (
          <div className="board-scholarships-list">
            {filteredScholarships.map((sch) => {
              const formattedAward = typeof sch.awardAmount === 'number'
                ? `₹ ${sch.awardAmount.toLocaleString('en-IN')}`
                : sch.awardAmount || 'Financial Grant';

              return (
                <div key={sch.id} className="offered-sch-card">
                  <div className="sch-icon-box">
                    <Award size={28} color="#564468" />
                  </div>

                  <div className="sch-main-info">
                    <div className="sch-title-row">
                      <h3>{sch.title}</h3>
                      <span className="sch-tag-pill">{sch.scholarshipType || 'Merit-Based'}</span>
                    </div>
                    <p className="sch-eligibility-desc">{sch.description || 'Provides financial grant for higher education.'}</p>
                    <div className="sch-meta-tags">
                      <span>{sch.minimumQualification || 'Undergraduate'}</span>
                      <span>{sch.eligibleCourse || 'All Courses'}</span>
                      <span>Category: {sch.eligibleCategory || 'All'}</span>
                    </div>
                  </div>

                  <div className="sch-right-action">
                    <div className="sch-award-info">
                      <span>Award Amount</span>
                      <strong>{formattedAward}</strong>
                    </div>
                    <div className="sch-deadline-info">
                      <span>Seats Available</span>
                      <strong>{sch.availableSeats || 10} Seats</strong>
                    </div>
                    <span className="status-open-pill">{sch.status || 'PUBLISHED'}</span>

                    <button
                      onClick={() => navigate(`/dashboard/scholarships/${sch.id}`)}
                      className="btn-view-sch-details"
                    >
                      {isIdentityReady ? (
                        <>
                          <Unlock size={14} style={{ marginRight: '6px' }} /> View & Apply
                        </>
                      ) : (
                        <>
                          <Lock size={14} style={{ marginRight: '6px' }} /> View Details
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default BoardProfile;
