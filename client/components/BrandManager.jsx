import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const PRESET_COLORS = ['#6e54d6', '#1a3a70', '#2E7D32', '#D32F2F', '#f59e0b', '#ec4899', '#10b981', '#3b82f6'];

export default function BrandManager() {
  const [brands, setBrands] = useState([]);
  const [showDrawer, setShowDrawer] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    usp: '',
    primary_color: '#6e54d6'
  });
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { fetchBrands(); }, []);

  const fetchBrands = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/brands`);
      setBrands(res.data.data || []);
    } catch (error) {
      showToast('Failed to load brands', 'error');
    }
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setLogoPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', usp: '', primary_color: '#6e54d6' });
    setLogoFile(null);
    setLogoPreview(null);
    setEditingBrand(null);
  };

  const openCreateForm = () => {
    resetForm();
    setShowDrawer(true);
  };

  const openEditForm = (brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      description: brand.description || '',
      usp: brand.usp || '',
      primary_color: brand.primary_color || '#6e54d6'
    });
    setLogoPreview(brand.logo_url || null);
    setLogoFile(null);
    setShowDrawer(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Brand name required', 'error');
      return;
    }

    try {
      setUploading(true);
      let savedBrand;

      if (editingBrand) {
        const res = await axios.put(`${API_BASE}/api/brands/${editingBrand.id}`, formData);
        savedBrand = res.data.data;
      } else {
        const res = await axios.post(`${API_BASE}/api/brands`, formData);
        savedBrand = res.data.data;
      }

      if (logoFile) {
        const logoForm = new FormData();
        logoForm.append('logo', logoFile);
        await axios.post(`${API_BASE}/api/brands/${savedBrand.id}/upload-logo`, logoForm);
      }

      showToast(editingBrand ? 'Brand updated' : 'Brand created');
      setShowDrawer(false);
      fetchBrands();
    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to save', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this brand?')) return;
    try {
      await axios.delete(`${API_BASE}/api/brands/${id}`);
      showToast('Brand deleted');
      fetchBrands();
    } catch (error) {
      showToast('Failed to delete', 'error');
    }
  };

  return (
    <div className="brand-manager">
      <div className="bm-header">
        <div>
          <h2>Brand management</h2>
          <p>Manage your brand logos, colors, and information</p>
        </div>
        <button className="btn-primary" onClick={openCreateForm}>
          + Add brand
        </button>
      </div>

      {brands.length > 0 ? (
        <div className="brands-grid">
          {brands.map((brand) => (
            <div key={brand.id} className="brand-card">
              <div className="brand-logo-container">
                {brand.logo_url ? (
                  <img src={brand.logo_url} alt={brand.name} />
                ) : (
                  <div className="logo-fallback" style={{ backgroundColor: brand.primary_color }}>
                    {brand.name.charAt(0)}
                  </div>
                )}
              </div>

              <div className="brand-card-info">
                <div className="brand-name-row">
                  <h3>{brand.name}</h3>
                  <div className="color-dot" style={{ backgroundColor: brand.primary_color }} />
                </div>
                <p className="brand-desc">{brand.description || 'No description'}</p>
              </div>

              <div className="brand-card-actions">
                <button className="action-btn" onClick={() => openEditForm(brand)}>Edit</button>
                <button className="action-btn danger" onClick={() => handleDelete(brand.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>No brands yet. Create your first brand to get started.</p>
          <button className="btn-primary" onClick={openCreateForm}>+ Add brand</button>
        </div>
      )}

      {/* Drawer */}
      {showDrawer && (
        <>
          <div className="drawer-overlay" onClick={() => !uploading && setShowDrawer(false)} />
          <div className="brand-drawer">
            <div className="drawer-header">
              <h3>{editingBrand ? 'Edit brand' : 'Create brand'}</h3>
              <button className="close-btn" onClick={() => !uploading && setShowDrawer(false)}>✕</button>
            </div>

            <form onSubmit={handleSave} className="brand-form">
              <div className="form-group">
                <label>Logo</label>
                <div className="logo-upload">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Preview" className="logo-preview" />
                  ) : (
                    <div className="upload-placeholder">
                      <span className="upload-icon">⬆</span>
                      <span>Click to upload logo</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Brand name <span className="req">*</span></label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. PropertyKlik"
                  value={formData.name}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="Brief description of the brand"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label>Unique selling point</label>
                <input
                  type="text"
                  name="usp"
                  placeholder="What makes this brand special?"
                  value={formData.usp}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Primary color</label>
                <div className="color-picker">
                  <div className="color-swatches">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`color-swatch ${formData.primary_color === color ? 'active' : ''}`}
                        style={{ backgroundColor: color }}
                        onClick={() => setFormData(prev => ({ ...prev, primary_color: color }))}
                      />
                    ))}
                  </div>
                  <input
                    type="text"
                    name="primary_color"
                    value={formData.primary_color}
                    onChange={handleInputChange}
                    className="color-input"
                  />
                </div>
              </div>

              <div className="drawer-footer">
                <button type="button" className="btn-cancel" onClick={() => setShowDrawer(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={uploading}>
                  {uploading ? 'Saving...' : editingBrand ? 'Save changes' : 'Create brand'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {toast && (
        <div className={`bm-toast ${toast.type}`}>{toast.msg}</div>
      )}

      <style jsx>{`
        .brand-manager {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          max-width: 1100px;
        }

        .bm-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .bm-header h2 {
          margin: 0 0 0.25rem 0;
          font-size: 1.35rem;
          font-weight: 700;
          color: #111827;
          letter-spacing: -0.02em;
        }

        .bm-header p {
          margin: 0;
          color: #6b7280;
          font-size: 0.85rem;
        }

        .btn-primary {
          background: #6e54d6;
          color: white;
          border: none;
          padding: 0.65rem 1.2rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          font-family: inherit;
          transition: background 0.15s ease;
        }

        .btn-primary:hover:not(:disabled) {
          background: #5b44bd;
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .brands-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1rem;
        }

        .brand-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          transition: all 0.15s ease;
        }

        .brand-card:hover {
          border-color: #d1d5db;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        }

        .brand-logo-container {
          width: 100%;
          height: 110px;
          background: #fafafa;
          border: 1px solid #f3f4f6;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .brand-logo-container img {
          max-width: 80%;
          max-height: 80%;
          object-fit: contain;
        }

        .logo-fallback {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 1.5rem;
        }

        .brand-card-info {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .brand-name-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }

        .brand-card-info h3 {
          margin: 0;
          font-size: 0.95rem;
          font-weight: 700;
          color: #111827;
        }

        .color-dot {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: 2px solid #ffffff;
          box-shadow: 0 0 0 1px #e5e7eb;
          flex-shrink: 0;
        }

        .brand-desc {
          margin: 0;
          color: #6b7280;
          font-size: 0.8rem;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .brand-card-actions {
          display: flex;
          gap: 0.5rem;
          padding-top: 0.75rem;
          border-top: 1px solid #f3f4f6;
        }

        .action-btn {
          flex: 1;
          background: #ffffff;
          border: 1px solid #e5e7eb;
          color: #374151;
          padding: 0.45rem 0.75rem;
          border-radius: 6px;
          font-size: 0.8rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
          font-family: inherit;
        }

        .action-btn:hover {
          background: #f9fafb;
        }

        .action-btn.danger {
          color: #dc2626;
          border-color: #fecaca;
        }

        .action-btn.danger:hover {
          background: #fef2f2;
        }

        .empty-state {
          background: #ffffff;
          border: 2px dashed #e5e7eb;
          border-radius: 12px;
          padding: 3rem 1.5rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .empty-state p {
          margin: 0;
          color: #6b7280;
          font-size: 0.9rem;
        }

        /* Drawer */
        .drawer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(17, 24, 39, 0.4);
          z-index: 100;
          animation: fadeIn 0.2s ease;
        }

        .brand-drawer {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 440px;
          max-width: 92vw;
          background: #ffffff;
          border-left: 1px solid #e5e7eb;
          z-index: 101;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          animation: slideIn 0.25s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }

        .drawer-header {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid #f3f4f6;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: sticky;
          top: 0;
          background: #ffffff;
          z-index: 2;
        }

        .drawer-header h3 {
          margin: 0;
          font-size: 1.05rem;
          font-weight: 700;
          color: #111827;
        }

        .close-btn {
          background: transparent;
          border: none;
          color: #9ca3af;
          font-size: 1.1rem;
          cursor: pointer;
          padding: 0.35rem;
          border-radius: 6px;
          line-height: 1;
        }

        .close-btn:hover {
          background: #f9fafb;
          color: #111827;
        }

        .brand-form {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          flex: 1;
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
        }

        .req {
          color: #ef4444;
        }

        .form-group input[type="text"],
        .form-group textarea {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          color: #111827;
          padding: 0.7rem 0.85rem;
          border-radius: 8px;
          font-family: inherit;
          font-size: 0.9rem;
          transition: all 0.15s ease;
        }

        .form-group input[type="text"]::placeholder,
        .form-group textarea::placeholder {
          color: #9ca3af;
        }

        .form-group input[type="text"]:focus,
        .form-group textarea:focus {
          border-color: #6e54d6;
          outline: none;
          box-shadow: 0 0 0 3px rgba(110, 84, 214, 0.1);
        }

        .form-group textarea {
          resize: vertical;
          line-height: 1.5;
        }

        /* Logo upload */
        .logo-upload {
          position: relative;
          background: #fafafa;
          border: 2px dashed #e5e7eb;
          border-radius: 10px;
          height: 140px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .logo-upload:hover {
          border-color: #6e54d6;
          background: #f9f7ff;
        }

        .logo-preview {
          max-width: 80%;
          max-height: 80%;
          object-fit: contain;
        }

        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.4rem;
          color: #9ca3af;
          font-size: 0.85rem;
        }

        .upload-icon {
          font-size: 1.3rem;
        }

        .file-input {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
        }

        /* Color picker */
        .color-picker {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }

        .color-swatches {
          display: grid;
          grid-template-columns: repeat(8, 1fr);
          gap: 0.5rem;
        }

        .color-swatch {
          aspect-ratio: 1;
          border-radius: 8px;
          border: 2px solid transparent;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .color-swatch:hover {
          transform: scale(1.1);
        }

        .color-swatch.active {
          border-color: #111827;
          transform: scale(1.1);
          box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #6e54d6;
        }

        .color-input {
          font-family: ui-monospace, monospace;
          text-transform: uppercase;
        }

        /* Drawer footer */
        .drawer-footer {
          display: flex;
          gap: 0.75rem;
          margin-top: auto;
          padding-top: 1rem;
          border-top: 1px solid #f3f4f6;
        }

        .btn-cancel {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          color: #374151;
          padding: 0.65rem 1.2rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          font-family: inherit;
          flex: 1;
        }

        .btn-cancel:hover {
          background: #f9fafb;
        }

        .drawer-footer .btn-primary {
          flex: 1;
        }

        /* Toast */
        .bm-toast {
          position: fixed;
          bottom: 1.5rem;
          right: 1.5rem;
          background: #111827;
          color: white;
          padding: 0.75rem 1.1rem;
          border-radius: 8px;
          font-size: 0.85rem;
          z-index: 200;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
          animation: slideUp 0.25s ease;
        }

        .bm-toast.error {
          background: #dc2626;
        }

        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
