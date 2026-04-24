import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import Head from 'next/head';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    usp: '',
    primary_color: '#1a3a70',
    logo_file: null
  });
  const [toast, setToast] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchBrands();
  }, []);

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
    setFormData(prev => ({ ...prev, logo_file: e.target.files[0] }));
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
        const res = await axios.put(`${API_BASE}/api/brands/${editingBrand.id}`, {
          name: formData.name,
          description: formData.description,
          usp: formData.usp,
          primary_color: formData.primary_color
        });
        savedBrand = res.data.data;
      } else {
        const res = await axios.post(`${API_BASE}/api/brands`, {
          name: formData.name,
          description: formData.description,
          usp: formData.usp,
          primary_color: formData.primary_color
        });
        savedBrand = res.data.data;
      }

      // Upload logo if provided
      if (formData.logo_file) {
        const logoForm = new FormData();
        logoForm.append('logo', formData.logo_file);

        await axios.post(`${API_BASE}/api/brands/${savedBrand.id}/upload-logo`, logoForm, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      showToast(editingBrand ? 'Brand updated' : 'Brand created');
      resetForm();
      fetchBrands();
    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to save brand', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      description: brand.description || '',
      usp: brand.usp || '',
      primary_color: brand.primary_color || '#1a3a70',
      logo_file: null
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete brand?')) return;
    try {
      await axios.delete(`${API_BASE}/api/brands/${id}`);
      showToast('Brand deleted');
      fetchBrands();
    } catch (error) {
      showToast('Failed to delete brand', 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      usp: '',
      primary_color: '#1a3a70',
      logo_file: null
    });
    setEditingBrand(null);
    setIsModalOpen(false);
  };

  return (
    <>
      <Head>
        <title>Manage Brands</title>
      </Head>

      <div className="brands-page">
        <motion.header
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1>Brand Management</h1>
            <p>Manage your brand logos, colors, and information</p>
          </div>
          <button className="btn-add" onClick={() => { resetForm(); setIsModalOpen(true); }}>
            + Add Brand
          </button>
        </motion.header>

        <motion.div className="brands-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {brands.map((brand, idx) => (
            <motion.div
              key={brand.id}
              className="brand-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <div className="brand-logo-area">
                {brand.logo_url ? (
                  <img src={brand.logo_url} alt={brand.name} />
                ) : (
                  <div className="logo-placeholder" style={{ backgroundColor: brand.primary_color }} />
                )}
              </div>

              <div className="brand-info">
                <h3>{brand.name}</h3>
                <p className="description">{brand.description || 'No description'}</p>
                <p className="usp">{brand.usp || 'No USP'}</p>
                <div className="color-swatch" style={{ backgroundColor: brand.primary_color }} />
              </div>

              <div className="brand-actions">
                <button className="btn-edit" onClick={() => handleEdit(brand)}>
                  Edit
                </button>
                <button className="btn-delete" onClick={() => handleDelete(brand.id)}>
                  Delete
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={resetForm}
            >
              <motion.div
                className="modal"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={e => e.stopPropagation()}
              >
                <h2>{editingBrand ? 'Edit Brand' : 'Add Brand'}</h2>
                <form onSubmit={handleSave}>
                  <input
                    type="text"
                    name="name"
                    placeholder="Brand name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                  <textarea
                    name="description"
                    placeholder="Description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={2}
                  />
                  <textarea
                    name="usp"
                    placeholder="Unique Selling Point"
                    value={formData.usp}
                    onChange={handleInputChange}
                    rows={2}
                  />
                  <div className="form-row">
                    <div>
                      <label>Primary Color</label>
                      <input
                        type="color"
                        name="primary_color"
                        value={formData.primary_color}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div>
                      <label>Logo</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                      />
                    </div>
                  </div>

                  <div className="modal-actions">
                    <button type="button" className="btn-cancel" onClick={resetForm}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-save" disabled={uploading}>
                      {uploading ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {toast && (
          <motion.div
            className={`toast toast-${toast.type}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {toast.msg}
          </motion.div>
        )}

        <style jsx>{`
          .brands-page {
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            min-height: 100vh;
            color: #e2e8f0;
            padding: 2rem;
          }

          .page-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 3rem;
          }

          .page-header h1 {
            font-size: 2rem;
            font-weight: 800;
            background: linear-gradient(135deg, #60a5fa, #a78bfa);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin: 0;
          }

          .page-header p {
            color: #94a3b8;
            margin: 0.5rem 0 0 0;
          }

          .btn-add {
            background: linear-gradient(135deg, #60a5fa, #3b82f6);
            color: white;
            border: none;
            padding: 0.75rem 1.5rem;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
          }

          .brands-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 1.5rem;
          }

          .brand-card {
            background: rgba(100, 116, 139, 0.05);
            border: 1px solid rgba(100, 116, 139, 0.2);
            border-radius: 12px;
            padding: 1.5rem;
            display: flex;
            flex-direction: column;
            gap: 1rem;
          }

          .brand-logo-area {
            width: 100%;
            height: 120px;
            background: rgba(15, 23, 42, 0.5);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }

          .brand-logo-area img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }

          .logo-placeholder {
            width: 100%;
            height: 100%;
            opacity: 0.5;
          }

          .brand-info h3 {
            margin: 0;
            font-size: 1.25rem;
          }

          .description, .usp {
            font-size: 0.9rem;
            color: #cbd5e1;
            margin: 0.5rem 0 0 0;
            line-height: 1.4;
          }

          .color-swatch {
            width: 40px;
            height: 40px;
            border-radius: 8px;
            border: 2px solid rgba(255, 255, 255, 0.1);
          }

          .brand-actions {
            display: flex;
            gap: 0.75rem;
            margin-top: auto;
          }

          .btn-edit, .btn-delete {
            flex: 1;
            padding: 0.75rem;
            border: 1px solid rgba(100, 116, 139, 0.3);
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
            background: transparent;
            transition: all 0.2s ease;
          }

          .btn-edit {
            color: #60a5fa;
            border-color: rgba(96, 165, 250, 0.3);
          }

          .btn-edit:hover {
            background: rgba(96, 165, 250, 0.1);
          }

          .btn-delete {
            color: #ef4444;
            border-color: rgba(239, 68, 68, 0.3);
          }

          .btn-delete:hover {
            background: rgba(239, 68, 68, 0.1);
          }

          .modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
          }

          .modal {
            background: #1e293b;
            border: 1px solid rgba(100, 116, 139, 0.3);
            border-radius: 12px;
            padding: 2rem;
            max-width: 500px;
            width: 90%;
            max-height: 90vh;
            overflow-y: auto;
          }

          .modal h2 {
            margin: 0 0 1.5rem 0;
            color: #f1f5f9;
          }

          .modal form {
            display: flex;
            flex-direction: column;
            gap: 1rem;
          }

          .modal input[type="text"],
          .modal input[type="file"],
          .modal textarea {
            background: rgba(15, 23, 42, 0.5);
            border: 1px solid rgba(100, 116, 139, 0.2);
            color: #f1f5f9;
            padding: 0.75rem;
            border-radius: 6px;
            font-family: inherit;
            font-size: 0.95rem;
          }

          .modal input[type="color"] {
            width: 60px;
            height: 40px;
            cursor: pointer;
            border: 1px solid rgba(100, 116, 139, 0.3);
            border-radius: 6px;
          }

          .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
          }

          .form-row > div {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }

          .form-row label {
            font-size: 0.85rem;
            color: #cbd5e1;
          }

          .modal-actions {
            display: flex;
            gap: 1rem;
            margin-top: 1rem;
          }

          .btn-cancel, .btn-save {
            flex: 1;
            padding: 0.75rem;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
          }

          .btn-cancel {
            background: rgba(100, 116, 139, 0.1);
            color: #cbd5e1;
          }

          .btn-save {
            background: linear-gradient(135deg, #60a5fa, #3b82f6);
            color: white;
          }

          .toast {
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            font-weight: 500;
            z-index: 1001;
          }

          .toast-success {
            background: rgba(34, 197, 94, 0.2);
            border: 1px solid #22c55e;
            color: #86efac;
          }

          .toast-error {
            background: rgba(239, 68, 68, 0.2);
            border: 1px solid #ef4444;
            color: #fca5a5;
          }
        `}</style>
      </div>
    </>
  );
}
