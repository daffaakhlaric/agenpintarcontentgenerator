import React, { useState } from 'react';

const ContentCard = ({ content }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const isCarousel = content.slides && content.slides.length > 0;
  const isReels = content.scenes && content.scenes.length > 0;
  const isStory = content.post_type?.toLowerCase().includes('story') && content.slides?.length > 0;

  const nextSlide = () => {
    const totalSlides = isCarousel || isStory ? content.slides.length : content.scenes.length;
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  // Get total items and current item based on content type
  const getTotalItems = () => {
    if (isCarousel || isStory) return content.slides.length;
    if (isReels) return content.scenes.length;
    return 0;
  };

  const getCurrentItem = () => {
    if (isCarousel || isStory) return content.slides[currentSlide];
    if (isReels) return content.scenes[currentSlide];
    return null;
  };

  const renderCarouselOrStory = () => {
    const item = getCurrentItem();
    const total = getTotalItems();

    return (
      <>
        <div className="card-section">
          <div className="carousel-header">
            <h4>
              {isReels ? '🎬 Scenes' : isStory ? '📱 Story Slides' : '🎠 Slides'} ({total})
            </h4>
            <span className="slide-counter">Slide {currentSlide + 1} / {total}</span>
          </div>
          
          <div style={{display:'flex',alignItems:'stretch',border:'1px solid #e5e7eb',borderRadius:'8px',overflow:'hidden',height:'80px',background:'#fff'}}>
            <button onClick={prevSlide} disabled={currentSlide === 0} style={{width:'32px',minWidth:'32px',border:'none',borderRight:'1px solid #e5e7eb',background:'#fafafa',cursor:currentSlide===0?'not-allowed':'pointer',color:'#999',fontSize:'12px',display:'flex',alignItems:'center',justifyContent:'center',opacity:currentSlide===0?0.3:1}}>◀</button>
            <div style={{flex:1,minWidth:0,padding:'8px 12px',overflow:'hidden',display:'flex',flexDirection:'column',justifyContent:'center',gap:'2px'}}>
              {isReels ? (
                <div style={{display:'flex',gap:'6px',marginBottom:'4px',flexWrap:'wrap'}}>
                  <span style={{background:'#fce7f3',color:'#be185d',fontSize:'11px',fontWeight:700,padding:'2px 6px',borderRadius:'3px'}}>Scene {item.scene}</span>
                  <span style={{background:'#e0e7ff',color:'#4338ca',fontSize:'11px',padding:'2px 6px',borderRadius:'3px'}}>{item.duration}</span>
                </div>
              ) : null}
              <p style={{margin:0,fontSize:'13px',fontWeight:600,color:'#111827',lineHeight:1.3,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{isReels ? item.hook_text : item.headline}</p>
              <p style={{margin:0,fontSize:'11px',color:'#6b7280',lineHeight:1.3,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{isReels ? `On screen: ${item.on_screen_text}` : item.sub_text}</p>
            </div>
            <button onClick={nextSlide} disabled={currentSlide === total - 1} style={{width:'32px',minWidth:'32px',border:'none',borderLeft:'1px solid #e5e7eb',background:'#fafafa',cursor:currentSlide===total-1?'not-allowed':'pointer',color:'#999',fontSize:'12px',display:'flex',alignItems:'center',justifyContent:'center',opacity:currentSlide===total-1?0.3:1}}>▶</button>
          </div>
          <div style={{display:'flex',justifyContent:'center',gap:'4px',marginTop:'6px'}}>
            {Array.from({length: total}, (_, idx) => (
              <button key={idx} onClick={() => setCurrentSlide(idx)} style={{width:'6px',height:'6px',borderRadius:'50%',background:idx===currentSlide?'#6e54d6':'#e5e7eb',border:'none',cursor:'pointer',padding:0,transform:idx===currentSlide?'scale(1.25)':'scale(1)',transition:'all 0.15s'}}/>
            ))}
          </div>
          <div style={{background:'#f9fafb',border:'1px solid #e5e7eb',borderRadius:'4px',padding:'4px 8px',marginTop:'6px',fontSize:'11px',color:'#666',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
            <span style={{color:'#999',fontWeight:600}}>Prompt:</span> {item.image_prompt}
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="content-card">
      <div className="card-header">
        <div className="header-left">
          <h3>{content.platform} - {content.post_type}</h3>
          {content.best_angle && (
            <span className="angle-tag" data-angle={content.best_angle.toLowerCase().replace(' ', '-')}>
              {content.best_angle}
            </span>
          )}
          {isCarousel && <span className="type-badge carousel">Carousel</span>}
          {isReels && <span className="type-badge reels">Reels</span>}
          {isStory && <span className="type-badge story">Story</span>}
        </div>
        <span className="aspect-ratio">{content.aspect_ratio}</span>
      </div>

      {/* Carousel/Reels/Story Slides Viewer */}
      {(isCarousel || isReels || isStory) && renderCarouselOrStory()}

      {/* Caption for all types */}
      {(content.caption || content.angles?.[0]?.caption) && (
        <div className="card-section">
          <h4>📝 Caption</h4>
          <p className="caption-text">{content.caption || content.angles?.[0]?.caption}</p>
        </div>
      )}

      {/* Non-Carousel/Reels Content - Basic Info */}
      {!isCarousel && !isReels && !isStory && (
        <>
          <div className="card-section">
            <h4>📌 Best Hook</h4>
            <p className="best-hook">{content.best_hook || content.headline}</p>
          </div>

          {content.headline && content.best_hook && (
            <div className="card-section">
              <h4>📖 Headline</h4>
              <p>{content.headline}</p>
            </div>
          )}
        </>
      )}

      {/* CTA */}
      {(content.cta || content.angles?.[0]?.cta_button) && (
        <div className="card-section">
          <h4>🔘 CTA</h4>
          <p>{content.cta || content.angles?.[0]?.cta_button}</p>
        </div>
      )}

      {/* Hashtags */}
      {(content.hashtags && content.hashtags.length > 0) || (content.angles?.[0]?.hashtags && content.angles[0].hashtags.length > 0) ? (
        <div className="card-section">
          <h4>#️⃣ Hashtags</h4>
          <div className="hashtags">
            {(content.hashtags || content.angles?.[0]?.hashtags || []).map((tag, idx) => (
              <span key={idx} className="hashtag">{tag}</span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Image Prompt for single post */}
      {!isCarousel && !isReels && !isStory && (content.image_prompt || content.best_image_prompt || content.angles?.[0]?.image_prompt) && (
        <div className="card-section">
          <h4>🎨 Image Prompt</h4>
          <div className="prompt-box">
            <p className="prompt-text">{content.image_prompt || content.best_image_prompt || content.angles?.[0]?.image_prompt}</p>
          </div>
        </div>
      )}

      {/* Angles for non-carousel/reels/story */}
      {!isCarousel && !isReels && !isStory && content.angles && content.angles.length > 0 && (
        <div className="card-section">
          <h4>📊 All Angles ({content.angles.length})</h4>
          <div className="angles-grid">
            {content.angles.map((angle, idx) => (
              <div key={idx} className="angle-card">
                <div className="angle-header">
                  <span className="angle-badge" data-angle={angle.angle_name.toLowerCase()}>{angle.angle_name}</span>
                  <span className="angle-emotion">{angle.emotion}</span>
                </div>
                <div className="angle-body">
                  <p className="angle-hook">📌 {angle.hook}</p>
                  <p className="angle-headline">📣 {angle.headline}</p>
                  <p className="angle-cta">🔘 {angle.cta_button}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Visual Concept for non-carousel */}
      {!isCarousel && !isReels && !isStory && (content.visual_concept || content.angles?.[0]?.visual_concept) && (
        <div className="card-section">
          <h4>🎬 Visual Concept</h4>
          <p className="visual-text">{content.visual_concept || content.angles?.[0]?.visual_concept}</p>
        </div>
      )}

      {/* Metrics for Reels */}
      {isReels && (content.watch_time_score || content.viral_score) && (
        <div className="card-section">
          <h4>📈 Reels Metrics</h4>
          <div className="metrics-row">
            {content.watch_time_score && (
              <div className="metric-item">
                <span className="metric-label">Watch Time</span>
                <span className="metric-value">{(content.watch_time_score * 100).toFixed(0)}%</span>
              </div>
            )}
            {content.viral_score && (
              <div className="metric-item">
                <span className="metric-label">Viral Score</span>
                <span className="metric-value">{(content.viral_score * 100).toFixed(0)}%</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Metrics for Story */}
      {isStory && content.conversion_score && (
        <div className="card-section">
          <h4>📈 Conversion Score</h4>
          <div className="metric-item">
            <span className="metric-value">{(content.conversion_score * 100).toFixed(0)}%</span>
          </div>
        </div>
      )}

      <style jsx>{`
        .content-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 2rem;
        }
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }
        .card-header h3 { margin: 0; color: #111827; font-size: 1rem; }
        .header-left {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .angle-tag {
          font-size: 0.65rem;
          font-weight: 700;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          text-transform: uppercase;
        }
        .angle-tag[data-angle="fear"] { background: #fee2e2; color: #dc2626; }
        .angle-tag[data-angle="greed"] { background: #dcfce7; color: #16a34a; }
        .angle-tag[data-angle="social-proof"] { background: #dbeafe; color: #2563eb; }
        .angle-tag[data-angle="curiosity"] { background: #fef3c7; color: #d97706; }
        .angle-tag[data-angle="urgency"] { background: #f3e8ff; color: #9333ea; }
        .type-badge {
          font-size: 0.65rem;
          font-weight: 700;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          text-transform: uppercase;
        }
        .type-badge.carousel { background: #f3e8ff; color: #9333ea; }
        .type-badge.reels { background: #fce7f3; color: #be185d; }
        .type-badge.story { background: #fef3c7; color: #d97706; }
        .aspect-ratio {
          background: #e0e7ff;
          color: #4338ca;
          padding: 0.375rem 0.75rem;
          border-radius: 6px;
          font-size: 0.85rem;
        }
        .card-section {
          margin-bottom: 1.25rem;
        }
        .card-section h4 {
          color: #374151;
          font-size: 0.85rem;
          margin: 0 0 0.4rem 0;
          font-weight: 600;
        }
        .card-section p { color: #1f2937; line-height: 1.6; margin: 0; }
        .best-hook { background: #ecfdf5; padding: 1rem; border-radius: 8px; border-left: 3px solid #10b981; color: #065f46; }
        .hashtags { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .hashtag {
          background: #dbeafe;
          color: #1d4ed8;
          padding: 0.375rem 0.75rem;
          border-radius: 6px;
          font-size: 0.85rem;
        }

        /* Slides Viewer Styles */
        .carousel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
          padding: 0 0.25rem;
        }
        .carousel-header h4 {
          margin: 0;
          font-size: 0.9rem;
          color: #374151;
        }
        .slide-counter {
          font-size: 0.75rem;
          color: #6b7280;
          font-weight: 500;
        }
        .carousel-viewer {
          display: flex !important;
          align-items: stretch !important;
          justify-content: center !important;
          gap: 0 !important;
          background: #ffffff !important;
          border: 1px solid #e5e7eb !important;
          border-radius: 8px !important;
          overflow: hidden !important;
          height: 80px !important;
        }
        .carousel-btn {
          background: #fafafa !important;
          border: none !important;
          border-right: 1px solid #e5e7eb !important;
          width: 32px !important;
          min-width: 32px !important;
          cursor: pointer;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          transition: all 0.1s !important;
          font-size: 10px !important;
          color: #999 !important;
          padding: 0 !important;
        }
        .carousel-btn:hover:not(:disabled) {
          background: #f0f0f0 !important;
          color: #6e54d6 !important;
        }
        .carousel-btn:disabled {
          opacity: 0.25 !important;
        }
        .carousel-btn:last-child {
          border-right: none !important;
          border-left: 1px solid #e5e7eb !important;
        }
        .slide-content {
          flex: 1 !important;
          min-width: 0 !important;
          padding: 6px 8px !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: center !important;
        }
        .slide-info {
          margin-bottom: 0.35rem;
        }
        .slide-headline {
          font-size: 0.9rem;
          font-weight: 600;
          color: #111827;
          margin: 0 0 0.2rem 0;
          line-height: 1.3;
        }
        .slide-subtext {
          font-size: 0.8rem;
          color: #6b7280;
          margin: 0 0 0.3rem 0;
          line-height: 1.4;
        }
        .slide-cta {
          display: inline-block;
          background: #ecfdf5;
          color: #065f46;
          padding: 0.15rem 0.4rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 500;
        }

        /* Reels specific styles */
        .reels-info {
          margin-bottom: 0.5rem;
        }
        .scene-meta {
          display: flex;
          gap: 0.4rem;
          margin-bottom: 0.35rem;
          flex-wrap: wrap;
        }
        .scene-badge {
          background: #fce7f3;
          color: #be185d;
          font-size: 0.65rem;
          font-weight: 700;
          padding: 0.15rem 0.35rem;
          border-radius: 3px;
        }
        .scene-duration {
          background: #e0e7ff;
          color: #4338ca;
          font-size: 0.65rem;
          padding: 0.15rem 0.35rem;
          border-radius: 3px;
        }
        .slide-vo {
          font-size: 0.75rem;
          color: #6b7280;
          margin: 0.35rem 0;
          font-style: italic;
        }
        .style-info {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-top: 0.35rem;
        }
        .style-badge {
          background: #dbeafe;
          color: #1d4ed8;
          font-size: 0.65rem;
          padding: 0.1rem 0.3rem;
          border-radius: 3px;
          font-weight: 500;
        }
        .motion-text {
          font-size: 0.7rem;
          color: #6b7280;
        }

        .slide-prompt-mini {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 4px;
          padding: 4px 8px;
          margin-top: 0.5rem;
          font-size: 0.65rem;
          color: #666;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .slide-prompt-mini .prompt-label {
          color: #999;
          font-weight: 600;
        }
        .caption-text {
          white-space: pre-wrap;
          line-height: 1.7;
        }

        /* Metrics */
        .metrics-row {
          display: flex;
          gap: 1.5rem;
        }
        .metric-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .metric-item .metric-label {
          font-size: 0.75rem;
          color: #6b7280;
        }
        .metric-item .metric-value {
          font-size: 1.25rem;
          font-weight: 700;
          color: #111827;
        }

        /* Non-carousel/reels styles */
        .prompt-box {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 1rem;
        }
        .angles-grid {
          display: grid;
          gap: 0.75rem;
        }
        .angle-card {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 1rem;
        }
        .angle-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }
        .angle-badge {
          font-size: 0.7rem;
          font-weight: 700;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          text-transform: uppercase;
        }
        .angle-badge[data-angle="fear"] { background: #fee2e2; color: #dc2626; }
        .angle-badge[data-angle="greed"] { background: #dcfce7; color: #16a34a; }
        .angle-badge[data-angle="social proof"] { background: #dbeafe; color: #2563eb; }
        .angle-badge[data-angle="curiosity"] { background: #fef3c7; color: #d97706; }
        .angle-badge[data-angle="urgency"] { background: #f3e8ff; color: #9333ea; }
        .angle-emotion {
          font-size: 0.75rem;
          color: #6b7280;
        }
        .angle-body {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }
        .angle-hook, .angle-headline, .angle-cta {
          font-size: 0.85rem;
          margin: 0;
        }
        .angle-hook { color: #1f2937; }
        .angle-headline { color: #374151; }
        .angle-cta { color: #6b7280; }
        .visual-text {
          font-size: 0.85rem;
          line-height: 1.6;
          white-space: pre-wrap;
          color: #374151;
        }
      `}</style>
    </div>
  );
};

export default ContentCard;