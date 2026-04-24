import React from 'react';
import { motion } from 'framer-motion';

const HookSelector = ({ hooks, bestHook, onSelect }) => {
  return (
    <div className="hooks-container">
      {hooks.map((hook, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className={`hook-card ${hook === bestHook ? 'best' : ''}`}
          onClick={() => onSelect(hook)}
        >
          {hook === bestHook && <span className="best-badge">⭐ Best Hook</span>}
          <p>{hook}</p>
        </motion.div>
      ))}

      <style jsx>{`
        .hooks-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1rem;
        }
        .hook-card {
          background: rgba(100, 116, 139, 0.05);
          border: 2px solid rgba(100, 116, 139, 0.2);
          border-radius: 12px;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
        }
        .hook-card:hover {
          border-color: #60a5fa;
          background: rgba(96, 165, 250, 0.1);
        }
        .hook-card.best {
          border-color: #34d399;
          background: rgba(52, 211, 153, 0.1);
        }
        .best-badge {
          position: absolute;
          top: -12px;
          left: 1rem;
          background: linear-gradient(135deg, #fbbf24, #f59e0b);
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .hook-card p { margin: 0; color: #f1f5f9; line-height: 1.6; }
      `}</style>
    </div>
  );
};

export default HookSelector;
