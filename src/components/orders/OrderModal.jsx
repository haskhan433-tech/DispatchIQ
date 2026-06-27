import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export default function OrderModal({ onSuccess }) {
  const { activeModal, modalData, closeModal } = useAppStore();
  const isEditing = activeModal === 'edit-order' && !!modalData;

  const [formData, setFormData] = useState({
    dealerName: '',
    productName: '',
    itemNumber: '',
    quantity: '',
    deadline: '',
    priority: 'normal',
    status: 'pending',
    notes: ''
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Populate form if editing
  useEffect(() => {
    if (isEditing && modalData) {
      setFormData({
        dealerName: modalData.dealerName || '',
        productName: modalData.productName || '',
        itemNumber: modalData.itemNumber || '',
        quantity: modalData.quantity || '',
        deadline: modalData.deadline || '',
        priority: modalData.priority || 'normal',
        status: modalData.status || 'pending',
        notes: modalData.notes || ''
      });
    } else {
      // Reset for Add
      setFormData({
        dealerName: '',
        productName: '',
        itemNumber: '',
        quantity: '',
        deadline: new Date().toISOString().split('T')[0], // Today
        priority: 'normal',
        status: 'pending',
        notes: ''
      });
    }
    setError('');
  }, [isEditing, modalData]);

  if (activeModal !== 'add-order' && activeModal !== 'edit-order') return null;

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
      // Basic Validation
      if (!formData.dealerName || !formData.productName || !formData.quantity || !formData.deadline) {
        throw new Error('Please fill in all required fields.');
      }

      const orderPayload = {
        ...formData,
        quantity: parseInt(formData.quantity, 10),
      };

      if (isEditing) {
        await window.api.updateOrder(modalData.id, orderPayload);
      } else {
        await window.api.addOrder(orderPayload);
      }
      
      onSuccess?.(); // Refetch or update optimistic state
      closeModal();
    } catch (err) {
      setError(err.message || 'Failed to save order.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete the order for ${formData.dealerName}?`)) return;
    
    setIsSaving(true);
    try {
      await window.api.deleteOrder(modalData.id);
      onSuccess?.();
      closeModal();
    } catch (err) {
      setError(err.message || 'Failed to delete order.');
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
            maxWidth: '600px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Header */}
          <div style={{
            padding: '1.5rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
              {isEditing ? 'Edit Order' : 'New Order'}
            </h2>
            <button
              onClick={closeModal}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {error && (
              <div style={{ padding: '1rem', background: 'var(--status-red-bg)', color: 'var(--status-red)', borderRadius: 'var(--radius-md)' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Dealer Name *</label>
                <input required type="text" name="dealerName" value={formData.dealerName} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Product *</label>
                <input required type="text" name="productName" value={formData.productName} onChange={handleChange} style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Item Number</label>
                <input type="text" name="itemNumber" value={formData.itemNumber} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Quantity *</label>
                <input required type="number" min="1" name="quantity" value={formData.quantity} onChange={handleChange} style={inputStyle} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Deadline *</label>
                <input required type="date" name="deadline" value={formData.deadline} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Priority</label>
                <select name="priority" value={formData.priority} onChange={handleChange} style={inputStyle}>
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Status</label>
                <select name="status" value={formData.status} onChange={handleChange} style={inputStyle}>
                  <option value="pending">Pending</option>
                  <option value="in-production">In Production</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Notes</label>
              <textarea name="notes" rows="3" value={formData.notes} onChange={handleChange} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            {/* Footer Actions */}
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
                  {isSaving ? 'Saving...' : 'Save Order'}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.85rem',
  color: 'var(--text-muted)',
  marginBottom: '0.4rem',
  fontWeight: 500
};

const inputStyle = {
  width: '100%',
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: 'var(--radius-md)',
  padding: '0.65rem 0.8rem',
  color: 'var(--text-main)',
  fontSize: '0.9rem',
  outline: 'none',
  transition: 'border-color 0.2s',
  fontFamily: 'inherit'
};

const primaryBtnStyle = {
  background: 'var(--primary)',
  color: '#fff',
  border: 'none',
  borderRadius: 'var(--radius-md)',
  padding: '0.65rem 1.25rem',
  fontSize: '0.9rem',
  fontWeight: 500,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  transition: 'opacity 0.2s'
};

const secondaryBtnStyle = {
  background: 'transparent',
  color: 'var(--text-muted)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: 'var(--radius-md)',
  padding: '0.65rem 1.25rem',
  fontSize: '0.9rem',
  fontWeight: 500,
  cursor: 'pointer',
  transition: 'background 0.2s'
};
