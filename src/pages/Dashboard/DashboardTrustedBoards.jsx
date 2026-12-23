import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CheckCircle2, Building, Award, MapPin, RefreshCw, AlertCircle } from 'lucide-react';
import studentService from '../../services/studentService';
import './DashboardBoards.css';

const DashboardTrustedBoards = () => {
  const navigate = useNavigate();
  const [organisations, setOrganisations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [activeCategory, setActiveCategory] = useState('All Types');
  const [activeState, setActiveState] = useState('All States');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All Types', 'Foundation', 'University', 'Trust', 'Corporate CSR', 'Government Body'];
  const statesList = ['All States', 'Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh'];

  useEffect(() => {
    fetchOrganisations();
  }, []);

  const fetchOrganisations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getOrganisations();
      setOrganisations(data || []);
    } catch (err) {
      console.error('Failed to load organisations:', err);
      setError('Unable to load organisations from backend server.');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrganisations = organisations.filter(org => {
    const orgCat = org.category || org.organizationType || '';
    const matchesCat = activeCategory === 'All Types' || orgCat.toLowerCase() === activeCategory.toLowerCase();
    
    const orgState = org.state || '';
    const matchesState = activeState === 'All States' || orgState.toLowerCase() === activeState.toLowerCase();

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      (org.name && org.name.toLowerCase().includes(q)) ||
      (org.description && org.description.toLowerCase().includes(q)) ||
      (org.location && org.location.toLowerCase().includes(q)) ||
      (org.state && org.state.toLowerCase().includes(q));

    return matchesCat && matchesState && matchesSearch;
  });

  const resetFilters = () => {
    setActiveCategory('All Types');
    setActiveState('All States');
    setSearchQuery('');
  };

  return (
    <div className="dashboard-boards-page animate-fade-in">
      <div className="boards-header-row">
        <div>
          <h1 className="boards-page-title">Discover & Explore</h1>
          <h2 className="boards-page-subtitle">Organisations</h2>
          <p className="boards-page-desc">Connect with verified education trusts, foundations, and corporate partners providing scholarships</p>
        </div>
      </div>

      {/* Search & Filters Controls */}
      <div className="boards-controls-panel">
        <div className="boards-search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search organisations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="boards-filters-row">
          <div className="boards-category-pills">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`board-pill-btn ${activeCategory === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="boards-state-filter">
            <MapPin size={16} />
            <select
              value={activeState}
              onChange={(e) => setActiveState(e.target.value)}
              className="state-select-dropdown"
            >
              {statesList.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading && (
        <div className="boards-loading-state">
          <RefreshCw className="spin-icon" size={24} />
          <p>Loading real backend organisations...</p>
        </div>
      )}

      {error && (
        <div className="boards-error-state">
          <AlertCircle size={24} color="#EF4444" />
          <p>{error}</p>
          <button onClick={fetchOrganisations} className="btn-retry">Retry</button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredOrganisations.length === 0 && (
        <div className="boards-empty-state">
          <Building size={48} color="#9CA3AF" />
          <h3>No organisations found</h3>
          <p>No verified organisations match your current search or filter criteria.</p>
          <button onClick={resetFilters} className="btn-reset-filters">Reset Filters</button>
        </div>
      )}

      {/* Organisations Cards List */}
      {!loading && !error && filteredOrganisations.length > 0 && (
        <div className="boards-cards-list">
          {filteredOrganisations.map((org) => (
            <div key={org.id} className="dash-board-card">
              <img src={org.logo} alt={org.name} className="dash-board-logo" />

              <div className="dash-board-info">
                <div className="dash-board-title-row">
                  <h3 className="dash-board-name">{org.name}</h3>
                  <span className="badge-verified">
                    <CheckCircle2 size={14} /> Verified
                  </span>
                </div>
                <span className="dash-board-location">
                  <MapPin size={14} /> {org.location || `${org.district || 'Mumbai'}, ${org.state || 'Maharashtra'}`}
                </span>
                <p className="dash-board-desc">{org.description}</p>

                <div className="dash-board-badges">
                  <span className="badge-type">
                    <Building size={14} /> {org.category || org.organizationType || 'Foundation'}
                  </span>
                  <span className="badge-sch-count">
                    <Award size={14} /> {org.activeScholarships ?? org.scholarshipsCount ?? (org.offeredScholarships ? org.offeredScholarships.length : 0)} Scholarships Offered
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate(`/dashboard/organisations/${org.id}`)}
                className="btn-view-profile"
              >
                View Organisation
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardTrustedBoards;
