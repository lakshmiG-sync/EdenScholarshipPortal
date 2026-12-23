import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import studentService from '../../services/studentService';
import './DashboardLayout.css';

const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    studentService.getDashboardData()
      .then(data => {
        setUserData(data?.user || data?.profile || null);
      })
      .catch(err => {
        console.error('Error fetching dashboard user data in layout:', err);
      });
  }, []);

  return (
    <div className="dashboard-root-layout">
      {/* Left Sidebar */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Right Main Body */}
      <div className="dashboard-main-wrapper">
        <Header user={userData} />

        <main className="dashboard-content-body">
          <Outlet context={{ user: userData }} />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
