import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3, Download, Calendar, Filter, Award, Users,
  CheckCircle2, CreditCard, FileText, X, ChevronDown
} from 'lucide-react';
import organizationService from '../../services/organizationService';

const inr = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const OwnerReports = () => {
  // State
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [applications, setApplications] = useState([]);

  // Filters
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [selectedScholarship, setSelectedScholarship] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedStage, setSelectedStage] = useState('All');
  const [showExportMenu, setShowExportMenu] = useState(false);

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [reportRes, schRes, appRes] = await Promise.allSettled([
          organizationService.getOwnerReports(),
          organizationService.getOwnerScholarships(),
          organizationService.getOwnerApplications()
        ]);

        if (reportRes.status === 'fulfilled' && reportRes.value) setReport(reportRes.value);
        if (schRes.status === 'fulfilled') setScholarships(Array.isArray(schRes.value) ? schRes.value : []);
        if (appRes.status === 'fulfilled') setApplications(Array.isArray(appRes.value) ? appRes.value : []);
      } catch (err) {
        console.error('Error loading reports data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Filtered datasets — all values derive from live data, no fabricated fallbacks
  const filteredScholarships = useMemo(() => {
    return scholarships.filter(s => {
      if (selectedScholarship !== 'All' && s.id?.toString() !== selectedScholarship) {
        return false;
      }
      if (selectedStatus !== 'All' && String(s.status || '').toUpperCase() !== selectedStatus.toUpperCase()) {
        return false;
      }
      return true;
    });
  }, [scholarships, selectedScholarship, selectedStatus]);

  const filteredApplications = useMemo(() => {
    return applications.filter(a => {
      if (selectedScholarship !== 'All' && String(a.scholarshipId ?? '').toString() !== selectedScholarship) {
        return false;
      }
      if (selectedStage !== 'All') {
        const statusUpper = String(a.status || '').toUpperCase();
        if (selectedStage === 'Received' && statusUpper !== 'SUBMITTED' && statusUpper !== 'RECEIVED') return false;
        if (selectedStage === 'Under Review' && statusUpper !== 'UNDER_REVIEW' && statusUpper !== 'PENDING') return false;
        if (selectedStage === 'Approved' && statusUpper !== 'APPROVED') return false;
        if (selectedStage === 'Awarded' && statusUpper !== 'DISBURSED' && statusUpper !== 'AWARDED') return false;
        if (selectedStage === 'Rejected' && statusUpper !== 'REJECTED') return false;
      }
      return true;
    });
  }, [applications, selectedScholarship, selectedStage]);

  // Aggregate metrics — from the server-computed report
  const totalScholarshipsCount = report?.totalScholarships ?? filteredScholarships.length;
  const activeScholarshipsCount = report?.activeScholarships ?? filteredScholarships.filter(s => s.status === 'PUBLISHED' || s.status === 'ACTIVE').length;
  const totalApplicationsCount = report?.totalApplications ?? filteredApplications.length;
  const approvedApplicationsCount = report?.approvedApplications ?? 0;
  const rejectedApplicationsCount = report?.rejectedApplications ?? 0;
  const approvalRate = report?.approvalRate ?? 0;
  const totalDisbursed = report?.totalDisbursedAmount ?? 0;

  // Pipeline counts from real application records
  const statusOf = (a) => String(a.status || '').toUpperCase();
  const pipelineCounts = {
    received: filteredApplications.filter(a => statusOf(a) === 'SUBMITTED' || statusOf(a) === 'RECEIVED').length,
    review: filteredApplications.filter(a => statusOf(a) === 'UNDER_REVIEW' || statusOf(a) === 'PENDING').length,
    approved: filteredApplications.filter(a => statusOf(a) === 'APPROVED').length,
    awarded: filteredApplications.filter(a => statusOf(a) === 'DISBURSED' || statusOf(a) === 'AWARDED').length,
    rejected: filteredApplications.filter(a => statusOf(a) === 'REJECTED').length,
    withdrawn: filteredApplications.filter(a => statusOf(a) === 'WITHDRAWN').length
  };

  const maxPipeline = Math.max(1, ...Object.values(pipelineCounts));

  // CSV Export Handler
  const handleExportCSV = () => {
    setShowExportMenu(false);
    const funding = Array.isArray(report?.fundingByScholarship) ? report.fundingByScholarship : [];
    const headers = ['Scholarship ID', 'Title', 'Status', 'Award Amount', 'Application Count'];
    const rows = funding.map(s => [
      s.scholarshipId || '',
      `"${(s.title || '').replace(/"/g, '""')}"`,
      s.status || '',
      s.awardAmount || 0,
      s.applicationCount || 0
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Organization_Executive_Report_${dateRange.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // PDF Export via browser print
  const handleExportPDF = () => {
    setShowExportMenu(false);
    window.print();
  };

  return (
    <div className="p-24 animate-fade-in" style={{ padding: '24px', maxWidth: '1280px', margin: '0 auto', color: '#1F2937' }}>

      {/* 1. PAGE HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--bg-dark-purple)', margin: 0 }}>
            Reports &amp; Analytics
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px', margin: 0 }}>
            Monitor scholarship performance, applications, verification, transactions, and funding across your organization.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '6px 12px', fontSize: '0.82rem', fontWeight: 600, color: '#374151' }}>
            <Calendar size={14} color="#6B7280" />
            <select
              value={dateRange}
              onChange={e => setDateRange(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.82rem', fontWeight: 600, color: '#374151', cursor: 'pointer' }}
            >
              <option>Today</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>Last 3 Months</option>
              <option>Last 6 Months</option>
              <option>This Year</option>
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'var(--bg-dark-purple, #564468)',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
              }}
            >
              <Download size={14} />
              Export Report
              <ChevronDown size={14} />
            </button>

            {showExportMenu && (
              <div style={{ position: 'absolute', right: 0, top: '110%', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-lg)', zIndex: 100, minWidth: '150px', overflow: 'hidden' }}>
                <button
                  onClick={handleExportCSV}
                  style={{ width: '100%', textAlign: 'left', padding: '10px 14px', background: 'none', border: 'none', fontSize: '0.82rem', fontWeight: 600, color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <FileText size={14} /> Export CSV
                </button>
                <button
                  onClick={handleExportPDF}
                  style={{ width: '100%', textAlign: 'left', padding: '10px 14px', background: 'none', border: 'none', fontSize: '0.82rem', fontWeight: 600, color: '#374151', cursor: 'pointer', borderTop: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Download size={14} /> Print / Export PDF
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. FILTER BAR */}
      <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '12px 16px', marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', marginRight: '4px' }}>
          <Filter size={14} /> Filters:
        </div>

        <select
          value={selectedScholarship}
          onChange={e => setSelectedScholarship(e.target.value)}
          style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.8rem', fontWeight: 600, color: '#374151', backgroundColor: '#FAF8FC', outline: 'none', cursor: 'pointer' }}
        >
          <option value="All">All Scholarships</option>
          {scholarships.map(s => (
            <option key={s.id} value={s.id?.toString()}>{s.title || s.name}</option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={e => setSelectedStatus(e.target.value)}
          style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.8rem', fontWeight: 600, color: '#374151', backgroundColor: '#FAF8FC', outline: 'none', cursor: 'pointer' }}
        >
          <option value="All">All Statuses</option>
          <option value="PUBLISHED">Active / Published</option>
          <option value="DRAFT">Draft</option>
          <option value="CLOSED">Closed</option>
        </select>

        <select
          value={selectedStage}
          onChange={e => setSelectedStage(e.target.value)}
          style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.8rem', fontWeight: 600, color: '#374151', backgroundColor: '#FAF8FC', outline: 'none', cursor: 'pointer' }}
        >
          <option value="All">All Application Stages</option>
          <option value="Received">Received</option>
          <option value="Under Review">Under Review</option>
          <option value="Approved">Approved</option>
          <option value="Awarded">Awarded</option>
          <option value="Rejected">Rejected</option>
        </select>

        {(selectedScholarship !== 'All' || selectedStatus !== 'All' || selectedStage !== 'All') && (
          <button
            onClick={() => { setSelectedScholarship('All'); setSelectedStatus('All'); setSelectedStage('All'); }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#C62828', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, marginLeft: 'auto' }}
          >
            <X size={14} /> Clear Filters
          </button>
        )}
      </div>

      {/* 3. TOP KPI SECTION — server-computed values */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>TOTAL SCHOLARSHIPS</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#F3E5F5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={16} color="#6A1B9A" />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--bg-dark-purple)' }}>{loading ? '…' : totalScholarshipsCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#2E7D32', fontWeight: 600, marginTop: '4px' }}>
            {activeScholarshipsCount} currently active
          </div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>TOTAL APPLICATIONS</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#E3F2FD', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={16} color="#1565C0" />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1565C0' }}>{loading ? '…' : totalApplicationsCount}</div>
          <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '4px' }}>
            {rejectedApplicationsCount} rejected
          </div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>APPROVAL RATE</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#FFF3E0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={16} color="#EF6C00" />
            </div>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#EF6C00' }}>{loading ? '…' : `${approvalRate}%`}</div>
          <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: '4px' }}>
            {approvedApplicationsCount} approved applications
          </div>
        </div>

        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>TOTAL DISBURSED</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#E8F5E9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CreditCard size={16} color="#2E7D32" />
            </div>
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2E7D32' }}>{loading ? '…' : inr(totalDisbursed)}</div>
          <div style={{ fontSize: '0.75rem', color: '#2E7D32', fontWeight: 600, marginTop: '4px' }}>
            Completed bank transfers
          </div>
        </div>
      </div>

      {/* 4. APPLICATION PIPELINE CHART — live status distribution */}
      <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid var(--border-color)', padding: '20px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--bg-dark-purple)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={18} color="#2D1557" /> Application Pipeline
          </h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, marginTop: '2px' }}>Live distribution of applications by stage</p>
        </div>

        <div style={{ height: '180px', width: '100%', display: 'flex', alignItems: 'flex-end', gap: '16px', padding: '16px 8px 8px 8px', borderBottom: '1px solid #F3F4F6' }}>
          {[
            { label: 'Received', count: pipelineCounts.received, color: '#D1C4E9' },
            { label: 'Under Review', count: pipelineCounts.review, color: '#B39DDB' },
            { label: 'Approved', count: pipelineCounts.approved, color: '#2D1557' },
            { label: 'Awarded', count: pipelineCounts.awarded, color: '#2E7D32' },
            { label: 'Rejected', count: pipelineCounts.rejected, color: '#EF4444' },
            { label: 'Withdrawn', count: pipelineCounts.withdrawn, color: '#9CA3AF' }
          ].map((bar) => {
            const pct = Math.min(100, Math.max(2, (bar.count / maxPipeline) * 100));
            return (
              <div key={bar.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--bg-dark-purple)', marginBottom: '4px' }}>{bar.count}</span>
                <div style={{ width: '100%', maxWidth: '36px', height: `${pct}%`, backgroundColor: bar.color, borderRadius: '4px 4px 0 0', transition: 'height 0.3s ease' }} />
                <span style={{ fontSize: '0.7rem', color: '#9CA3AF', marginTop: '6px' }}>{bar.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. SCHOLARSHIP PERFORMANCE TABLE — fundingByScholarship from the report */}
      <div style={{ background: '#FFFFFF', borderRadius: '14px', border: '1px solid var(--border-color)', padding: '20px', marginBottom: '24px', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--bg-dark-purple)', margin: 0 }}>Scholarship Performance</h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, marginTop: '2px' }}>Application volume per scholarship, computed from live data.</p>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #F3F4F6', color: '#6B7280', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                <th style={{ padding: '10px 8px' }}>Scholarship Program</th>
                <th style={{ padding: '10px 8px' }}>Status</th>
                <th style={{ padding: '10px 8px' }}>Applications</th>
                <th style={{ padding: '10px 8px', textAlign: 'right' }}>Award Amount</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF', fontSize: '0.85rem' }}>Loading scholarship metrics...</td>
                </tr>
              ) : (report?.fundingByScholarship || []).length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF', fontSize: '0.85rem' }}>No scholarship performance records found.</td>
                </tr>
              ) : (
                (report?.fundingByScholarship || [])
                  .filter(f => selectedScholarship === 'All' || String(f.scholarshipId) === selectedScholarship)
                  .map(f => {
                    const statusUpper = String(f.status || '').toUpperCase();
                    return (
                      <tr key={f.scholarshipId} style={{ borderBottom: '1px solid #F3F4F6', fontSize: '0.85rem' }}>
                        <td style={{ padding: '12px 8px' }}>
                          <strong style={{ color: 'var(--bg-dark-purple)', fontWeight: 700, fontSize: '0.875rem' }}>{f.title}</strong>
                        </td>
                        <td style={{ padding: '12px 8px' }}>
                          <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: '6px', backgroundColor: statusUpper === 'PUBLISHED' || statusUpper === 'ACTIVE' ? '#DEF7EC' : '#F3F4F6', color: statusUpper === 'PUBLISHED' || statusUpper === 'ACTIVE' ? '#03543F' : '#374151' }}>
                            {statusUpper}
                          </span>
                        </td>
                        <td style={{ padding: '12px 8px', fontWeight: 600 }}>{f.applicationCount}</td>
                        <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 700, color: 'var(--bg-dark-purple)' }}>
                          {inr(f.awardAmount)}
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OwnerReports;
