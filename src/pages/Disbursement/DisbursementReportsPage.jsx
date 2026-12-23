import React from 'react';
import { FileBarChart, Download, Calendar, Filter, FileText } from 'lucide-react';
import './DisbursementDashboard.css';

const DisbursementReportsPage = () => {
  const reports = [
    { title: 'Monthly Expenditure Statement (August 2026)', format: 'PDF Report', size: '2.4 MB', date: '14 Aug 2026' },
    { title: 'Quarterly Disbursal Audit Report (Q2 2026)', format: 'Excel Sheet (.xlsx)', size: '4.8 MB', date: '01 Jul 2026' },
    { title: 'Failed Bank Transfers & Exception Summary', format: 'CSV Export', size: '340 KB', date: '10 Aug 2026' },
    { title: 'Annual Organization Fund Allocation Summary', format: 'PDF Document', size: '5.1 MB', date: '15 Jan 2026' }
  ];

  return (
    <div className="disbursement-dashboard-root">
      
      {/* HEADER BANNER */}
      <div className="disbursement-header-card">
        <div className="disbursement-header-left">
          <div className="header-icon-box">
            <FileBarChart size={24} />
          </div>
          <div>
            <h1 className="disbursement-header-title">Financial Reports & Analytics</h1>
            <p className="disbursement-header-sub">Generate and download official expenditure statements and disbursal analytics</p>
          </div>
        </div>

        <div className="disbursement-header-actions">
          <button className="btn-disbursement-primary">
            <Download size={16} /> Generate New Statement
          </button>
        </div>
      </div>

      {/* REPORT REPOSITORY TABLE */}
      <div className="disbursement-card">
        <div className="card-title-row">
          <h3 className="card-title">
            <FileText size={18} color="#2D1557" /> Available Reports & Exports
          </h3>
        </div>

        <div className="disbursement-table-container">
          <table className="disbursement-table">
            <thead>
              <tr>
                <th>Report Title</th>
                <th>File Format</th>
                <th>File Size</th>
                <th>Generated Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((rep, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 700, color: '#0F172A' }}>{rep.title}</td>
                  <td><span style={{ fontWeight: 600, color: '#475569' }}>{rep.format}</span></td>
                  <td>{rep.size}</td>
                  <td>{rep.date}</td>
                  <td>
                    <button className="btn-table-action">
                      <Download size={12} /> Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default DisbursementReportsPage;
