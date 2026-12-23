import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, GraduationCap, Award, MapPin, Calendar, Lock, ArrowRight } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import scholarshipService from '../../services/scholarshipService';
import './DiscoveryPage.css';

const DiscoveryPage = () => {
  const navigate = useNavigate();
  const [scholarships, setScholarships] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    scholarshipService.getScholarships().then(data => setScholarships(data));
  }, []);

  const filteredScholarships = scholarships.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="discovery-page-wrapper">
      <Navbar />

      {/* Header Banner */}
      <section className="discovery-header-banner">
        <div className="container text-center">
          <h1 className="page-header-title">Find the Right Scholarship for You</h1>
          <p className="page-header-subtitle">
            Discover thousands of scholarships that match your profile, goals, and eligibility criteria.
          </p>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container section-padding">
        <div className="section-header text-center">
          <h2 className="section-title">Search Scholarships by</h2>
          <p className="section-subtitle">Find scholarships that fit your background and aspirations.</p>
        </div>

        <div className="category-cards-grid">
          {/* Card 1 */}
          <div className="category-card">
            <div className="category-card-icon">
              <BookOpen size={28} color="#564468" />
            </div>
            <h3 className="category-card-title">Field of Study</h3>
            <p className="category-card-desc">Engineering, Medical, Arts, Science, Commerce and more.</p>
          </div>

          {/* Card 2 */}
          <div className="category-card">
            <div className="category-card-icon">
              <GraduationCap size={28} color="#564468" />
            </div>
            <h3 className="category-card-title">Education Level</h3>
            <p className="category-card-desc">School, Undergraduate, Postgraduate, PhD and more.</p>
          </div>

          {/* Card 3 */}
          <div className="category-card">
            <div className="category-card-icon">
              <Award size={28} color="#564468" />
            </div>
            <h3 className="category-card-title">Eligibility Criteria</h3>
            <p className="category-card-desc">Find scholarships based on income, percentages, category and more.</p>
          </div>

          {/* Card 4 */}
          <div className="category-card">
            <div className="category-card-icon">
              <MapPin size={28} color="#564468" />
            </div>
            <h3 className="category-card-title">Location</h3>
            <p className="category-card-desc">Search for scholarships available in your state, region or across India.</p>
          </div>

          {/* Card 5 */}
          <div className="category-card">
            <div className="category-card-icon">
              <Calendar size={28} color="#564468" />
            </div>
            <h3 className="category-card-title">Deadline</h3>
            <p className="category-card-desc">Never miss an opportunity. Filter by upcoming deadlines.</p>
          </div>
        </div>
      </section>

      {/* Search & Listings Section */}
      <section className="container section-padding">
        <div className="search-bar-wrapper">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            className="search-input"
            placeholder="Search scholarships by title, discipline, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="scholarships-list">
          {filteredScholarships.map((item) => (
            <div key={item.id} className="scholarship-item-card">
              <div className="scholarship-card-header">
                <div>
                  <span className="scholarship-tag">{item.category}</span>
                  <h3 className="scholarship-item-title">{item.title}</h3>
                  <span className="scholarship-org">{item.organization}</span>
                </div>
                <div className="scholarship-amount">{item.amount}</div>
              </div>

              <div className="scholarship-details-row">
                <span><strong>Education Level:</strong> {item.educationLevel}</span>
                <span><strong>Deadline:</strong> {item.deadline}</span>
                <span><strong>Location:</strong> {item.location}</span>
              </div>

              <p className="scholarship-eligibility">
                <strong>Eligibility:</strong> {item.eligibility}
              </p>

              <div className="scholarship-card-actions">
                <button onClick={() => navigate('/login')} className="btn-apply-card">
                  Apply Now <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sign in CTA Box */}
      <section className="container section-padding">
        <div className="unlock-matches-cta">
          <div className="unlock-icon-circle">
            <Lock size={32} color="#564468" />
          </div>
          <h2 className="unlock-cta-title">Unlock personalized scholarship matches</h2>
          <p className="unlock-cta-subtitle">
            Sign in to access personalized recommendations and apply with ease
          </p>
          <button onClick={() => navigate('/login')} className="btn-unlock-cta">
            Sign in to Explore
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default DiscoveryPage;
