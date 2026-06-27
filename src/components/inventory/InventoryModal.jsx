import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export default function InventoryModal({ onSuccess }) {
  const { activeModal, modalData, closeModal } = useAppStore();
  const isEditing = activeModal === 'edit-inventory' && !!modalData;

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    stock: '',
    minStock: '',
    unit: 'pcs',
    notes: ''
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditing && modalData) {
      setFormData({
        name: modalData.name || '',
        sku: modalData.sku || '',
        category: modalData.category || '',
        stock: modalData.stock || 0,
        minStock: modalData.minStock || 0,
        unit: modalData.unit || 'pcs',
        notes: modalData.notes || ''
      });
    } else {
      setFormData({
        name: '',
        sku: '',
        category: '',
        stock: '',
        minStock: '',
        unit: 'pcs',
        notes: ''
      });
    }
    setError('');
  }, [isEditing, modalData]);

  if (activeModal !== 'add-inventory' && activeModal !== 'edit-inventory') return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) closeModal();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      if (!formData.name || formData.stock === '' || formData.minStock === '') {
        throw new Error('Please fill in all required fields.');
      }

      const payload = {
        ...formData,
        stock: parseFloat(formData.stock),
        minStock: parseFloat(formData.minStock),
      };

      if (isEditing) {
        await window.api.updateInventoryItem(modalData.id, payload);
      } else {
        await window.api.addInventoryItem(payload);
      }
      
      onSuccess?.();
      closeModal();
    } catch (err) {
      setError(err.message || 'Failed to save inventory item.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${formData.name}?`)) return;
    
    setIsSaving(true);
    try {
      await window.api.deleteInventoryItem(modalData.id);
      onSuccess?.();
      closeModal();
    } catch (err) {
      setError(err.message || 'Failed to delete item.');
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleOverlayClick}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '2rem'
        }}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          style={{
            background: 'var(--bg-dark)',
            borderRadius: 'var(--radius-lg)',
            width: '100%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
              {isEditing ? 'Edit Item' : 'New Item'}
            </h2>
            <button onClick={closeModal} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {error && (
              <div style={{ padding: '1rem', background: 'var(--status-red-bg)', color: 'var(--status-red)', borderRadius: 'var(--radius-md)' }}>{error}</div>
            )}

            <div>
              <label style={labelStyle}>Item Name *</label>
              <input required type="text" name="name" value={formData.name} onChange={handleChange} style={inputStyle} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>SKU/ID</label>
                <input type="text" name="sku" value={formData.sku} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Category</label>
                <input type="text" name="category" value={formData.category} onChange={handleChange} style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Current Stock *</label>
                <input required type="number" step="0.01" name="stock" value={formData.stock} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Min Stock *</label>
                <input required type="number" step="0.01" name="minStock" value={formData.minStock} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Unit</label>
                <select name="unit" value={formData.unit} onChange={handleChange} style={inputStyle}>
                  <option value="pcs">Pcs</option>
                  <option value="kg">Kg</option>
                  <option value="liters">Liters</option>
                  <option value="meters">Meters</option>
                </select>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Notes</label>
              <textarea name="notes" rows="2" value={formData.notes} onChange={handleChange} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
              <div>
                {isEditing && (
                  <button type="button" onClick={handleDelete} disabled={isSaving} style={{ ...secondaryBtnStyle, color: 'var(--status-red)', borderColor: 'var(--status-red-bg)' }}>
                    Delete
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" onClick={closeModal} style={secondaryBtnStyle}>Cancel</button>
                <button type="submit" disabled={isSaving} style={primaryBtnStyle}>
                  <Save size={18} />
                  {isSaving ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

const labelStyle = { display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 500 };
const inputStyle = { width: '100%', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-md)', padding: '0.65rem 0.8rem', color: 'var(--text-main)', fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'inherit' };
const primaryBtnStyle = { background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', padding: '0.65rem 1.25rem', fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'opacity 0.2s' };
const secondaryBtnStyle = { background: 'transparent', color: 'var(--text-muted)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-md)', padding: '0.65rem 1.25rem', fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer', transition: 'background 0.2s' };
