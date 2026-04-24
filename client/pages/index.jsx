// client/pages/index.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import { useRouter } from 'next/router';
import GeneratorForm from '@/components/GeneratorForm';
import ContentCard from '@/components/ContentCard';
import HookSelector from '@/components/HookSelector';
import Analytics from '@/components/Analytics';
import Sidebar from '@/components/Sidebar';
import BrandManager from '@/components/BrandManager';
import DashboardHome from '@/components/DashboardHome';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from '@/components/Toast';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
axios.defaults.withCredentials = true;

const TAB_TITLES = {
  dashboard: 'Dashboard',
  generator: 'Generate Content',
  content: 'Generated Content',
  history: 'Content History',
  analytics: 'Analytics',
  brands: 'Brand Management',
  'ads-library': 'Ads Library'
};

export default function Home() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [contentHistory, setContentHistory] = useState([]);
  const [selectedHooks, setSelectedHooks] = useState([]);
  const [toast, setToast] = useState(null);
  const [brands, setBrands] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [filterBrand, setFilterBrand] = useState('all');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [viewContent, setViewContent] = useState(null);
  const [adsLibrary, setAdsLibrary] = useState([]);
  const [generatingImage, setGeneratingImage] = useState(null);
  const [generatingVideo, setGeneratingVideo] = useState(null);
  const [imageModal, setImageModal] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectMode, setSelectMode] = useState(null);
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/auth/session`, { withCredentials: true });
      if (response.data.authenticated) {
        setUser(response.data.user);
      } else {
        window.location.href = '/login';
      }
    } catch (error) {
      window.location.href = '/login';
    } finally {
      setAuthChecked(true);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API_BASE}/api/auth/logout`, {}, { withCredentials: true });
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchBrands();
      fetchContentHistory();
      fetchAdsLibrary();
    }
  }, [user]);

  const fetchBrands = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/brands`, { withCredentials: true });
      setBrands(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch brands:', error);
      showToast('Failed to load brands', 'error');
    }
  };

  const fetchContentHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/content-history`, { 
        withCredentials: true,
        params: { limit: 100 }
      });
      setContentHistory(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    }
  };

  const fetchAdsLibrary = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/ads-library`, { withCredentials: true });
      setAdsLibrary(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch ads library:', error);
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
        painPoint: formData.painPoint,
        goalKonten: formData.goalKonten,
        contentAngle: formData.contentAngle,
        tone: formData.tone,
        briefDescription: formData.briefDescription
      });

      if (response.data.success) {
        setGeneratedContent(response.data.data);
        setSelectedHooks(response.data.data.hook_variations || []);
        showToast('Content generated successfully');
        setActiveTab('content');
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

  const handleGenerateImage = async (contentItem, slidePrompt = null) => {
    const content = contentItem.content_json;
    let imagePrompt = slidePrompt || content?.angles?.[0]?.image_prompt || content?.slides?.[0]?.image_prompt || content?.image_prompt;
    
    if (!imagePrompt) {
      showToast('No image prompt available', 'error');
      return;
    }

    const brandData = brands.find(b => b.name === content?.brand);
    setGeneratingImage(contentItem.id);
    try {
      const response = await axios.post(`${API_BASE}/api/generate-image`, {
        contentId: contentItem.id,
        imagePrompt: imagePrompt,
        aspectRatio: content.aspect_ratio || '1:1',
        resolution: '4K',
        outputFormat: 'png'
      });

      if (response.data.success) {
        showToast('Image generation started');
        setTimeout(fetchAdsLibrary, 2000);
      }
    } catch (error) {
      console.error('Generate image failed:', error);
      showToast(error.response?.data?.error || 'Failed to generate image', 'error');
    } finally {
      setGeneratingImage(null);
    }
  };

  const handleGenerateVideo = async (contentItem, scenePrompt = null) => {
    const content = contentItem.content_json;
    const prompt = scenePrompt || content?.scenes?.[0]?.image_prompt || content?.scenes?.[0]?.visual_direction;
    
    console.log('=== Generate Video ===');
    console.log('contentId:', contentItem.id);
    console.log('prompt:', prompt);
    console.log('content structure:', content);
    
    if (!contentItem.id) {
      showToast('Invalid content ID', 'error');
      return;
    }
    
    if (!prompt) {
      showToast('No video prompt available', 'error');
      return;
    }

    const brandData = brands.find(b => b.name === content?.brand);
    setGeneratingVideo(contentItem.id);
    try {
      const response = await axios.post(`${API_BASE}/api/generate-video`, {
        contentId: contentItem.id,
        prompt: prompt,
        aspectRatio: content.aspect_ratio || '9:16',
        resolution: '1080p',
        watermark: brandData?.name || ''
      });

      console.log('Video response:', response.data);

      if (response.data.success) {
        showToast('Video generation started');
        setTimeout(fetchAdsLibrary, 2000);
      }
    } catch (error) {
      console.error('Generate video failed:', error.response?.data);
      showToast(error.response?.data?.error || 'Failed to generate video', 'error');
    } finally {
      setGeneratingVideo(null);
    }
  };

  const handleBulkGenerate = async () => {
    if (selectedItems.length === 0) {
      showToast('No items selected', 'error');
      return;
    }

    const items = selectedItems.map(item => {
      const content = item.content_json;
      if (item.post_type?.toLowerCase().includes('reel') || item.post_type?.toLowerCase().includes('story') || item.platform?.toLowerCase() === 'tiktok') {
        const prompt = content?.scenes?.[0]?.image_prompt || content?.scenes?.[0]?.visual_direction;
        return {
          contentId: item.id,
          type: 'video',
          prompt,
          aspectRatio: content.aspect_ratio || '9:16',
          resolution: '1080p'
        };
      } else {
        const imagePrompt = content?.angles?.[0]?.image_prompt || content?.slides?.[0]?.image_prompt || content?.image_prompt;
        return {
          contentId: item.id,
          type: 'image',
          prompt: imagePrompt,
          aspectRatio: content.aspect_ratio || '1:1',
          resolution: '4K'
        };
      }
    });

    try {
      const response = await axios.post(`${API_BASE}/api/generate-bulk`, { items });
      if (response.data.success) {
        showToast('Bulk generation started');
        setTimeout(fetchAdsLibrary, 2000);
        setSelectedItems([]);
      }
    } catch (error) {
      console.error('Bulk generate failed:', error);
      showToast(error.response?.data?.error || 'Failed to start bulk generation', 'error');
    }
  };

  const toggleSelectContent = (id) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === contentHistory.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(contentHistory.map(item => item.id)));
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
        <title>Marketing Content Generator</title>
        <meta name="description" content="Generate viral marketing content with AI-powered hooks" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="app-shell">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        <div className="main-wrap">
          {/* Top bar */}
          <header className="topbar">
            <div className="topbar-left">
              <span className="tab-icon">◐</span>
              <h1 className="topbar-title">{TAB_TITLES[activeTab] || 'Dashboard'}</h1>
            </div>
            <div className="topbar-right">
              <div className="user-info">
                <span className="user-name">{user?.name || user?.email}</span>
              </div>
              <button className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </header>

          {/* Main content */}
          <main className="main-content">
            {!authChecked ? (
              <div className="loading-auth">Checking authentication...</div>
            ) : !user ? null : (
            <>
            {/* Dashboard */}
            {activeTab === 'dashboard' && (
              <DashboardHome
                brands={brands}
                contentHistory={contentHistory}
                onGenerateClick={() => setActiveTab('generator')}
              />
            )}

            {/* Generator */}
            {activeTab === 'generator' && (
              <GeneratorForm
                brands={brands}
                isLoading={isGenerating}
                onSubmit={handleGenerate}
              />
            )}

            {/* Content */}
            {activeTab === 'content' && generatedContent && (
              <div className="panel-page">
                <div className="page-header">
                  <div>
                    <h2>Generated content</h2>
                    <p>Review your AI-generated marketing content</p>
                  </div>
                  <button className="btn-primary" onClick={() => setActiveTab('generator')}>
                    Generate another
                  </button>
                </div>

                <div className="panel">
                  <h3 className="panel-title">Viral hooks</h3>
                  <HookSelector
                    hooks={generatedContent.hook_variations || []}
                    bestHook={generatedContent.best_hook}
                    onSelect={(hook) => showToast(`Selected: "${hook}"`)}
                  />
                </div>

                <div className="panel">
                  <h3 className="panel-title">Content preview</h3>
                  <ContentCard content={generatedContent} />
                </div>

                <div className="metrics-grid">
                  <div className="metric-card">
                    <span className="metric-label">Estimated CTR</span>
                    <span className="metric-value">{(generatedContent.estimated_ctr * 100).toFixed(1)}%</span>
                    <div className="metric-bar">
                      <div className="metric-fill purple" style={{ width: `${generatedContent.estimated_ctr * 100}%` }} />
                    </div>
                  </div>
                  <div className="metric-card">
                    <span className="metric-label">Hook strength</span>
                    <span className="metric-value">{(generatedContent.hook_strength * 100).toFixed(0)}%</span>
                    <div className="metric-bar">
                      <div className="metric-fill green" style={{ width: `${generatedContent.hook_strength * 100}%` }} />
                    </div>
                  </div>
                  <div className="metric-card">
                    <span className="metric-label">Conversion potential</span>
                    <span className="metric-value">{(generatedContent.conversion_potential * 100).toFixed(0)}%</span>
                    <div className="metric-bar">
                      <div className="metric-fill orange" style={{ width: `${generatedContent.conversion_potential * 100}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* History */}
            {activeTab === 'history' && (
              <div className="panel-page">
                <div className="page-header">
                  <div>
                    <h2>Content history</h2>
                    <p>All your previously generated content</p>
                  </div>
                  <div className="header-actions">
                    <div className="filter-row">
                      <select className="filter-select" value={filterBrand} onChange={(e) => setFilterBrand(e.target.value)}>
                        <option value="all">All brands</option>
                        {brands.map(brand => (
                          <option key={brand.id} value={brand.name}>{brand.name}</option>
                        ))}
                      </select>
                      <select className="filter-select" value={filterPlatform} onChange={(e) => setFilterPlatform(e.target.value)}>
                        <option value="all">All platforms</option>
                        <option value="Instagram">Instagram</option>
                        <option value="TikTok">TikTok</option>
                        <option value="Facebook">Facebook</option>
                      </select>
                    </div>
                    {selectedItems.length > 0 && (
                      <button className="btn-bulk-generate" onClick={handleBulkGenerate}>
                        Generate ({selectedItems.length})
                      </button>
                    )}
                  </div>
                </div>

                {filteredHistory.length > 0 ? (
                  <div className="panel">
                    <table className="history-table">
                      <thead>
                        <tr>
                          <th className="col-checkbox">
                            <input
                              type="checkbox"
                              checked={selectedItems.length === filteredHistory.length && filteredHistory.length > 0}
                              onChange={() => {
                                if (selectedItems.length === filteredHistory.length) {
                                  setSelectedItems([]);
                                } else {
                                  setSelectedItems([...filteredHistory]);
                                }
                              }}
                            />
                          </th>
                          <th>Brand</th>
                          <th>Platform</th>
                          <th>Type</th>
                          <th>Content</th>
                          <th>Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredHistory.map((item) => {
                          const content = item.content_json;
                          const isVideoContent = item.post_type?.toLowerCase().includes('reel') || 
                                                 item.post_type?.toLowerCase().includes('story') || 
                                                 item.platform?.toLowerCase() === 'tiktok' ||
                                                 item.post_type?.toLowerCase().includes('video');
                          const isCarousel = item.post_type?.toLowerCase().includes('carousel');
                          
                          const hasImagePrompt = content?.angles?.[0]?.image_prompt || 
                                                 content?.slides?.[0]?.image_prompt || 
                                                 content?.scenes?.[0]?.image_prompt ||
                                                 content?.image_prompt ||
                                                 content?.best_image_prompt;
                          
                          const isSelected = selectedItems.some(s => s.id === item.id);

                          return (
                            <tr key={item.id} className={isSelected ? 'selected' : ''}>
                              <td className="col-checkbox">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => {
                                    if (isSelected) {
                                      setSelectedItems(selectedItems.filter(s => s.id !== item.id));
                                    } else {
                                      setSelectedItems([...selectedItems, item]);
                                    }
                                  }}
                                />
                              </td>
                              <td><span className="tag tag-brand">{item.brand}</span></td>
                              <td><span className="tag tag-platform">{item.platform}</span></td>
                              <td><span className="tag tag-type">{item.post_type}</span></td>
                              <td className="col-content">
                                <p className="content-hook">{content?.best_hook || content?.headline || 'No hook'}</p>
                                {isVideoContent && content?.scenes?.length > 0 && (
                                  <span className="scene-count">{content.scenes.length} scenes</span>
                                )}
                                {isCarousel && content?.slides?.length > 0 && (
                                  <span className="scene-count">{content.slides.length} slides</span>
                                )}
                              </td>
                              <td className="col-date">{new Date(item.created_at).toLocaleDateString()}</td>
                              <td className="col-actions">
                                <button className="btn-view" onClick={() => setViewContent({...content, itemId: item.id, isCarousel, isVideoContent, contentType: item.post_type})}>
                                  View
                                </button>
                                <button className="btn-delete" onClick={() => handleDeleteContent(item.id)}>
                                  Del
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="panel empty-state">
                    <p>No content found</p>
                    <button className="btn-primary" onClick={() => setActiveTab('generator')}>
                      Create your first content
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Analytics */}
            {activeTab === 'analytics' && (
              <div className="panel-page">
                <Analytics contentHistory={contentHistory} selectedIds={selectedIds} />
              </div>
            )}

            {/* Brands */}
            {activeTab === 'brands' && (
              <div className="panel-page">
                <BrandManager />
              </div>
            )}

            {/* Ads Library */}
            {activeTab === 'ads-library' && (
              <div className="panel-page">
                <div className="page-header">
                  <div>
                    <h2>Ads Library</h2>
                    <p>Generated images from your content</p>
                  </div>
                </div>

                {adsLibrary.length > 0 ? (
                  <div className="ads-grid">
                    {adsLibrary.map((ad) => (
                      <div key={ad.id} className="ad-card">
                        <div className="ad-image">
                          {ad.generated_image_url ? (
                            <img src={ad.generated_image_url} alt="Generated" />
                          ) : ad.status === 'pending' ? (
                            <div className="ad-loading">
                              <div className="spinner" />
                              <span>Generating...</span>
                            </div>
                          ) : ad.status === 'failed' ? (
                            <div className="ad-error">
                              <span>Generation Failed</span>
                              <small>{ad.error_message}</small>
                            </div>
                          ) : (
                            <div className="ad-placeholder">No Image</div>
                          )}
                        </div>
                        <div className="ad-info">
                          <div className="ad-tags">
                            <span className="tag tag-brand">{ad.brand}</span>
                            <span className="tag tag-platform">{ad.platform}</span>
                            <span className={`tag tag-status ${ad.status}`}>{ad.status}</span>
                          </div>
                          <p className="ad-prompt">{ad.image_prompt?.substring(0, 80)}...</p>
                          <div className="ad-meta">
                            <span>{new Date(ad.created_at).toLocaleDateString()}</span>
                            {ad.task_id && <span>Task: {ad.task_id.substring(0, 20)}...</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="panel empty-state">
                    <p>No generated images yet</p>
                    <p className="empty-hint">Generate content with image prompts and click "Generate Image" to create visuals</p>
                  </div>
                )}
              </div>
            )}

            {isGenerating && <LoadingSpinner />}

            {viewContent && (
              <div className="modal-overlay" onClick={() => setViewContent(null)}>
                <div className="modal-content view-modal" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h2>{viewContent.brand} - {viewContent.platform}</h2>
                    <button className="modal-close" onClick={() => setViewContent(null)}>✕</button>
                  </div>
                  <ContentCard content={viewContent} />
                  {viewContent.angles && viewContent.angles.length > 0 && (
                    <div className="modal-angles">
                      <h4>Creative Angles</h4>
                      <div className="angles-list">
                        {viewContent.angles.map((angle, idx) => (
                          <div key={idx} className="angle-item">
                            <div className="angle-header">
                              <span className="angle-num">{angle.angle_name}</span>
                              <span className="angle-hook">{angle.hook}</span>
                            </div>
                            {angle.image_prompt && (
                              <div className="angle-prompt-box">
                                <span className="prompt-label">Image Prompt:</span>
                                <p className="prompt-text">{angle.image_prompt}</p>
                                <button 
                                  className="btn-generate-image"
                                  onClick={() => handleGenerateImage({ id: viewContent.itemId, content_json: { ...viewContent, image_prompt: angle.image_prompt, aspect_ratio: viewContent.aspect_ratio } })}
                                  disabled={generatingImage === viewContent.itemId}
                                >
                                  {generatingImage === viewContent.itemId ? 'Generating...' : 'Generate Image'}
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {viewContent.isCarousel && viewContent.slides && (
                    <div className="modal-slides">
                      <h4>Carousel Slides</h4>
                      <div className="slides-list">
                        {viewContent.slides.map((slide, idx) => (
                          <div key={idx} className="slide-item">
                            <div className="slide-header">
                              <span className="slide-num">Slide {idx + 1}</span>
                              <span className="slide-headline">{slide.headline}</span>
                            </div>
                            {slide.image_prompt && (
                              <div className="slide-prompt-box">
                                <span className="prompt-label">Image Prompt:</span>
                                <p className="prompt-text">{slide.image_prompt}</p>
                                <button 
                                  className="btn-generate-image"
                                  onClick={() => handleGenerateImage({ id: viewContent.itemId, content_json: { ...viewContent, image_prompt: slide.image_prompt, aspect_ratio: viewContent.aspect_ratio } })}
                                  disabled={generatingImage === viewContent.itemId}
                                >
                                  {generatingImage === viewContent.itemId ? 'Generating...' : 'Generate Image'}
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {viewContent.isVideoContent && viewContent.scenes && (
                    <div className="modal-scenes">
                      <h4>Video Scenes</h4>
                      <div className="scenes-list">
                        {viewContent.scenes.map((scene, idx) => (
                          <div key={idx} className="scene-item">
                            <div className="scene-header">
                              <span className="scene-num">Scene {idx + 1}</span>
                              <span className="scene-hook">{scene.hook_text}</span>
                            </div>
                            {(scene.image_prompt || scene.visual_direction) && (
                              <div className="scene-prompt-box">
                                <span className="prompt-label">Video Prompt:</span>
                                <p className="prompt-text">{scene.image_prompt || scene.visual_direction}</p>
                                <button 
                                  className="btn-generate-video"
                                  onClick={() => handleGenerateVideo({ id: viewContent.itemId, content_json: { ...viewContent, scenes: [scene] } })}
                                  disabled={generatingVideo === viewContent.itemId}
                                >
                                  {generatingVideo === viewContent.itemId ? 'Generating...' : 'Generate Video'}
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {viewContent.isVideoContent && viewContent.slides && !viewContent.scenes && (
                    <div className="modal-scenes">
                      <h4>Story Slides</h4>
                      <div className="scenes-list">
                        {viewContent.slides.map((slide, idx) => (
                          <div key={idx} className="scene-item">
                            <div className="scene-header">
                              <span className="scene-num">Slide {idx + 1}</span>
                              <span className="scene-hook">{slide.headline}</span>
                            </div>
                            {(slide.image_prompt || slide.visual_direction) && (
                              <div className="scene-prompt-box">
                                <span className="prompt-label">Video Prompt:</span>
                                <p className="prompt-text">{slide.image_prompt || slide.visual_direction}</p>
                                <button 
                                  className="btn-generate-video"
                                  onClick={() => handleGenerateVideo({ id: viewContent.itemId, content_json: { ...viewContent, scenes: [{ image_prompt: slide.image_prompt || slide.visual_direction }] } })}
                                  disabled={generatingVideo === viewContent.itemId}
                                >
                                  {generatingVideo === viewContent.itemId ? 'Generating...' : 'Generate Video'}
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="modal-metrics">
                    <div className="metric-item">
                      <span className="metric-label">CTR</span>
                      <span className="metric-value">{(viewContent.estimated_ctr * 100).toFixed(1)}%</span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">Hook Strength</span>
                      <span className="metric-value">{(viewContent.hook_strength * 100).toFixed(0)}%</span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-label">Conversion</span>
                      <span className="metric-value">{(viewContent.conversion_potential * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            </>
            )}
          </main>
        </div>

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        <style jsx global>{`
          html, body {
            background: #f8f9fc;
            color: #111827;
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
            -webkit-font-smoothing: antialiased;
          }

          * {
            box-sizing: border-box;
          }
        `}</style>

        <style jsx>{`
          .app-shell {
            display: grid;
            grid-template-columns: 240px 1fr;
            min-height: 100vh;
            background: #f8f9fc;
          }

          .main-wrap {
            display: flex;
            flex-direction: column;
            min-width: 0;
          }

          /* Topbar */
          .topbar {
            background: #ffffff;
            border-bottom: 1px solid #e5e7eb;
            padding: 0.85rem 2rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: sticky;
            top: 0;
            z-index: 10;
          }

          .topbar-left {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          .tab-icon {
            color: #6e54d6;
            font-size: 1.1rem;
          }

          .topbar-title {
            margin: 0;
            font-size: 1rem;
            font-weight: 600;
            color: #111827;
          }

          .topbar-right {
            display: flex;
            gap: 0.75rem;
            align-items: center;
          }

          .user-info {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding-right: 0.75rem;
            border-right: 1px solid #e5e7eb;
          }

          .user-name {
            font-size: 0.85rem;
            font-weight: 500;
            color: #374151;
          }

          .btn-logout {
            background: transparent;
            color: #6b7280;
            border: 1px solid #e5e7eb;
            padding: 0.4rem 0.85rem;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.8rem;
            font-weight: 500;
            transition: all 0.15s ease;
            font-family: inherit;
          }

          .btn-logout:hover {
            background: #fef2f2;
            color: #dc2626;
            border-color: #fecaca;
          }

          .icon-btn {
            width: 36px;
            height: 36px;
            border: 1px solid #e5e7eb;
            background: #ffffff;
            border-radius: 8px;
            cursor: pointer;
            color: #6b7280;
            font-size: 0.95rem;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.15s ease;
          }

          .icon-btn:hover {
            background: #f9fafb;
            color: #111827;
          }

          /* Main content */
          .main-content {
            padding: 2rem;
            flex: 1;
          }

          /* Panel page wrapper */
          .panel-page {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
            max-width: 1100px;
          }

          .page-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 1rem;
            flex-wrap: wrap;
          }

          .page-header h2 {
            margin: 0 0 0.25rem 0;
            font-size: 1.35rem;
            font-weight: 700;
            color: #111827;
            letter-spacing: -0.02em;
          }

          .page-header p {
            margin: 0;
            color: #6b7280;
            font-size: 0.85rem;
          }

          /* Panels */
          .panel {
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 1.5rem;
          }

          .panel-title {
            margin: 0 0 1rem 0;
            font-size: 0.95rem;
            font-weight: 700;
            color: #111827;
          }

          /* Buttons */
          .btn-primary {
            background: #6e54d6;
            color: white;
            border: none;
            padding: 0.65rem 1.2rem;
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

          .btn-delete {
            background: transparent;
            color: #dc2626;
            border: 1px solid #fecaca;
            padding: 0.4rem 0.75rem;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.8rem;
            font-weight: 500;
            transition: all 0.15s ease;
            font-family: inherit;
          }

          .btn-delete:hover {
            background: #fef2f2;
          }

.btn-view {
            background: transparent;
            color: #6e54d6;
            border: 1px solid #ddd6fe;
            padding: 0.4rem 0.75rem;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.8rem;
            font-weight: 500;
            transition: all 0.15s ease;
            font-family: inherit;
          }

          .btn-view:hover {
            background: #f3f0ff;
          }

          .btn-generate-image {
            background: #10b981;
            color: white;
            border: none;
            padding: 0.4rem 0.75rem;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.8rem;
            font-weight: 500;
            transition: all 0.15s ease;
            font-family: inherit;
          }

          .btn-generate-image:hover {
            background: #059669;
          }

          .btn-generate-image:disabled {
            background: #9ca3af;
            cursor: not-allowed;
          }

          .btn-delete:hover {
            background: #fef2f2;
          }

          .btn-view:hover {
            background: #f3f0ff;
          }

          /* Modal */
          .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(17, 24, 39, 0.4);
            z-index: 100;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem;
            animation: fadeIn 0.2s ease;
          }

          .modal-content {
            background: #ffffff;
            border-radius: 16px;
            max-width: 700px;
            width: 100%;
            max-height: 90vh;
            overflow-y: auto;
            padding: 2rem;
            animation: slideUp 0.25s ease;
          }

          .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
          }

          .modal-header h2 {
            margin: 0;
            color: #111827;
            font-size: 1.1rem;
          }

          .modal-close {
            background: transparent;
            border: none;
            color: #6b7280;
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0.25rem;
          }

          .modal-close:hover {
            color: #111827;
          }

          .modal-metrics {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
            margin-top: 1.5rem;
            padding-top: 1.5rem;
            border-top: 1px solid #e5e7eb;
          }

          .metric-item {
            text-align: center;
            padding: 1rem;
            background: #f9fafb;
            border-radius: 8px;
          }

          .metric-item .metric-label {
            display: block;
            font-size: 0.75rem;
            color: #6b7280;
            margin-bottom: 0.25rem;
          }

          .metric-item .metric-value {
            display: block;
            font-size: 1.25rem;
            font-weight: 700;
            color: #111827;
          }

          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes slideUp {
            from { transform: translateY(20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }

          /* Filters */
          .filter-row {
            display: flex;
            gap: 0.75rem;
          }

          .filter-select {
            padding: 0.55rem 0.85rem;
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            color: #374151;
            font-size: 0.85rem;
            cursor: pointer;
            font-family: inherit;
          }

          .filter-select:focus {
            outline: none;
            border-color: #6e54d6;
            box-shadow: 0 0 0 3px rgba(110, 84, 214, 0.1);
          }

          /* Metrics */
          .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 1rem;
          }

          .metric-card {
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 1.25rem;
          }

          .metric-label {
            display: block;
            font-size: 0.8rem;
            color: #6b7280;
            margin-bottom: 0.5rem;
            font-weight: 500;
          }

          .metric-value {
            display: block;
            font-size: 1.5rem;
            font-weight: 700;
            color: #111827;
            margin-bottom: 0.75rem;
          }

          .metric-bar {
            height: 6px;
            background: #f3f4f6;
            border-radius: 3px;
            overflow: hidden;
          }

          .metric-fill {
            height: 100%;
            border-radius: 3px;
            transition: width 0.6s ease;
          }

          .metric-fill.purple { background: #6e54d6; }
          .metric-fill.green { background: #10b981; }
          .metric-fill.orange { background: #f59e0b; }

          /* History */
          .select-all {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding-bottom: 1rem;
            margin-bottom: 1rem;
            border-bottom: 1px solid #f3f4f6;
            font-size: 0.85rem;
            color: #6b7280;
            cursor: pointer;
          }

          .select-all input[type="checkbox"] {
            accent-color: #6e54d6;
          }

          .history-list {
            display: flex;
            flex-direction: column;
          }

          .history-row {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 0.85rem 0;
            border-bottom: 1px solid #f3f4f6;
          }

          .history-row:last-child {
            border-bottom: none;
          }

          .history-row input[type="checkbox"] {
            accent-color: #6e54d6;
          }

          .history-main {
            flex: 1;
            min-width: 0;
          }

          .history-tags {
            display: flex;
            gap: 0.5rem;
            margin-bottom: 0.4rem;
          }

          .tag {
            padding: 0.2rem 0.6rem;
            border-radius: 6px;
            font-size: 0.72rem;
            font-weight: 600;
          }

          .tag-brand {
            background: #f3f0ff;
            color: #6e54d6;
          }

          .tag-platform {
            background: #ecfdf5;
            color: #047857;
          }

          .tag-type {
            background: #fef3c7;
            color: #d97706;
          }

          .history-hook {
            margin: 0;
            color: #374151;
            font-size: 0.9rem;
            line-height: 1.4;
            overflow: hidden;
            text-overflow: ellipsis;
            display: -webkit-box;
            -webkit-line-clamp: 1;
            -webkit-box-orient: vertical;
          }

          .history-actions {
            display: flex;
            align-items: center;
            gap: 0.85rem;
            flex-shrink: 0;
          }

.history-date {
            color: #9ca3af;
            font-size: 0.8rem;
          }

          @media (max-width: 900px) {
            .app-shell {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 640px) {
            .topbar, .main-content {
              padding: 1rem;
            }
          }

          /* Ads Grid */
          .ads-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
            gap: 1.5rem;
          }

          .ad-card {
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            overflow: hidden;
          }

          .ad-image {
            height: 200px;
            background: #f3f4f6;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .ad-image img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .ad-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 0.5rem;
            color: #6b7280;
          }

          .spinner {
            width: 32px;
            height: 32px;
            border: 3px solid #e5e7eb;
            border-top-color: #6e54d6;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            to { transform: rotate(360deg); }
          }

          .ad-error {
            padding: 1rem;
            text-align: center;
            color: #dc2626;
          }

          .ad-error small {
            display: block;
            color: #6b7280;
            margin-top: 0.5rem;
            font-size: 0.75rem;
          }

          .ad-placeholder {
            color: #9ca3af;
            font-size: 0.85rem;
          }

          .ad-info {
            padding: 1rem;
          }

          .ad-tags {
            display: flex;
            gap: 0.5rem;
            margin-bottom: 0.75rem;
            flex-wrap: wrap;
          }

          .tag-status {
            background: #fef3c7;
            color: #d97706;
          }

          .tag-status.completed {
            background: #ecfdf5;
            color: #047857;
          }

          .tag-status.failed {
            background: #fef2f2;
            color: #dc2626;
          }

          .tag-status.pending {
            background: #fef3c7;
            color: #d97706;
          }

          .ad-prompt {
            margin: 0 0 0.75rem 0;
            font-size: 0.8rem;
            color: #6b7280;
            line-height: 1.4;
          }

          .ad-meta {
            display: flex;
            justify-content: space-between;
            font-size: 0.75rem;
            color: #9ca3af;
          }

          .empty-hint {
            font-size: 0.85rem;
            color: #9ca3af;
            max-width: 400px;
          }

          .header-actions {
            display: flex;
            gap: 1rem;
            align-items: center;
          }

          .btn-bulk-generate {
            background: #6e54d6;
            color: white;
            border: none;
            padding: 0.55rem 1rem;
            border-radius: 8px;
            font-weight: 600;
            font-size: 0.85rem;
            cursor: pointer;
            transition: background 0.15s ease;
            font-family: inherit;
          }

          .btn-bulk-generate:hover {
            background: #5b44bd;
          }

          .history-table {
            width: 100%;
            border-collapse: collapse;
          }

          .history-table th {
            text-align: left;
            padding: 0.75rem 1rem;
            font-size: 0.75rem;
            font-weight: 600;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            border-bottom: 2px solid #e5e7eb;
          }

          .history-table td {
            padding: 0.85rem 1rem;
            border-bottom: 1px solid #f3f4f6;
            vertical-align: middle;
          }

          .history-table tr:hover {
            background: #f9fafb;
          }

          .history-table tr.selected {
            background: #f3f0ff;
          }

          .col-checkbox {
            width: 40px;
          }

          .col-checkbox input[type="checkbox"] {
            accent-color: #6e54d6;
          }

          .col-content {
            max-width: 300px;
          }

          .content-hook {
            margin: 0 0 0.25rem 0;
            font-size: 0.85rem;
            color: #374151;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .scene-count {
            font-size: 0.7rem;
            color: #6b7280;
            background: #f3f4f6;
            padding: 0.15rem 0.5rem;
            border-radius: 4px;
          }

          .col-date {
            font-size: 0.8rem;
            color: #9ca3af;
            white-space: nowrap;
          }

          .col-actions {
            display: flex;
            gap: 0.5rem;
            align-items: center;
          }

          .btn-generate-video {
            background: #3b82f6;
            color: white;
            border: none;
            padding: 0.4rem 0.75rem;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.8rem;
            font-weight: 500;
            transition: all 0.15s ease;
            font-family: inherit;
          }

          .btn-generate-video:hover {
            background: #2563eb;
          }

          .btn-generate-video:disabled {
            background: #9ca3af;
            cursor: not-allowed;
          }

          .view-modal {
            max-width: 900px;
          }

          .modal-slides, .modal-scenes {
            margin-top: 1.5rem;
            padding-top: 1.5rem;
            border-top: 1px solid #e5e7eb;
          }

          .modal-slides h4, .modal-scenes h4 {
            margin: 0 0 1rem 0;
            font-size: 0.9rem;
            font-weight: 600;
            color: #374151;
          }

          .slides-list, .scenes-list {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            max-height: 250px;
            overflow-y: auto;
          }

          .slide-item, .scene-item {
            display: flex;
            gap: 1rem;
            padding: 0.75rem;
            background: #f9fafb;
            border-radius: 8px;
            font-size: 0.85rem;
          }

          .slide-num, .scene-num {
            font-weight: 600;
            color: #6e54d6;
            min-width: 60px;
          }

          .slide-info, .scene-info {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
            flex: 1;
            min-width: 0;
          }

          .slide-headline, .scene-hook {
            color: #374151;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .slide-prompt, .scene-prompt {
            font-size: 0.7rem;
            color: #9ca3af;
            font-style: italic;
          }

          .slide-actions, .scene-actions, .angle-actions {
            display: flex;
            gap: 0.5rem;
            flex-shrink: 0;
          }

          .modal-angles {
            margin-top: 1.5rem;
            padding-top: 1.5rem;
            border-top: 1px solid #e5e7eb;
          }

          .modal-angles h4 {
            margin: 0 0 1rem 0;
            font-size: 0.9rem;
            font-weight: 600;
            color: #374151;
          }

          .angles-list {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            max-height: 250px;
            overflow-y: auto;
          }

          .angle-item {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            padding: 0.75rem;
            background: #f9fafb;
            border-radius: 8px;
            font-size: 0.85rem;
          }

          .angle-header, .slide-header, .scene-header {
            display: flex;
            gap: 0.75rem;
            align-items: center;
          }

          .angle-num {
            font-weight: 600;
            color: #6e54d6;
            font-size: 0.75rem;
            text-transform: uppercase;
            min-width: 80px;
          }

          .angle-hook, .slide-headline, .scene-hook {
            color: #374151;
            flex: 1;
          }

          .angle-prompt-box, .slide-prompt-box, .scene-prompt-box {
            background: #fff;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 0.75rem;
            margin-top: 0.25rem;
          }

          .prompt-label {
            font-size: 0.7rem;
            font-weight: 600;
            color: #6b7280;
            text-transform: uppercase;
            display: block;
            margin-bottom: 0.5rem;
          }

          .prompt-text {
            margin: 0 0 0.75rem 0;
            font-size: 0.8rem;
            color: #374151;
            line-height: 1.5;
            max-height: 100px;
            overflow-y: auto;
          }

          .slide-item, .scene-item {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            padding: 0.75rem;
            background: #f9fafb;
            border-radius: 8px;
            font-size: 0.85rem;
          }

          .slide-header, .scene-header {
            display: flex;
            gap: 0.75rem;
            align-items: center;
          }

          .slide-num, .scene-num {
            font-weight: 600;
            color: #6e54d6;
            min-width: 60px;
          }

          .slide-headline, .scene-hook {
            color: #374151;
            flex: 1;
          }

          .slide-prompt-box, .scene-prompt-box {
            background: #fff;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 0.75rem;
            margin-top: 0.25rem;
          }

          .scene-prompt-box .prompt-text {
            max-height: 80px;
          }

          .loading-auth {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 400px;
            color: #6b7280;
            font-size: 1rem;
          }
        `}</style>
      </div>
    </>
  );
}
