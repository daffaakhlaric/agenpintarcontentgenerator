import React from 'react';

const Sidebar = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '⌂' },
    { id: 'generator', label: 'Generate', icon: '✦' },
    { id: 'content', label: 'Content', icon: '▤' },
    { id: 'history', label: 'History', icon: '◷' },
    { id: 'ads-library', label: 'Ads Library', icon: '🖼' },
    { id: 'analytics', label: 'Analytics', icon: '▦' },
    { id: 'brands', label: 'Brands', icon: '◉' }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-logo">✨</span>
        <div className="brand-text">
          <span className="brand-name">MarketGen</span>
          <span className="brand-badge">Dashboard</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="section-label">Menu</span>
      </div>

      <nav className="sidebar-nav">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            <span className="nav-icon">{tab.icon}</span>
            <span className="nav-label">{tab.label}</span>
          </button>
        ))}
      </nav>

      <style jsx>{`
        .sidebar {
          background: #ffffff;
          border-right: 1px solid #e5e7eb;
          position: sticky;
          top: 0;
          height: 100vh;
          display: flex;
          flex-direction: column;
          padding: 1.5rem 1rem;
          overflow-y: auto;
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.25rem 0.75rem 1.5rem;
          border-bottom: 1px solid #f3f4f6;
          margin-bottom: 1rem;
        }

        .brand-logo {
          width: 38px;
          height: 38px;
          background: linear-gradient(135deg, #6e54d6, #a78bfa);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          color: white;
          flex-shrink: 0;
        }

        .brand-text {
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
        }

        .brand-name {
          font-weight: 700;
          font-size: 1rem;
          color: #111827;
          letter-spacing: -0.02em;
        }

        .brand-badge {
          font-size: 0.65rem;
          font-weight: 600;
          color: #6e54d6;
          background: #f3f0ff;
          padding: 0.1rem 0.5rem;
          border-radius: 10px;
          width: fit-content;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .sidebar-section {
          padding: 0.5rem 0.75rem;
        }

        .section-label {
          font-size: 0.7rem;
          font-weight: 600;
          color: #9ca3af;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }

        .nav-item {
          background: transparent;
          border: none;
          color: #4b5563;
          padding: 0.7rem 0.85rem;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.85rem;
          font-size: 0.9rem;
          font-weight: 500;
          text-align: left;
          transition: all 0.15s ease;
          font-family: inherit;
        }

        .nav-item:hover {
          background: #f9fafb;
          color: #111827;
        }

        .nav-item.active {
          background: #f3f0ff;
          color: #6e54d6;
          font-weight: 600;
        }

        .nav-icon {
          font-size: 1.05rem;
          width: 20px;
          display: flex;
          justify-content: center;
          opacity: 0.85;
        }

        .nav-item.active .nav-icon {
          opacity: 1;
        }

        .nav-label {
          font-size: 0.9rem;
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
