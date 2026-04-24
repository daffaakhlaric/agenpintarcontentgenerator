// client/components/index.js - All remaining components in one file

// ====== ContentCard.jsx ======
export function ContentCard({ content }) {
  return (
    <div className="content-card">
      <div className="card-header">
        <h3>{content.headline}</h3>
        <span className="content-type-badge">{content.content_type?.toUpperCase()}</span>
      </div>

      <div className="card-sections">
        <section className="card-section">
          <h4>📱 Platform & Format</h4>
          <p><strong>Platform:</strong> {content.platform}</p>
          <p><strong>Post Type:</strong> {content.post_type}</p>
          <p><strong>Aspect Ratio:</strong> {content.aspect_ratio}</p>
        </section>

        <section className="card-section">
          <h4>📝 Headline</h4>
          <p className="highlight">{content.headline}</p>
        </section>

        {content.subheadline && (
          <section className="card-section">
            <h4>📌 Subheadline</h4>
            <p className="highlight">{content.subheadline}</p>
          </section>
        )}

        <section className="card-section">
          <h4>✨ CTA (Call-to-Action)</h4>
          <p className="highlight">{content.cta}</p>
        </section>

        <section className="card-section">
          <h4>📰 Caption</h4>
          <p>{content.caption}</p>
        </section>

        {content.visual_concept && (
          <section className="card-section">
            <h4>🎨 Visual Concept</h4>
            <p>{content.visual_concept}</p>
          </section>
        )}

        {content.hashtags && content.hashtags.length > 0 && (
          <section className="card-section">
            <h4>#️⃣ Hashtags</h4>
            <div className="hashtags">
              {content.hashtags.map((tag, i) => (
                <span key={i} className="hashtag">{tag}</span>
              ))}
            </div>
          </section>
        )}
      </div>

      <style jsx>{`
        .content-card {
          background: rgba(100, 116, 139, 0.05);
          border: 1px solid rgba(100, 116, 139, 0.2);
          border-radius: 16px;
          padding: 2rem;
          backdrop-filter: blur(10px);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid rgba(100, 116, 139, 0.2);
        }

        .card-header h3 {
          margin: 0;
          color: #f1f5f9;
          font-size: 1.5rem;
        }

        .content-type-badge {
          background: rgba(96, 165, 250, 0.2);
          color: #60a5fa;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 700;
        }

        .card-sections {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .card-section {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .card-section h4 {
          margin: 0;
          color: #cbd5e1;
          font-size: 0.95rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .card-section p {
          margin: 0;
          color: #e2e8f0;
          line-height: 1.6;
          font-size: 0.95rem;
        }

        .highlight {
          background: rgba(96, 165, 250, 0.1);
          padding: 0.75rem 1rem;
          border-radius: 8px;
          border-left: 3px solid #60a5fa;
          font-weight: 500;
          color: #f1f5f9;
        }

        .hashtags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
        }

        .hashtag {
          display: inline-block;
          background: rgba(52, 211, 153, 0.1);
          color: #34d399;
          padding: 0.375rem 0.75rem;
          border-radius: 6px;
          font-size: 0.85rem;
          border: 1px solid rgba(52, 211, 153, 0.3);
        }

        @media (max-width: 768px) {
          .card-sections {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

// ====== Sidebar.jsx ======
export function Sidebar({ isOpen, activeTab, onTabChange, onToggle }) {
  const tabs = [
    { id: 'generator', label: '✨ Generate', icon: '🚀' },
    { id: 'content', label: 'Content', icon: '📄' },
    { id: 'history', label: 'History', icon: '📚' },
    { id: 'analytics', label: 'Analytics', icon: '📊' }
  ];

  return (
    <>
      <aside className={`sidebar ${isOpen ? 'open' : 'collapsed'}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">🎨</span>
            {isOpen && <span className="logo-text">MarketGen</span>}
          </div>
          <button className="toggle-btn" onClick={onToggle}>
            {isOpen ? '←' : '→'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
              title={tab.label}
            >
              <span className="nav-icon">{tab.icon}</span>
              {isOpen && <span className="nav-label">{tab.label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {isOpen && (
            <div className="footer-info">
              <p>v1.0.0</p>
              <p className="subtitle">AI Marketing Tool</p>
            </div>
          )}
        </div>
      </aside>

      <style jsx>{`
        .sidebar {
          width: 280px;
          height: 100vh;
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.95));
          border-right: 1px solid rgba(100, 116, 139, 0.2);
          padding: 1.5rem 1rem;
          display: flex;
          flex-direction: column;
          position: fixed;
          left: 0;
          top: 0;
          transition: width 0.3s ease;
          backdrop-filter: blur(10px);
          z-index: 1000;
        }

        .sidebar.collapsed {
          width: 80px;
        }

        .sidebar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid rgba(100, 116, 139, 0.2);
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
        }

        .logo-icon {
          font-size: 1.5rem;
        }

        .logo-text {
          font-size: 1.1rem;
          font-weight: 700;
          background: linear-gradient(135deg, #60a5fa, #a78bfa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .toggle-btn {
          width: 32px;
          height: 32px;
          border: 1px solid rgba(100, 116, 139, 0.2);
          background: rgba(100, 116, 139, 0.1);
          color: #cbd5e1;
          border-radius: 6px;
          cursor: pointer;
          font-size: 1rem;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .toggle-btn:hover {
          border-color: rgba(100, 116, 139, 0.4);
          color: #f1f5f9;
        }

        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem 1rem;
          background: transparent;
          border: 1px solid transparent;
          border-radius: 8px;
          color: #cbd5e1;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s ease;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .nav-item:hover {
          background: rgba(96, 165, 250, 0.1);
          border-color: rgba(96, 165, 250, 0.2);
          color: #60a5fa;
        }

        .nav-item.active {
          background: rgba(96, 165, 250, 0.2);
          border-color: rgba(96, 165, 250, 0.4);
          color: #60a5fa;
          box-shadow: inset 0 0 10px rgba(96, 165, 250, 0.1);
        }

        .nav-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .nav-label {
          font-size: 0.9rem;
          white-space: nowrap;
        }

        .sidebar-footer {
          padding-top: 1.5rem;
          border-top: 1px solid rgba(100, 116, 139, 0.2);
          text-align: center;
        }

        .footer-info p {
          margin: 0;
          color: #64748b;
          font-size: 0.8rem;
        }

        .footer-info .subtitle {
          margin-top: 0.25rem;
        }

        @media (max-width: 1024px) {
          .sidebar {
            width: 80px;
          }

          .sidebar.open {
            width: 240px;
            position: fixed;
            left: 0;
            top: 0;
            z-index: 999;
          }
        }
      `}</style>
    </>
  );
}

// ====== LoadingSpinner.jsx ======
export function LoadingSpinner() {
  return (
    <div className="loading-overlay">
      <div className="loading-container">
        <div className="spinner" />
        <p className="loading-text">Generating your viral content...</p>
        <p className="loading-subtext">This usually takes 10-15 seconds</p>
      </div>

      <style jsx>{`
        .loading-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2000;
        }

        .loading-container {
          text-align: center;
          background: rgba(30, 41, 59, 0.9);
          border: 1px solid rgba(100, 116, 139, 0.3);
          border-radius: 16px;
          padding: 3rem 2rem;
          backdrop-filter: blur(20px);
          min-width: 300px;
        }

        .spinner {
          width: 50px;
          height: 50px;
          border: 4px solid rgba(96, 165, 250, 0.2);
          border-top-color: #60a5fa;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1.5rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .loading-text {
          color: #f1f5f9;
          font-size: 1.1rem;
          font-weight: 600;
          margin: 0 0 0.75rem 0;
        }

        .loading-subtext {
          color: #94a3b8;
          font-size: 0.9rem;
          margin: 0;
        }
      `}</style>
    </div>
  );
}

// ====== Toast.jsx ======
export function Toast({ message, type = 'success', onClose }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️'
  };

  return (
    <div className={`toast ${type}`}>
      <span className="toast-icon">{icons[type]}</span>
      <span className="toast-message">{message}</span>

      <style jsx>{`
        .toast {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          background: rgba(30, 41, 59, 0.95);
          border: 1px solid rgba(100, 116, 139, 0.3);
          border-radius: 12px;
          padding: 1rem 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          backdrop-filter: blur(10px);
          animation: slideIn 0.3s ease;
          z-index: 2001;
        }

        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .toast.success {
          border-color: rgba(52, 211, 153, 0.3);
          background: rgba(30, 41, 59, 0.95);
        }

        .toast.error {
          border-color: rgba(239, 68, 68, 0.3);
          background: rgba(30, 41, 59, 0.95);
        }

        .toast.info {
          border-color: rgba(96, 165, 250, 0.3);
          background: rgba(30, 41, 59, 0.95);
        }

        .toast-icon {
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .toast-message {
          color: #f1f5f9;
          font-weight: 500;
          font-size: 0.95rem;
        }

        @media (max-width: 640px) {
          .toast {
            bottom: 1rem;
            right: 1rem;
            left: 1rem;
          }
        }
      `}</style>
    </div>
  );
}

// ====== Analytics.jsx ======
export function Analytics({ contentHistory, selectedIds }) {
  const [stats, setStats] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (selectedIds.size > 0) {
      calculateStats();
    }
  }, [selectedIds]);

  const calculateStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/bulk-stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentIds: Array.from(selectedIds) })
      });
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Analytics error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analytics-container">
      <h2>📊 Performance Analytics</h2>

      {selectedIds.size === 0 ? (
        <div className="analytics-placeholder">
          <p>Select content items from History to view analytics</p>
        </div>
      ) : loading ? (
        <div className="analytics-loading">Loading analytics...</div>
      ) : stats ? (
        <div className="stats-grid">
          <StatCard
            title="Avg CTR"
            value={`${(stats.avg_ctr * 100).toFixed(2)}%`}
            color="blue"
          />
          <StatCard
            title="Avg Hook Strength"
            value={`${(stats.avg_hook_strength * 100).toFixed(0)}%`}
            color="green"
          />
          <StatCard
            title="Avg Conversion"
            value={`${(stats.avg_conversion_potential * 100).toFixed(0)}%`}
            color="orange"
          />
          <StatCard
            title="Total Content"
            value={stats.total}
            color="purple"
          />
        </div>
      ) : null}

      <style jsx>{`
        .analytics-container {
          background: rgba(100, 116, 139, 0.05);
          border: 1px solid rgba(100, 116, 139, 0.2);
          border-radius: 16px;
          padding: 2rem;
          backdrop-filter: blur(10px);
        }

        .analytics-container h2 {
          margin-top: 0;
          color: #f1f5f9;
        }

        .analytics-placeholder,
        .analytics-loading {
          text-align: center;
          padding: 2rem;
          color: #94a3b8;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-top: 2rem;
        }
      `}</style>
    </div>
  );
}

// ====== StatCard.jsx ======
function StatCard({ title, value, color }) {
  const colors = {
    blue: { bg: 'rgba(96, 165, 250, 0.1)', text: '#60a5fa' },
    green: { bg: 'rgba(52, 211, 153, 0.1)', text: '#34d399' },
    orange: { bg: 'rgba(245, 158, 11, 0.1)', text: '#f59e0b' },
    purple: { bg: 'rgba(167, 139, 250, 0.1)', text: '#a78bfa' }
  };

  const style = colors[color] || colors.blue;

  return (
    <div className="stat-card" style={{ background: style.bg }}>
      <p className="stat-title">{title}</p>
      <p className="stat-value" style={{ color: style.text }}>{value}</p>
      <style jsx>{`
        .stat-card {
          border: 1px solid rgba(100, 116, 139, 0.2);
          border-radius: 12px;
          padding: 1.5rem;
          text-align: center;
        }

        .stat-title {
          margin: 0;
          color: #cbd5e1;
          font-size: 0.9rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .stat-value {
          margin: 0.75rem 0 0 0;
          font-size: 2rem;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}
