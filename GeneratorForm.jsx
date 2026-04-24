// client/components/GeneratorForm.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';

const GeneratorForm = ({ brands, isLoading, onSubmit }) => {
  const [formData, setFormData] = useState({
    brand: '',
    platform: 'Instagram',
    postType: 'single post',
    targetAudience: '',
    productService: '',
    usp: '',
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
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.brand.trim()) newErrors.brand = 'Brand is required';
    if (!formData.targetAudience.trim()) newErrors.targetAudience = 'Target audience is required';
    if (!formData.productService.trim()) newErrors.productService = 'Product/Service is required';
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
    <motion.form
      onSubmit={handleSubmit}
      className="generator-form"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="form-grid">
        {/* Brand Selection */}
        <motion.div
          className="form-group full-width"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <label htmlFor="brand">
            <span className="label-text">Select Brand</span>
            {errors.brand && <span className="error-text">{errors.brand}</span>}
          </label>
          <select
            id="brand"
            name="brand"
            value={formData.brand}
            onChange={handleInputChange}
            className={`form-input ${errors.brand ? 'error' : ''}`}
          >
            <option value="">Choose a brand...</option>
            {brands.map(brand => (
              <option key={brand.id} value={brand.name}>
                {brand.name} - {brand.description}
              </option>
            ))}
          </select>
        </motion.div>

        {/* Platform */}
        <motion.div
          className="form-group"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          <label htmlFor="platform">
            <span className="label-text">Platform</span>
          </label>
          <select
            id="platform"
            name="platform"
            value={formData.platform}
            onChange={handleInputChange}
            className="form-input"
          >
            <option value="Instagram">Instagram</option>
            <option value="TikTok">TikTok</option>
            <option value="Facebook">Facebook</option>
          </select>
        </motion.div>

        {/* Post Type */}
        <motion.div
          className="form-group"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <label htmlFor="postType">
            <span className="label-text">Post Type</span>
          </label>
          <select
            id="postType"
            name="postType"
            value={formData.postType}
            onChange={handleInputChange}
            className="form-input"
          >
            {postTypes.map(type => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </motion.div>

        {/* Target Audience */}
        <motion.div
          className="form-group full-width"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
        >
          <label htmlFor="targetAudience">
            <span className="label-text">Target Audience</span>
            {errors.targetAudience && <span className="error-text">{errors.targetAudience}</span>}
          </label>
          <input
            id="targetAudience"
            type="text"
            name="targetAudience"
            placeholder="e.g., Real estate agents, Property sellers, Entrepreneurs"
            value={formData.targetAudience}
            onChange={handleInputChange}
            className={`form-input ${errors.targetAudience ? 'error' : ''}`}
          />
        </motion.div>

        {/* Product/Service */}
        <motion.div
          className="form-group full-width"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <label htmlFor="productService">
            <span className="label-text">Product/Service</span>
            {errors.productService && <span className="error-text">{errors.productService}</span>}
          </label>
          <input
            id="productService"
            type="text"
            name="productService"
            placeholder="e.g., AI-powered listing platform, Lead generation system"
            value={formData.productService}
            onChange={handleInputChange}
            className={`form-input ${errors.productService ? 'error' : ''}`}
          />
        </motion.div>

        {/* USP */}
        <motion.div
          className="form-group full-width"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
        >
          <label htmlFor="usp">
            <span className="label-text">Unique Selling Point (Optional)</span>
            <span className="helper-text">What makes your product special?</span>
          </label>
          <input
            id="usp"
            type="text"
            name="usp"
            placeholder="e.g., Auto listing to Meta Ads, instant lead notifications, 3x faster closing"
            value={formData.usp}
            onChange={handleInputChange}
            className="form-input"
          />
        </motion.div>

        {/* Brief Description */}
        <motion.div
          className="form-group full-width"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <label htmlFor="briefDescription">
            <span className="label-text">Additional Brief (Optional)</span>
            <span className="helper-text">Any additional context or specific angle you want to highlight?</span>
          </label>
          <textarea
            id="briefDescription"
            name="briefDescription"
            placeholder="e.g., Focus on FOMO, emphasize ROI, target new users, seasonal promotion..."
            value={formData.briefDescription}
            onChange={handleInputChange}
            className="form-input textarea"
            rows={3}
          />
        </motion.div>
      </div>

      {/* Submit Button */}
      <motion.div
        className="form-actions"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
      >
        <button
          type="submit"
          disabled={isLoading}
          className={`btn-submit ${isLoading ? 'loading' : ''}`}
        >
          {isLoading ? (
            <>
              <span className="spinner" />
              Generating Content...
            </>
          ) : (
            <>
              <span className="icon">🚀</span>
              Generate Marketing Content
            </>
          )}
        </button>
        <p className="submit-hint">
          {isLoading ? 'This usually takes 10-15 seconds...' : 'Use AI to generate viral-worthy content in seconds'}
        </p>
      </motion.div>

      <style jsx>{`
        .generator-form {
          background: transparent;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group.full-width {
          grid-column: 1 / -1;
        }

        .form-group label {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .label-text {
          font-weight: 600;
          color: #f1f5f9;
          font-size: 0.95rem;
        }

        .helper-text {
          font-size: 0.8rem;
          color: #94a3b8;
          font-weight: 400;
        }

        .error-text {
          font-size: 0.8rem;
          color: #ef4444;
          font-weight: 500;
        }

        .form-input {
          padding: 0.875rem 1rem;
          background: rgba(15, 23, 42, 0.5);
          border: 2px solid rgba(100, 116, 139, 0.2);
          border-radius: 10px;
          color: #f1f5f9;
          font-size: 0.95rem;
          font-family: inherit;
          transition: all 0.2s ease;
          outline: none;
        }

        .form-input::placeholder {
          color: #64748b;
        }

        .form-input:focus {
          border-color: #60a5fa;
          background: rgba(15, 23, 42, 0.8);
          box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.1);
        }

        .form-input.error {
          border-color: #ef4444;
        }

        .form-input.error:focus {
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
        }

        .form-input.textarea {
          resize: vertical;
          font-family: inherit;
        }

        .form-actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          align-items: center;
        }

        .btn-submit {
          width: 100%;
          max-width: 400px;
          padding: 1.25rem 2rem;
          background: linear-gradient(135deg, #60a5fa, #3b82f6);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          transition: all 0.3s ease;
          box-shadow: 0 8px 24px rgba(96, 165, 250, 0.3);
        }

        .btn-submit:hover:not(.loading) {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(96, 165, 250, 0.4);
        }

        .btn-submit:active:not(.loading) {
          transform: translateY(0);
        }

        .btn-submit.loading {
          opacity: 0.8;
          pointer-events: none;
        }

        .btn-submit .icon {
          font-size: 1.25rem;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .submit-hint {
          font-size: 0.85rem;
          color: #94a3b8;
          text-align: center;
          margin: 0;
        }

        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }

          .btn-submit {
            max-width: 100%;
          }
        }
      `}</style>
    </motion.form>
  );
};

export default GeneratorForm;
