import React from 'react';

export default function DashboardHome({ brands = [], contentHistory = [], onGenerateClick = () => {} }) {
  const avgCTR = contentHistory.length > 0
    ? (contentHistory.reduce((sum, item) => sum + (item.content_json?.estimated_ctr || 0), 0) / contentHistory.length * 100).toFixed(0)
    : 0;

  const stats = [
    { label: 'Total content', value: contentHistory.length, hint: 'All generated content' },
    { label: 'Active brands', value: brands.length, hint: 'Brands registered' },
    { label: 'Average CTR', value: `${avgCTR}%`, hint: 'Click-through rate' }
  ];

  const recentContent = contentHistory.slice(0, 5);

  return (
    <div className="dashboard-home">
      <div className="dash-header">
        <div>
          <h2>Dashboard</h2>
          <p>Overview of your marketing content performance</p>
        </div>
        <button className="btn-primary" onClick={onGenerateClick}>
          + Generate content
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className="stat-card">
            <span className="stat-label">{stat.label}</span>
            <span className="stat-value">{stat.value}</span>
            <span className="stat-hint">{stat.hint}</span>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>Recent content</h3>
            <p>Latest content generated</p>
          </div>
          {recentContent.length > 0 && <span className="count-badge">{contentHistory.length} total</span>}
        </div>

        {recentContent.length > 0 ? (
          <div className="content-table">
            <div className="table-head">
              <span>Brand</span>
              <span>Platform</span>
              <span>Hook</span>
              <span>CTR</span>
              <span>Date</span>
            </div>
            {recentContent.map((content) => (
              <div key={content.id} className="table-row">
                <span className="cell-brand">{content.brand}</span>
                <span className="cell-platform">{content.platform}</span>
                <span className="cell-hook">{content.content_json?.best_hook || '—'}</span>
                <span className="cell-ctr">{(content.content_json?.estimated_ctr * 100).toFixed(0)}%</span>
                <span className="cell-date">
                  {new Date(content.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <p>No content yet. Start by generating your first content.</p>
            <button className="btn-secondary" onClick={onGenerateClick}>
              Generate now
            </button>
          </div>
        )}
      </div>

      {brands.length > 0 && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Your brands</h3>
              <p>Brands registered in the system</p>
            </div>
            <span className="count-badge">{brands.length} brands</span>
          </div>
          <div className="brands-grid">
            {brands.map(brand => (
              <div key={brand.id} className="brand-card">
                <div className="brand-logo-wrap">
                  {brand.logo_url ? (
                    <img src={brand.logo_url} alt={brand.name} />
                  ) : (
                    <div className="logo-fallback" style={{ backgroundColor: brand.primary_color }}>
                      {brand.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="brand-info">
                  <span className="brand-name">{brand.name}</span>
                  {brand.description && <span className="brand-desc">{brand.description}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx>{`
        .dashboard-home {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          max-width: 1100px;
        }

        .dash-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .dash-header h2 {
          margin: 0 0 0.25rem 0;
          font-size: 1.35rem;
          font-weight: 700;
          color: #111827;
          letter-spacing: -0.02em;
        }

        .dash-header p {
          margin: 0;
          color: #6b7280;
          font-size: 0.85rem;
        }

        .btn-primary {
          background: #6e54d6;
          color: white;
          border: none;
          padding: 0.7rem 1.2rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: background 0.15s ease;
          font-family: inherit;
        }

        .btn-primary:hover {
          background: #5b44bd;
        }

        .btn-secondary {
          background: #ffffff;
          color: #6e54d6;
          border: 1px solid #6e54d6;
          padding: 0.6rem 1.1rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.15s ease;
          font-family: inherit;
        }

        .btn-secondary:hover {
          background: #f3f0ff;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1rem;
        }

        .stat-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .stat-label {
          font-size: 0.8rem;
          color: #6b7280;
          font-weight: 500;
        }

        .stat-value {
          font-size: 1.75rem;
          font-weight: 700;
          color: #111827;
          letter-spacing: -0.02em;
        }

        .stat-hint {
          font-size: 0.72rem;
          color: #9ca3af;
        }

        .panel {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 1.5rem;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.25rem;
          gap: 1rem;
        }

        .panel-header h3 {
          margin: 0 0 0.2rem 0;
          font-size: 1rem;
          font-weight: 700;
          color: #111827;
        }

        .panel-header p {
          margin: 0;
          font-size: 0.8rem;
          color: #6b7280;
        }

        .count-badge {
          background: #f3f4f6;
          color: #4b5563;
          padding: 0.3rem 0.7rem;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .content-table {
          display: flex;
          flex-direction: column;
        }

        .table-head {
          display: grid;
          grid-template-columns: 1fr 1fr 3fr 0.8fr 0.8fr;
          gap: 1rem;
          padding: 0.7rem 0.85rem;
          font-size: 0.75rem;
          color: #9ca3af;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          border-bottom: 1px solid #f3f4f6;
        }

        .table-row {
          display: grid;
          grid-template-columns: 1fr 1fr 3fr 0.8fr 0.8fr;
          gap: 1rem;
          padding: 0.85rem;
          border-bottom: 1px solid #f3f4f6;
          font-size: 0.85rem;
          align-items: center;
          transition: background 0.15s ease;
        }

        .table-row:hover {
          background: #fafafa;
        }

        .table-row:last-child {
          border-bottom: none;
        }

        .cell-brand {
          color: #111827;
          font-weight: 600;
        }

        .cell-platform {
          color: #6b7280;
        }

        .cell-hook {
          color: #374151;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .cell-ctr {
          color: #6e54d6;
          font-weight: 600;
        }

        .cell-date {
          color: #9ca3af;
          font-size: 0.8rem;
        }

        .empty-panel {
          padding: 2.5rem 1rem;
          text-align: center;
          background: #fafafa;
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .empty-panel p {
          margin: 0;
          color: #6b7280;
          font-size: 0.9rem;
        }

        .brands-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 0.85rem;
        }

        .brand-card {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          padding: 0.85rem;
          background: #fafafa;
          border: 1px solid #f3f4f6;
          border-radius: 10px;
          transition: all 0.15s ease;
        }

        .brand-card:hover {
          border-color: #e5e7eb;
          background: #ffffff;
        }

        .brand-logo-wrap {
          width: 44px;
          height: 44px;
          background: #ffffff;
          border: 1px solid #f3f4f6;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
        }

        .brand-logo-wrap img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 0.35rem;
        }

        .logo-fallback {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 1rem;
        }

        .brand-info {
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
          min-width: 0;
          flex: 1;
        }

        .brand-name {
          font-weight: 600;
          color: #111827;
          font-size: 0.9rem;
        }

        .brand-desc {
          font-size: 0.75rem;
          color: #9ca3af;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        @media (max-width: 768px) {
          .table-head,
          .table-row {
            grid-template-columns: 1fr 1fr;
          }

          .table-head span:nth-child(n+3),
          .table-row span:nth-child(n+3) {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
