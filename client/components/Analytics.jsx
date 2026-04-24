import React from 'react';

const Analytics = ({ contentHistory }) => {
  const avgCTR = contentHistory.length > 0
    ? (contentHistory.reduce((sum, item) => sum + (item.content_json?.estimated_ctr || 0), 0) / contentHistory.length * 100).toFixed(1)
    : 0;

  const avgHookStrength = contentHistory.length > 0
    ? (contentHistory.reduce((sum, item) => sum + (item.content_json?.hook_strength || 0), 0) / contentHistory.length * 100).toFixed(1)
    : 0;

  return (
    <div className="analytics">
      <div className="analytics-grid">
        <div className="metric">
          <span className="metric-label">Total Content</span>
          <span className="metric-value">{contentHistory.length}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Avg CTR</span>
          <span className="metric-value">{avgCTR}%</span>
        </div>
        <div className="metric">
          <span className="metric-label">Avg Hook Strength</span>
          <span className="metric-value">{avgHookStrength}%</span>
        </div>
      </div>

      <style jsx>{`
        .analytics { padding: 2rem; }
        .analytics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }
        .metric {
          background: rgba(100, 116, 139, 0.05);
          border: 1px solid rgba(100, 116, 139, 0.2);
          border-radius: 12px;
          padding: 2rem;
          text-align: center;
        }
        .metric-label { display: block; color: #94a3b8; margin-bottom: 0.5rem; }
        .metric-value { display: block; font-size: 2.5rem; font-weight: 700; color: #60a5fa; }
      `}</style>
    </div>
  );
};

export default Analytics;
