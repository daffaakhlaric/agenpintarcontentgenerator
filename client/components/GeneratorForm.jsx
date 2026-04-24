import React, { useState } from 'react';

const GeneratorForm = ({ brands, isLoading, onSubmit }) => {
  const [formData, setFormData] = useState({
    brand: '',
    platform: 'Instagram',
    postType: 'single post',
    targetAudience: '',
    productService: '',
    usp: '',
    painPoint: '',
    goalKonten: '',
    contentAngle: '',
    tone: '',
    briefDescription: ''
  });

  const [errors, setErrors] = useState({});

  const platformOptions = {
    Instagram: ['single post', 'carousel', 'reels', 'story'],
    TikTok: ['video'],
    Facebook: ['feed', 'carousel', 'video']
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.brand.trim()) newErrors.brand = 'Required';
    if (!formData.targetAudience.trim()) newErrors.targetAudience = 'Required';
    if (!formData.productService.trim()) newErrors.productService = 'Required';
    if (!formData.painPoint.trim()) newErrors.painPoint = 'Required';
    if (!formData.goalKonten.trim()) newErrors.goalKonten = 'Required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const postTypes = platformOptions[formData.platform] || [];

  return (
    <form onSubmit={handleSubmit} className="generator-form">
      <div className="form-header">
        <h2>Generate content</h2>
        <p>Fill in the fields below to generate new marketing content</p>
      </div>

      {/* Brand */}
      <div className="form-group">
        <label>Brand</label>
        <select
          name="brand"
          value={formData.brand}
          onChange={handleInputChange}
          className={errors.brand ? 'input-error' : ''}
        >
          <option value="">Select a brand</option>
          {brands.map(brand => (
            <option key={brand.id} value={brand.name}>{brand.name}</option>
          ))}
        </select>
        <span className="helper-text">Choose which brand you're creating content for</span>
      </div>

      {/* Platform & Format Row */}
      <div className="form-row-2">
        <div className="form-group">
          <label>Platform</label>
          <select
            name="platform"
            value={formData.platform}
            onChange={(e) => {
              handleInputChange(e);
              handleInputChange({ target: { name: 'postType', value: platformOptions[e.target.value][0] } });
            }}
          >
            <option value="Instagram">Instagram</option>
            <option value="TikTok">TikTok</option>
            <option value="Facebook">Facebook</option>
          </select>
        </div>

        <div className="form-group">
          <label>Post type</label>
          <select
            name="postType"
            value={formData.postType}
            onChange={handleInputChange}
          >
            {postTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Audience & Product Row */}
      <div className="form-row-2">
        <div className="form-group">
          <label>Target audience</label>
          <input
            type="text"
            name="targetAudience"
            placeholder="Define your target audience"
            value={formData.targetAudience}
            onChange={handleInputChange}
            className={errors.targetAudience ? 'input-error' : ''}
          />
        </div>

        <div className="form-group">
          <label>Product/Service</label>
          <input
            type="text"
            name="productService"
            placeholder="What are you promoting?"
            value={formData.productService}
            onChange={handleInputChange}
            className={errors.productService ? 'input-error' : ''}
          />
        </div>
      </div>

      {/* USP */}
      <div className="form-group">
        <label>Unique selling point <span className="optional">(optional)</span></label>
        <input
          type="text"
          name="usp"
          placeholder="What makes your brand special?"
          value={formData.usp}
          onChange={handleInputChange}
        />
      </div>

      {/* Pain Point */}
      <div className="form-row-2">
        <div className="form-group">
          <label>Pain utama audience <span className="required">*</span></label>
          <input
            type="text"
            name="painPoint"
            placeholder="Contoh: leads sepi / closing susah / chat gak dibalas"
            value={formData.painPoint}
            onChange={handleInputChange}
            className={errors.painPoint ? 'input-error' : ''}
          />
        </div>

        <div className="form-group">
          <label>Goal konten <span className="required">*</span></label>
          <input
            type="text"
            name="goalKonten"
            placeholder="Contoh: leads / engagement / branding / closing"
            value={formData.goalKonten}
            onChange={handleInputChange}
            className={errors.goalKonten ? 'input-error' : ''}
          />
        </div>
      </div>

      {/* Content Angle & Tone */}
      <div className="form-row-2">
        <div className="form-group">
          <label>Content angle <span className="optional">(optional)</span></label>
          <input
            type="text"
            name="contentAngle"
            placeholder="Contoh: fear / greed / curiosity / urgency"
            value={formData.contentAngle}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Tone <span className="optional">(optional)</span></label>
          <input
            type="text"
            name="tone"
            placeholder="Contoh: santai / profesional / agresif"
            value={formData.tone}
            onChange={handleInputChange}
          />
        </div>
      </div>

      {/* Notes */}
      <div className="form-group">
        <label>Additional notes <span className="optional">(optional)</span></label>
        <textarea
          name="briefDescription"
          placeholder="Any specific angles, tone, or context to consider..."
          value={formData.briefDescription}
          onChange={handleInputChange}
          rows={3}
        />
      </div>

      {/* Info banner */}
      <div className="info-banner">
        <span className="info-icon">ⓘ</span>
        <span>Pain point & goal konten akan dipertimbangkan dalam generation untuk hasil yang lebih targeted</span>
      </div>

      {/* Submit */}
      <div className="submit-row">
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? (
            <>
              <span className="spinner" />
              Generating...
            </>
          ) : (
            'Generate content'
          )}
        </button>
      </div>

      <style jsx>{`
        .generator-form {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          max-width: 900px;
        }

        .form-header {
          padding-bottom: 1rem;
          border-bottom: 1px solid #f3f4f6;
        }

        .form-header h2 {
          margin: 0 0 0.25rem 0;
          font-size: 1.15rem;
          font-weight: 700;
          color: #111827;
          letter-spacing: -0.01em;
        }

        .form-header p {
          margin: 0;
          font-size: 0.85rem;
          color: #6b7280;
        }

        .form-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-group label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #374151;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .optional {
          font-size: 0.75rem;
          font-weight: 400;
          color: #9ca3af;
        }

        .required {
          font-size: 0.75rem;
          font-weight: 600;
          color: #dc2626;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          color: #111827;
          padding: 0.7rem 0.85rem;
          border-radius: 8px;
          font-family: inherit;
          font-size: 0.9rem;
          transition: all 0.15s ease;
          width: 100%;
          box-sizing: border-box;
        }

        .form-group textarea {
          resize: vertical;
          min-height: 70px;
          line-height: 1.5;
        }

        .form-group input::placeholder,
        .form-group textarea::placeholder {
          color: #9ca3af;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          border-color: #6e54d6;
          outline: none;
          box-shadow: 0 0 0 3px rgba(110, 84, 214, 0.1);
        }

        .form-group input.input-error,
        .form-group select.input-error {
          border-color: #ef4444;
        }

        .form-group select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 0.85rem center;
          padding-right: 2.25rem;
          cursor: pointer;
        }

        .helper-text {
          font-size: 0.75rem;
          color: #9ca3af;
        }

        .info-banner {
          background: #fff7ed;
          border: 1px solid #fed7aa;
          color: #9a3412;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 0.8rem;
        }

        .info-icon {
          flex-shrink: 0;
          color: #ea580c;
          font-size: 1rem;
        }

        .submit-row {
          display: flex;
          justify-content: flex-start;
        }

        .btn-primary {
          background: #6e54d6;
          color: #ffffff;
          border: none;
          padding: 0.65rem 1.2rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: background 0.15s ease;
          font-family: inherit;
          line-height: 1.2;
        }

        .btn-primary:hover:not(:disabled) {
          background: #5b44bd;
        }

        .btn-primary:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 640px) {
          .generator-form {
            padding: 1.5rem;
          }
          .form-row-2 {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </form>
  );
};

export default GeneratorForm;
