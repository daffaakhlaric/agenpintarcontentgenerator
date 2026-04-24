// client/components/HookSelector.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';

const HookSelector = ({ hooks, bestHook, onSelect }) => {
  const [selectedHook, setSelectedHook] = useState(bestHook);

  const handleSelect = (hook) => {
    setSelectedHook(hook);
    onSelect(hook);
  };

  const hookCategories = [
    { label: '😨 FOMO', icon: '😨', index: 0 },
    { label: '🤕 Pain Point', icon: '🤕', index: 1 },
    { label: '🤔 Curiosity', icon: '🤔', index: 2 },
    { label: '⭐ Authority', icon: '⭐', index: 3 },
    { label: '⏰ Urgency', icon: '⏰', index: 4 }
  ];

  return (
    <div className="hook-selector">
      <div className="hooks-grid">
        {hooks && hooks.map((hook, index) => {
          const category = hookCategories[index] || { label: 'Hook', icon: '💡', index };
          const isSelected = selectedHook === hook;
          const isBest = bestHook === hook;

          return (
            <motion.div
              key={index}
              className={`hook-card ${isSelected ? 'selected' : ''} ${isBest ? 'best' : ''}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <input
                type="radio"
                name="hook"
                value={hook}
                checked={isSelected}
                onChange={() => handleSelect(hook)}
                className="hook-radio"
              />
              <div className="hook-content">
                <span className="hook-category">
                  <span className="category-icon">{category.icon}</span>
                  <span className="category-label">{category.label}</span>
                </span>
                {isBest && <span className="best-badge">✨ Best Hook</span>}
                <p className="hook-text">{hook}</p>
              </div>
              <div className="hook-indicator" />
            </motion.div>
          );
        })}
      </div>

      {selectedHook && (
        <motion.div
          className="selected-hook-preview"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h4>Selected Hook:</h4>
          <p>{selectedHook}</p>
          <button
            className="btn-copy"
            onClick={() => {
              navigator.clipboard.writeText(selectedHook);
              alert('Hook copied to clipboard!');
            }}
          >
            📋 Copy to Clipboard
          </button>
        </motion.div>
      )}

      <style jsx>{`
        .hook-selector {
          width: 100%;
        }

        .hooks-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .hook-card {
          position: relative;
          background: rgba(15, 23, 42, 0.6);
          border: 2px solid rgba(100, 116, 139, 0.2);
          border-radius: 12px;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          overflow: hidden;
        }

        .hook-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #60a5fa, #a78bfa);
          opacity: 0;
          transition: opacity 0.2s ease;
        }

        .hook-card:hover {
          border-color: rgba(100, 116, 139, 0.4);
          background: rgba(15, 23, 42, 0.9);
        }

        .hook-card.selected {
          border-color: #60a5fa;
          background: rgba(96, 165, 250, 0.1);
          box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.1);
        }

        .hook-card.selected::before {
          opacity: 1;
        }

        .hook-card.best {
          border-color: #fbbf24;
          box-shadow: 0 0 20px rgba(251, 191, 36, 0.2);
        }

        .hook-card.best::before {
          background: linear-gradient(90deg, #fbbf24, #f59e0b);
          opacity: 1;
        }

        .hook-radio {
          width: 20px;
          height: 20px;
          cursor: pointer;
          accent-color: #60a5fa;
        }

        .hook-content {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .hook-category {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: #94a3b8;
          font-weight: 600;
        }

        .category-icon {
          font-size: 1.25rem;
        }

        .category-label {
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-size: 0.75rem;
        }

        .best-badge {
          display: inline-block;
          background: linear-gradient(135deg, #fbbf24, #f59e0b);
          color: #1f2937;
          padding: 0.375rem 0.75rem;
          border-radius: 6px;
          font-size: 0.8rem;
          font-weight: 700;
          width: fit-content;
        }

        .hook-text {
          color: #f1f5f9;
          font-size: 0.95rem;
          line-height: 1.5;
          margin: 0;
          font-weight: 500;
        }

        .hook-indicator {
          position: absolute;
          right: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: transparent;
          transition: background 0.2s ease;
        }

        .hook-card.selected .hook-indicator {
          background: #60a5fa;
        }

        .selected-hook-preview {
          background: rgba(96, 165, 250, 0.1);
          border: 2px solid rgba(96, 165, 250, 0.3);
          border-radius: 12px;
          padding: 1.5rem;
          margin-top: 1.5rem;
        }

        .selected-hook-preview h4 {
          color: #cbd5e1;
          font-size: 0.9rem;
          margin: 0 0 0.75rem 0;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .selected-hook-preview p {
          color: #f1f5f9;
          font-size: 1.1rem;
          margin: 0 0 1rem 0;
          font-weight: 600;
          line-height: 1.6;
        }

        .btn-copy {
          background: rgba(96, 165, 250, 0.2);
          color: #60a5fa;
          border: 1px solid rgba(96, 165, 250, 0.4);
          padding: 0.75rem 1.25rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.2s ease;
          width: fit-content;
        }

        .btn-copy:hover {
          background: rgba(96, 165, 250, 0.3);
          border-color: rgba(96, 165, 250, 0.6);
          transform: translateY(-2px);
        }

        @media (max-width: 768px) {
          .hooks-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default HookSelector;
