import React, { useState, useEffect } from 'react';
import { Activity, Clock } from 'lucide-react';
import adminService from '../../../services/adminService';

const ActivityTimeline = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivity();
  }, []);

  const fetchActivity = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAdminActivityTimeline();
      setActivities((res || []).slice(0, 6));
    } catch (err) {
      console.error("Failed to load activity timeline:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="activity-timeline-wrapper">
      <div className="settings-section-box">
        <div className="section-title-row">
          <Activity size={18} className="section-icon" />
          <div>
            <h3>Recent Activity (Last 6 Events)</h3>
            <p>Read-only chronological record of your most recent administrative actions.</p>
          </div>
        </div>

        {/* Timeline Items */}
        {loading ? (
          <div className="table-loading-spinner mt-20">Loading recent activity...</div>
        ) : activities.length === 0 ? (
          <div className="no-records-box mt-20">No recent activity recorded.</div>
        ) : (
          <div className="timeline-list-card mt-20">
            {activities.slice(0, 6).map((act, idx) => (
              <div className="timeline-item" key={act.id || idx}>
                <div className="timeline-badge-node">
                  <Clock size={14} />
                </div>
                <div className="timeline-content-card">
                  <div className="timeline-header-row">
                    <span className="timeline-action-title">{act.action}</span>
                    <span className="timeline-category-tag">{act.category}</span>
                  </div>
                  <p className="timeline-desc-text">{act.description}</p>
                  <span className="timeline-date-stamp">{act.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityTimeline;
