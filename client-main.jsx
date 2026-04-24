// client/pages/index.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import Head from 'next/head';
import GeneratorForm from '@/components/GeneratorForm';
import ContentCard from '@/components/ContentCard';
import HookSelector from '@/components/HookSelector';
import Analytics from '@/components/Analytics';
import Sidebar from '@/components/Sidebar';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from '@/components/Toast';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function Home() {
  const [activeTab, setActiveTab] = useState('generator');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [contentHistory, setContentHistory] = useState([]);
  const [selectedHooks, setSelectedHooks] = useState([]);
  const [toast, setToast] = useState(null);
  const [brands, setBrands] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [filterBrand, setFilterBrand] = useState('all');
  const [filterPlatform, setFilterPlatform] = useState('all');

  // Fetch brands
  useEffect(() => {
    fetchBrands();
    fetchContentHistory();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/brands`);
      setBrands(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch brands:', error);
      showToast('Failed to load brands', 'error');
    }
  };

  const fetchContentHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/content-history`, {
        params: {
          limit: 100
        }
      });
      setContentHistory(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleGenerate = async (formData) => {
    setIsGenerating(true);
    try {
      const response = await axios.post(`${API_BASE}/api/generate`, {
        brand: formData.brand,
        platform: formData.platform,
        postType: formData.postType,
        targetAudience: formData.targetAudience,
        productService: formData.productService,
        usp: formData.usp,
        briefDescription: formData.briefDescription
      });

      if (response.data.success) {
        setGeneratedContent(response.data.data);
        setSelectedHooks(response.data.data.hook_variations || []);
        showToast('Content generated successfully! 🎉');
        setActiveTab('content');
        
        // Refresh history
        setTimeout(fetchContentHistory, 1000);
      }
    } catch (error) {
      console.error('Generation failed:', error);
      showToast(error.response?.data?.error || 'Failed to generate content', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteContent = async (id) => {
    try {
      await axios.delete(`${API_BASE}/api/content/${id}`);
      setContentHistory(contentHistory.filter(item => item.id !== id));
      showToast('Content deleted successfully');
    } catch (error) {
      console.error('Delete failed:', error);
      showToast('Failed to delete content', 'error');
    }
  };

  const toggleSelectContent = (id) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === contentHistory.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(contentHistory.map(item => item.id)));
    }
  };

  const getFilteredHistory = () => {
    return contentHistory.filter(item => {
      const matchBrand = filterBrand === 'all' || item.brand === filterBrand;
      const matchPlatform = filterPlatform === 'all' || item.platform === filterPlatform;
      return matchBrand && matchPlatform;
    });
  };

  const filteredHistory = getFilteredHistory();

  return (
    <>
      <Head>
        <title>Marketing Content Generator | PropertyKlik</title>
        <meta name="description" content="Generate viral marketing content with AI-powered hooks and copy" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="dashboard-container">
        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Main Content */}
        <main className="main-content">
          {/* Header */}
          <motion.header
            className="header"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="header-inner">
              <div className="header-title">
                <h1>Marketing Content Generator</h1>
                <p className="subtitle">Create viral-worthy content with AI-powered hooks in seconds</p>
              </div>
              <div className="header-stats">
                <div className="stat-card">
                  <span className="stat-number">{contentHistory.length}</span>
                  <span className="stat-label">Content Created</span>
                </div>
                <div className="stat-card">
                  <span className="stat-number">{brands.length}</span>
                  <span className="stat-label">Brands</span>
                </div>
              </div>
            </div>
          </motion.header>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {/* Generator Tab */}
            {activeTab === 'generator' && (
              <motion.section
                key="generator"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="tab-content generator-section"
              >
                <div className="section-header">
                  <h2>Generate New Content</h2>
                  <p>Fill in the details below to generate high-converting marketing content</p>
                </div>
                <GeneratorForm
                  brands={brands}
                  isLoading={isGenerating}
                  onSubmit={handleGenerate}
                />
              </motion.section>
            )}

            {/* Content Tab */}
            {activeTab === 'content' && generatedContent && (
              <motion.section
                key="content"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="tab-content content-section"
              >
                <div className="section-header">
                  <h2>Generated Content</h2>
                  <button
                    className="btn-secondary"
                    onClick={() => setActiveTab('generator')}
                  >
                    Generate Another
                  </button>
                </div>

                {/* Hooks Section */}
                <motion.div
                  className="hooks-section"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <h3>🎯 Viral Hooks</h3>
                  <HookSelector
                    hooks={generatedContent.hook_variations || []}
                    bestHook={generatedContent.best_hook}
                    onSelect={(hook) => {
                      // Hook selection logic
                      showToast(`Selected: "${hook}"`);
                    }}
                  />
                </motion.div>

                {/* Content Preview */}
                <motion.div
                  className="content-preview"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <ContentCard content={generatedContent} />
                </motion.div>

                {/* Metrics */}
                <motion.div
                  className="metrics-grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="metric-card ctr">
                    <span className="metric-label">Est. CTR</span>
                    <span className="metric-value">
                      {(generatedContent.estimated_ctr * 100).toFixed(1)}%
                    </span>
                    <div className="metric-bar">
                      <div 
                        className="metric-fill"
                        style={{ width: `${(generatedContent.estimated_ctr * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="metric-card strength">
                    <span className="metric-label">Hook Strength</span>
                    <span className="metric-value">
                      {(generatedContent.hook_strength * 100).toFixed(0)}%
                    </span>
                    <div className="metric-bar">
                      <div 
                        className="metric-fill"
                        style={{ width: `${(generatedContent.hook_strength * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="metric-card conversion">
                    <span className="metric-label">Conversion Potential</span>
                    <span className="metric-value">
                      {(generatedContent.conversion_potential * 100).toFixed(0)}%
                    </span>
                    <div className="metric-bar">
                      <div 
                        className="metric-fill"
                        style={{ width: `${(generatedContent.conversion_potential * 100)}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              </motion.section>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <motion.section
                key="history"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="tab-content history-section"
              >
                <div className="section-header">
                  <h2>Content History</h2>
                  <div className="history-controls">
                    <select
                      className="filter-select"
                      value={filterBrand}
                      onChange={(e) => setFilterBrand(e.target.value)}
                    >
                      <option value="all">All Brands</option>
                      {brands.map(brand => (
                        <option key={brand.id} value={brand.name}>
                          {brand.name}
                        </option>
                      ))}
                    </select>
                    <select
                      className="filter-select"
                      value={filterPlatform}
                      onChange={(e) => setFilterPlatform(e.target.value)}
                    >
                      <option value="all">All Platforms</option>
                      <option value="Instagram">Instagram</option>
                      <option value="TikTok">TikTok</option>
                      <option value="Facebook">Facebook</option>
                    </select>
                    {selectedIds.size > 0 && (
                      <button className="btn-danger">
                        Delete Selected ({selectedIds.size})
                      </button>
                    )}
                  </div>
                </div>

                {/* Select All Checkbox */}
                {filteredHistory.length > 0 && (
                  <label className="select-all-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === filteredHistory.length && filteredHistory.length > 0}
                      onChange={handleSelectAll}
                    />
                    <span>Select All</span>
                  </label>
                )}

                {/* Content List */}
                <div className="content-list">
                  {filteredHistory.length > 0 ? (
                    <motion.div
                      className="content-grid"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ staggerChildren: 0.05 }}
                    >
                      {filteredHistory.map((item, index) => (
                        <motion.div
                          key={item.id}
                          className="history-item"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <label className="checkbox-wrapper">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(item.id)}
                              onChange={() => toggleSelectContent(item.id)}
                            />
                            <span className="checkbox-custom" />
                          </label>
                          <div className="history-content">
                            <div className="history-brand">
                              <span className="badge">{item.brand}</span>
                              <span className="platform-badge">{item.platform}</span>
                            </div>
                            <p className="history-hook">
                              {item.content_json?.best_hook || 'No hook'}
                            </p>
                            <div className="history-footer">
                              <span className="time">
                                {new Date(item.created_at).toLocaleDateString()}
                              </span>
                              <button
                                className="btn-delete"
                                onClick={() => handleDeleteContent(item.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <div className="empty-state">
                      <p>No content found</p>
                      <button
                        className="btn-primary"
                        onClick={() => setActiveTab('generator')}
                      >
                        Create Your First Content
                      </button>
                    </div>
                  )}
                </div>
              </motion.section>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <motion.section
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="tab-content analytics-section"
              >
                <Analytics
                  contentHistory={contentHistory}
                  selectedIds={selectedIds}
                />
              </motion.section>
            )}
          </AnimatePresence>

          {/* Loading Spinner */}
          {isGenerating && <LoadingSpinner />}
        </main>

        {/* Toast Notifications */}
        <AnimatePresence>
          {toast && (
            <Toast
              message={toast.message}
              type={toast.type}
              onClose={() => setToast(null)}
            />
          )}
        </AnimatePresence>

        <style jsx>{`
          .dashboard-container {
            display: flex;
            min-height: 100vh;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            color: #e2e8f0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
              'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
              sans-serif;
          }

          .main-content {
            flex: 1;
            overflow-y: auto;
            padding: 2rem;
            margin-left: ${sidebarOpen ? '280px' : '80px'};
            transition: margin-left 0.3s ease;
          }

          .header {
            margin-bottom: 3rem;
          }

          .header-inner {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 2rem;
            flex-wrap: wrap;
          }

          .header-title h1 {
            font-size: 2.5rem;
            font-weight: 800;
            margin: 0;
            background: linear-gradient(135deg, #60a5fa, #a78bfa);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            letter-spacing: -0.02em;
          }

          .subtitle {
            font-size: 1.1rem;
            color: #94a3b8;
            margin-top: 0.5rem;
          }

          .header-stats {
            display: flex;
            gap: 1rem;
          }

          .stat-card {
            background: rgba(100, 116, 139, 0.1);
            border: 1px solid rgba(100, 116, 139, 0.2);
            padding: 1.5rem;
            border-radius: 12px;
            text-align: center;
            backdrop-filter: blur(10px);
          }

          .stat-number {
            display: block;
            font-size: 2rem;
            font-weight: 700;
            color: #60a5fa;
          }

          .stat-label {
            display: block;
            font-size: 0.875rem;
            color: #94a3b8;
            margin-top: 0.5rem;
          }

          .tab-content {
            animation: fadeIn 0.3s ease;
          }

          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 2rem;
            flex-wrap: wrap;
            gap: 1rem;
          }

          .section-header h2 {
            font-size: 1.75rem;
            font-weight: 700;
            margin: 0;
            color: #f1f5f9;
          }

          .section-header p {
            color: #94a3b8;
            margin: 0.5rem 0 0 0;
            font-size: 0.95rem;
          }

          .hooks-section {
            background: rgba(100, 116, 139, 0.05);
            border: 1px solid rgba(100, 116, 139, 0.2);
            border-radius: 16px;
            padding: 2rem;
            margin-bottom: 2rem;
            backdrop-filter: blur(10px);
          }

          .hooks-section h3 {
            margin: 0 0 1.5rem 0;
            font-size: 1.25rem;
            color: #f1f5f9;
          }

          .content-preview {
            margin-bottom: 2rem;
          }

          .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1.5rem;
            margin-top: 2rem;
          }

          .metric-card {
            background: rgba(100, 116, 139, 0.05);
            border: 1px solid rgba(100, 116, 139, 0.2);
            border-radius: 12px;
            padding: 1.5rem;
            backdrop-filter: blur(10px);
          }

          .metric-label {
            display: block;
            font-size: 0.875rem;
            color: #94a3b8;
            margin-bottom: 0.75rem;
            font-weight: 600;
          }

          .metric-value {
            display: block;
            font-size: 1.75rem;
            font-weight: 700;
            margin-bottom: 1rem;
          }

          .metric-card.ctr .metric-value { color: #60a5fa; }
          .metric-card.strength .metric-value { color: #34d399; }
          .metric-card.conversion .metric-value { color: #f59e0b; }

          .metric-bar {
            height: 6px;
            background: rgba(100, 116, 139, 0.2);
            border-radius: 3px;
            overflow: hidden;
          }

          .metric-fill {
            height: 100%;
            border-radius: 3px;
            transition: width 0.6s ease;
          }

          .metric-card.ctr .metric-fill { background: #60a5fa; }
          .metric-card.strength .metric-fill { background: #34d399; }
          .metric-card.conversion .metric-fill { background: #f59e0b; }

          .generator-section {
            background: rgba(100, 116, 139, 0.05);
            border: 1px solid rgba(100, 116, 139, 0.2);
            border-radius: 16px;
            padding: 2.5rem;
            backdrop-filter: blur(10px);
          }

          .history-controls {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
          }

          .filter-select {
            padding: 0.75rem 1rem;
            background: rgba(100, 116, 139, 0.1);
            border: 1px solid rgba(100, 116, 139, 0.3);
            border-radius: 8px;
            color: #e2e8f0;
            font-size: 0.95rem;
            cursor: pointer;
            transition: all 0.2s ease;
          }

          .filter-select:hover {
            border-color: rgba(100, 116, 139, 0.5);
          }

          .select-all-checkbox {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-bottom: 1.5rem;
            cursor: pointer;
            font-size: 0.95rem;
            color: #cbd5e1;
          }

          .select-all-checkbox input[type="checkbox"] {
            width: 18px;
            height: 18px;
            cursor: pointer;
            accent-color: #60a5fa;
          }

          .content-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
            gap: 1.5rem;
          }

          .history-item {
            background: rgba(100, 116, 139, 0.05);
            border: 1px solid rgba(100, 116, 139, 0.2);
            border-radius: 12px;
            padding: 1.5rem;
            display: flex;
            gap: 1rem;
            transition: all 0.2s ease;
            backdrop-filter: blur(10px);
          }

          .history-item:hover {
            border-color: rgba(96, 165, 250, 0.4);
            background: rgba(96, 165, 250, 0.05);
          }

          .checkbox-wrapper {
            display: flex;
            align-items: center;
            cursor: pointer;
          }

          .checkbox-wrapper input[type="checkbox"] {
            width: 20px;
            height: 20px;
            cursor: pointer;
            accent-color: #60a5fa;
          }

          .history-content {
            flex: 1;
            min-width: 0;
          }

          .history-brand {
            display: flex;
            gap: 0.75rem;
            margin-bottom: 1rem;
          }

          .badge {
            display: inline-block;
            background: rgba(96, 165, 250, 0.2);
            color: #60a5fa;
            padding: 0.375rem 0.75rem;
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 600;
          }

          .platform-badge {
            display: inline-block;
            background: rgba(52, 211, 153, 0.2);
            color: #34d399;
            padding: 0.375rem 0.75rem;
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 600;
          }

          .history-hook {
            color: #f1f5f9;
            font-size: 0.95rem;
            line-height: 1.5;
            margin: 0 0 1rem 0;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }

          .history-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.85rem;
          }

          .time {
            color: #94a3b8;
          }

          .btn-delete {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
            border: 1px solid rgba(239, 68, 68, 0.3);
            padding: 0.375rem 0.75rem;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.85rem;
            transition: all 0.2s ease;
          }

          .btn-delete:hover {
            background: rgba(239, 68, 68, 0.2);
            border-color: rgba(239, 68, 68, 0.5);
          }

          .btn-secondary {
            background: rgba(100, 116, 139, 0.1);
            color: #cbd5e1;
            border: 1px solid rgba(100, 116, 139, 0.3);
            padding: 0.75rem 1.5rem;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.2s ease;
          }

          .btn-secondary:hover {
            background: rgba(100, 116, 139, 0.2);
            border-color: rgba(100, 116, 139, 0.5);
          }

          .btn-danger {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
            border: 1px solid rgba(239, 68, 68, 0.3);
            padding: 0.75rem 1.5rem;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.2s ease;
          }

          .btn-danger:hover {
            background: rgba(239, 68, 68, 0.2);
            border-color: rgba(239, 68, 68, 0.5);
          }

          .btn-primary {
            background: linear-gradient(135deg, #60a5fa, #3b82f6);
            color: white;
            border: none;
            padding: 1rem 2rem;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.2s ease;
          }

          .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 16px rgba(96, 165, 250, 0.3);
          }

          .empty-state {
            text-align: center;
            padding: 3rem;
          }

          .empty-state p {
            color: #94a3b8;
            margin-bottom: 1.5rem;
            font-size: 1rem;
          }

          @media (max-width: 768px) {
            .main-content {
              margin-left: 0;
              padding: 1rem;
            }

            .header-title h1 {
              font-size: 1.75rem;
            }

            .header-inner {
              flex-direction: column;
            }

            .content-grid {
              grid-template-columns: 1fr;
            }

            .metrics-grid {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
      </div>
    </>
  );
}
