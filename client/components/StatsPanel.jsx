import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function StatsPanel({ contentHistory = [], brands = [] }) {
  const stats = useMemo(() => {
    const totalContent = contentHistory.length;
    const avgCTR = contentHistory.length > 0
      ? (contentHistory.reduce((sum, item) => sum + (item.content_json?.estimated_ctr || 0), 0) / contentHistory.length * 100).toFixed(0)
      : 0;

    // Platform distribution
    const platformCounts = {};
    contentHistory.forEach(item => {
      const p = item.platform || 'Unknown';
      platformCounts[p] = (platformCounts[p] || 0) + 1;
    });

    // Get last 7 days activity
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const count = contentHistory.filter(
        item => new Date(item.created_at).toISOString().split('T')[0] === dateStr
      ).length;
      last7Days.push({ date: dateStr.split('-')[2], count });
    }

    return { totalContent, avgCTR, platformCounts, last7Days };
  }, [contentHistory]);

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date().getDay();
  const chartDays = stats.last7Days.map((item, idx) => {
    const dayIdx = (today - (6 - idx) + 7) % 7;
    return { ...item, label: dayLabels[dayIdx] };
  });

  const maxCount = Math.max(...stats.last7Days.map(d => d.count), 5);

  return (
    <motion.aside
      className="stats-panel"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Greeting */}
      <motion.div
        className="greeting-card"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3>Good Morning 👋</h3>
        <p>Continue your marketing journey today</p>
      </motion.div>

      {/* Total Content Card */}
      <motion.div
        className="stat-card main-stat"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <div className="stat-label">Total Content</div>
        <div className="stat-value">{stats.totalContent}</div>
        <div className="stat-mini">Avg CTR: {stats.avgCTR}%</div>
      </motion.div>

      {/* Activity Chart */}
      <motion.div
        className="stat-card chart-card"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="chart-title">Activity (7 days)</div>
        <div className="simple-chart">
          {chartDays.map((day, idx) => (
            <div key={idx} className="chart-bar-wrapper" title={`${day.label}: ${day.count} items`}>
              <div className="chart-bar-label">{day.label}</div>
              <div className="chart-bar-container">
                <motion.div
                  className="chart-bar"
                  initial={{ height: 0 }}
                  animate={{ height: `${(day.count / maxCount) * 60}px` }}
                  transition={{ delay: 0.3 + idx * 0.05, duration: 0.6 }}
                  style={{
                    backgroundColor: day.count > 0 ? '#60a5fa' : '#334155'
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Top Brands */}
      <motion.div
        className="stat-card brands-card"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <div className="card-title">Your Brands</div>
        <div className="brands-list">
          {brands.slice(0, 3).map((brand) => (
            <div key={brand.id} className="brand-item">
              <div className="brand-dot" style={{ backgroundColor: brand.primary_color }} />
              <div className="brand-name">{brand.name}</div>
            </div>
          ))}
          {brands.length === 0 && (
            <div className="empty-state">No brands yet</div>
          )}
        </div>
      </motion.div>

      {/* Platform Distribution */}
      <motion.div
        className="stat-card platform-card"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="card-title">Top Platform</div>
        <div className="platform-list">
          {['Instagram', 'TikTok', 'Facebook'].map((platform) => {
            const count = stats.platformCounts[platform] || 0;
            const total = stats.totalContent || 1;
            const percentage = Math.round((count / total) * 100);
            return (
              <div key={platform} className="platform-item">
                <div className="platform-info">
                  <span className="platform-name">{platform}</span>
                  <span className="platform-pct">{percentage}%</span>
                </div>
                <div className="progress-bar">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                    style={{
                      backgroundColor:
                        platform === 'Instagram' ? '#e1306c' :
                        platform === 'TikTok' ? '#000' :
                        '#1877f2'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      <style jsx>{`
        .stats-panel {
          position: sticky;
          top: 0;
          height: 100vh;
          overflow-y: auto;
          padding: 2rem 1.5rem;
          background: rgba(15, 23, 42, 0.5);
          border-left: 1px solid rgba(100, 116, 139, 0.2);
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .greeting-card {
          background: linear-gradient(135deg, rgba(96, 165, 250, 0.1), rgba(167, 139, 250, 0.1));
          border: 1px solid rgba(100, 116, 139, 0.2);
          border-radius: 12px;
          padding: 1.5rem;
          text-align: center;
        }

        .greeting-card h3 {
          margin: 0 0 0.5rem 0;
          font-size: 1.2rem;
          color: #f1f5f9;
        }

        .greeting-card p {
          margin: 0;
          color: #94a3b8;
          font-size: 0.85rem;
        }

        .stat-card {
          background: rgba(100, 116, 139, 0.05);
          border: 1px solid rgba(100, 116, 139, 0.2);
          border-radius: 10px;
          padding: 1.25rem;
        }

        .stat-label {
          color: #94a3b8;
          font-size: 0.8rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.3px;
          margin-bottom: 0.75rem;
        }

        .main-stat .stat-value {
          font-size: 2.5rem;
          font-weight: 800;
          color: #60a5fa;
          margin-bottom: 0.5rem;
        }

        .stat-mini {
          color: #cbd5e1;
          font-size: 0.85rem;
        }

        .chart-title {
          color: #cbd5e1;
          font-weight: 600;
          font-size: 0.9rem;
          margin-bottom: 1rem;
        }

        .simple-chart {
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          height: 80px;
          gap: 0.5rem;
        }

        .chart-bar-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.4rem;
          flex: 1;
        }

        .chart-bar-label {
          font-size: 0.7rem;
          color: #94a3b8;
          font-weight: 500;
        }

        .chart-bar-container {
          width: 100%;
          height: 60px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .chart-bar {
          width: 70%;
          min-width: 6px;
          border-radius: 4px 4px 0 0;
          transition: all 0.2s ease;
        }

        .chart-bar:hover {
          opacity: 0.8;
        }

        .card-title {
          color: #cbd5e1;
          font-weight: 600;
          font-size: 0.9rem;
          margin-bottom: 1rem;
        }

        .brands-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .brand-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: rgba(15, 23, 42, 0.5);
          border-radius: 6px;
        }

        .brand-dot {
          width: 12px;
          height: 12px;
          border-radius: 3px;
          flex-shrink: 0;
        }

        .brand-name {
          color: #f1f5f9;
          font-weight: 500;
          font-size: 0.9rem;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .empty-state {
          color: #64748b;
          font-size: 0.85rem;
          text-align: center;
          padding: 1rem;
        }

        .platform-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .platform-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .platform-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .platform-name {
          color: #cbd5e1;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .platform-pct {
          color: #60a5fa;
          font-weight: 700;
          font-size: 0.9rem;
        }

        .progress-bar {
          width: 100%;
          height: 6px;
          background: rgba(100, 116, 139, 0.2);
          border-radius: 3px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          border-radius: 3px;
        }

        @media (max-width: 1200px) {
          .stats-panel {
            display: none;
          }
        }
      `}</style>
    </motion.aside>
  );
}
