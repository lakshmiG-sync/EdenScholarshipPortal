import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, GraduationCap, Clock, Award, RefreshCw, Bookmark, CheckCircle2, Lock, ArrowRight, AlertCircle, Building2, Wallet } from 'lucide-react';
import studentService from '../../services/studentService';
import './FindScholarships.css';

const FindScholarships = () => {
  const navigate = useNavigate();

  const [scholarships, setScholarships] = useState([]);
  const [eligibilityMap, setEligibilityMap] = useState({});
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [qualificationFilter, setQualificationFilter] = useState('ALL');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [incomeFilter, setIncomeFilter] = useState('ALL');
  const [eligibilityFilter, setEligibilityFilter] = useState('ALL');

  // Action feedback states
  const [applyingId, setApplyingId] = useState(null);
  const [actionAlert, setActionAlert] = useState(null); // { type: 'success' | 'error', message: '' }

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch published scholarships, eligibility map, and saved IDs concurrently
      const [pubList, eligList, savedSet] = await Promise.all([
        studentService.getPublishedScholarships(),
        studentService.getEligibleScholarships().catch(() => []),
        studentService.getSavedScholarshipIds().catch(() => new Set())
      ]);

      setScholarships(pubList || []);
      setSavedIds(savedSet);

      // Build map of eligibility by scholarshipId
      const eMap = {};
      (eligList || []).forEach(item => {
        if (item.scholarshipId) {
          eMap[item.scholarshipId] = item;
        }
      });
      setEligibilityMap(eMap);
    } catch (err) {
      console.error('Failed to load scholarships:', err);
      setError(err.message || 'Failed to connect to scholarship server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter options derived from real backend dataset
  const categories = useMemo(() => {
    const set = new Set();
    scholarships.forEach(s => { if (s.scholarshipType) set.add(s.scholarshipType); });
    return Array.from(set);
  }, [scholarships]);

  const qualifications = useMemo(() => {
    const set = new Set();
    scholarships.forEach(s => { if (s.minimumQualification) set.add(s.minimumQualification); });
    return Array.from(set);
  }, [scholarships]);

  const courses = useMemo(() => {
    const set = new Set();
    scholarships.forEach(s => { if (s.eligibleCourse) set.add(s.eligibleCourse); });
    return Array.from(set);
  }, [scholarships]);

  // Handle Save / Unsave bookmark toggle
  const handleToggleSave = async (schId) => {
    const isSaved = savedIds.has(schId);
    const newSet = new Set(savedIds);
    if (isSaved) {
      newSet.delete(schId);
      setSavedIds(newSet);
      try {
        await studentService.unsaveScholarship(schId);
      } catch (err) {
        newSet.add(schId);
        setSavedIds(newSet);
      }
    } else {
      newSet.add(schId);
      setSavedIds(newSet);
      try {
        await studentService.saveScholarship(schId);
      } catch (err) {
        newSet.delete(schId);
        setSavedIds(newSet);
      }
    }
  };

  // Handle Apply Now click using existing application eligibility flow
  const handleApply = async (schId, isEligible, lockReason) => {
    if (!isEligible) {
      setActionAlert({
        type: 'error',
        message: lockReason || 'You are not currently eligible to apply for this scholarship. Complete required identity verification and document uploads.'
      });
      return;
    }

    setApplyingId(schId);
    setActionAlert(null);

    try {
      await studentService.applyForScholarship(schId);
      setActionAlert({
        type: 'success',
        message: 'Scholarship application submitted successfully! Redirecting to Active Applications...'
      });
      setTimeout(() => {
        navigate('/dashboard/applications/active');
      }, 1500);
    } catch (err) {
      setActionAlert({
        type: 'error',
        message: err.message || 'Failed to submit scholarship application.'
      });
    } finally {
      setApplyingId(null);
    }
  };

  // Reset all search and filter controls
  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setQualificationFilter('ALL');
    setCourseFilter('ALL');
    setIncomeFilter('ALL');
    setEligibilityFilter('ALL');
  };

  // Filtered scholarships dataset
  const filteredScholarships = useMemo(() => {
    return scholarships.filter(sch => {
      const elig = eligibilityMap[sch.id] || {};
      const isEligible = elig.isEligible === true;

      // 1. Search Query
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchTitle = (sch.title || '').toLowerCase().includes(q);
        const matchOrg = (sch.organizationName || '').toLowerCase().includes(q);
        const matchType = (sch.scholarshipType || '').toLowerCase().includes(q);
        const matchDesc = (sch.description || '').toLowerCase().includes(q);
        const matchCourse = (sch.eligibleCourse || '').toLowerCase().includes(q);
        const matchQual = (sch.minimumQualification || '').toLowerCase().includes(q);
        if (!matchTitle && !matchOrg && !matchType && !matchDesc && !matchCourse && !matchQual) {
          return false;
        }
      }

      // 2. Category
      if (categoryFilter !== 'ALL' && sch.scholarshipType !== categoryFilter) {
        return false;
      }

      // 3. Minimum Qualification
      if (qualificationFilter !== 'ALL' && sch.minimumQualification !== qualificationFilter) {
        return false;
      }

      // 4. Eligible Course
      if (courseFilter !== 'ALL' && sch.eligibleCourse !== courseFilter) {
        return false;
      }

      // 5. Income Limit Filter
      if (incomeFilter !== 'ALL') {
        const inc = sch.incomeLimit ? Number(sch.incomeLimit) : null;
        if (incomeFilter === '250000' && (inc === null || inc > 250000)) return false;
        if (incomeFilter === '500000' && (inc === null || inc > 500000)) return false;
        if (incomeFilter === '800000' && (inc === null || inc > 800000)) return false;
      }

      // 6. Eligibility Filter
      if (eligibilityFilter === 'ELIGIBLE' && !isEligible) return false;
      if (eligibilityFilter === 'INELIGIBLE' && isEligible) return false;

      return true;
    });
  }, [scholarships, eligibilityMap, searchQuery, categoryFilter, qualificationFilter, courseFilter, incomeFilter, eligibilityFilter]);

  return (
    <div className="find-scholarships-page animate-fade-in">
      {/* Hero Banner */}
      <div className="find-sch-hero">
        <div className="find-sch-hero-left">
          <h1 className="hero-sch-title">Find Scholarships</h1>
          <p className="hero-sch-desc">Discover and apply for verified scholarships tailored to your eligibility and academic background</p>
        </div>
        <div className="find-sch-hero-right">
          <GraduationCap size={72} color="#564468" />
        </div>
      </div>

      {/* Action Alert Notification */}
      {actionAlert && (
        <div className={`scholarship-action-alert ${actionAlert.type}`}>
          {actionAlert.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span>{actionAlert.message}</span>
        </div>
      )}

      {/* Search & Multi-Filter Card */}
      <div className="sch-filter-panel-card">
        <div className="search-input-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search scholarships by title, organisation, course, qualification..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-dropdowns-row">
          {/* Category Filter */}
          <div className="filter-select-group">
            <label>Category / Type</label>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="ALL">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Qualification Filter */}
          <div className="filter-select-group">
            <label>Minimum Qualification</label>
            <select value={qualificationFilter} onChange={(e) => setQualificationFilter(e.target.value)}>
              <option value="ALL">All Qualifications</option>
              {qualifications.map(q => (
                <option key={q} value={q}>{q}</option>
              ))}
            </select>
          </div>

          {/* Course Filter */}
          <div className="filter-select-group">
            <label>Eligible Course</label>
            <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
              <option value="ALL">All Courses</option>
              {courses.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Income Limit Filter */}
          <div className="filter-select-group">
            <label>Max Income Limit</label>
            <select value={incomeFilter} onChange={(e) => setIncomeFilter(e.target.value)}>
              <option value="ALL">Any Income Limit</option>
              <option value="250000">Up to ₹2,50,000</option>
              <option value="500000">Up to ₹5,00,000</option>
              <option value="800000">Up to ₹8,00,000</option>
            </select>
          </div>

          {/* Eligibility Filter */}
          <div className="filter-select-group">
            <label>Eligibility Status</label>
            <select value={eligibilityFilter} onChange={(e) => setEligibilityFilter(e.target.value)}>
              <option value="ALL">All Scholarships</option>
              <option value="ELIGIBLE">Eligible Only</option>
              <option value="INELIGIBLE">Not Eligible</option>
            </select>
          </div>
        </div>

        <div className="filter-actions-row">
          <button onClick={handleResetFilters} className="btn-reset-filters">
            <RefreshCw size={14} /> Reset Filters
          </button>
        </div>
      </div>

      {/* Results Summary Bar */}
      <div className="results-summary-row">
        <span>Showing {filteredScholarships.length} of {scholarships.length} scholarships</span>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="sch-loading-state">
          <div className="spinner"></div>
          <p>Loading available scholarships from server...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="sch-error-card">
          <AlertCircle size={28} color="#D32F2F" />
          <div>
            <h3>Unable to Load Scholarships</h3>
            <p>{error}</p>
          </div>
          <button onClick={fetchData} className="btn-retry-sch">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredScholarships.length === 0 && (
        <div className="sch-empty-card">
          <GraduationCap size={48} color="#7C6C8E" />
          <h3>No scholarships found matching your filters</h3>
          <p>Try adjusting your search criteria or resetting filters to explore all available funding schemes.</p>
          <button onClick={handleResetFilters} className="btn-clear-filters-cta">
            <RefreshCw size={16} /> Clear Filters
          </button>
        </div>
      )}

      {/* Scholarship Cards Grid */}
      {!loading && !error && filteredScholarships.length > 0 && (
        <div className="scholarships-portal-list">
          {filteredScholarships.map((sch) => {
            const elig = eligibilityMap[sch.id] || {};
            const isEligible = elig.isEligible === true;
            const lockReason = elig.lockReason || 'Identity verification or criteria incomplete';
            const isSaved = savedIds.has(sch.id);

            const orgName = sch.organizationName || 'Verified Funding Provider';
            const amountText = sch.awardAmount ? `₹${Number(sch.awardAmount).toLocaleString('en-IN')}` : 'Financial Assistance';
            const deadlineText = sch.endDate || 'Open';
            const categoryText = sch.scholarshipType || 'General';
            const courseText = sch.eligibleCourse || 'All Courses';
            const qualText = sch.minimumQualification || 'N/A';
            const incomeText = sch.incomeLimit ? `₹${Number(sch.incomeLimit).toLocaleString('en-IN')}` : 'No Income Limit';

            return (
              <div key={sch.id} className={`sch-portal-card ${!isEligible ? 'locked-card' : ''}`}>
                <div className="sch-portal-card-header">
                  <div>
                    <h3 className="sch-portal-title">{sch.title}</h3>
                    <span className="sch-portal-provider">Provided by: <strong>{orgName}</strong></span>
                  </div>
                  <button
                    onClick={() => handleToggleSave(sch.id)}
                    className={`btn-card-save ${isSaved ? 'saved' : ''}`}
                    title={isSaved ? 'Remove Bookmark' : 'Save Scholarship'}
                  >
                    <Bookmark size={18} fill={isSaved ? '#564468' : 'none'} color="#564468" />
                    <span>{isSaved ? 'Saved ✓' : 'Save'}</span>
                  </button>
                </div>

                <p className="sch-portal-desc">{sch.description || sch.eligibilityCriteria || 'Educational support for eligible candidates.'}</p>

                <div className="sch-portal-key-meta-grid">
                  <div className="meta-box">
                    <Wallet size={16} className="meta-icon" />
                    <div>
                      <span className="meta-label">Award Amount</span>
                      <strong className="meta-value amount">{amountText}</strong>
                    </div>
                  </div>

                  <div className="meta-box">
                    <Clock size={16} className="meta-icon" />
                    <div>
                      <span className="meta-label">Deadline</span>
                      <strong className="meta-value">{deadlineText}</strong>
                    </div>
                  </div>

                  <div className="meta-box">
                    <Award size={16} className="meta-icon" />
                    <div>
                      <span className="meta-label">Category / Course</span>
                      <strong className="meta-value">{categoryText} • {courseText}</strong>
                    </div>
                  </div>

                  <div className="meta-box">
                    <GraduationCap size={16} className="meta-icon" />
                    <div>
                      <span className="meta-label">Min Qual / Income Limit</span>
                      <strong className="meta-value">{qualText} • Max {incomeText}</strong>
                    </div>
                  </div>
                </div>

                {/* Eligibility Status Banner */}
                <div className={`eligibility-status-bar ${isEligible ? 'eligible' : 'locked'}`}>
                  {isEligible ? (
                    <div className="elig-pill-content">
                      <CheckCircle2 size={18} color="#2E7D32" />
                      <strong>✓ Eligible to apply</strong>
                    </div>
                  ) : (
                    <div className="elig-pill-content locked">
                      <div className="lock-heading">
                        <Lock size={18} color="#D32F2F" />
                        <strong>🔒 Not eligible</strong>
                      </div>
                      <span className="lock-reason-text">Reason: {lockReason}</span>
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="sch-portal-actions">
                  <button
                    onClick={() => navigate(`/dashboard/scholarships/${sch.id}`)}
                    className="btn-portal-view-details"
                  >
                    View Details
                  </button>

                  <button
                    onClick={() => handleApply(sch.id, isEligible, lockReason)}
                    disabled={applyingId === sch.id}
                    className={`btn-portal-apply-now ${!isEligible ? 'ineligible-btn' : ''}`}
                  >
                    {applyingId === sch.id ? 'Submitting...' : isEligible ? 'Apply Now' : 'Apply Now (Ineligible)'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FindScholarships;
