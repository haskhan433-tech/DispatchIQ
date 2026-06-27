import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Plus, Trash2, Camera } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useElectronQuery } from '../../hooks/useElectronQuery';

const SIZES = ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43'];

export default function WorkSlipModal({ onSuccess }) {
  const { activeModal, modalData, closeModal } = useAppStore();
  const { data: workers } = useElectronQuery('getWorkers');
  
  const isEditing = activeModal === 'edit-workslip' && !!modalData;

  const [formData, setFormData] = useState({
    workerName: '',
    workerPhone: '',
    upperDesign: '',
    ratePerPiece: '',
    dueDate: '',
    notes: '',
    linkedOrderId: ''
  });

  const [photo, setPhoto] = useState('');
  const [colorRows, setColorRows] = useState([{ color: '', sizes: {} }]);
  
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditing && modalData) {
      setFormData({
        workerName: modalData.workerName || '',
        workerPhone: modalData.workerPhone || '',
        upperDesign: modalData.upperDesign || '',
        ratePerPiece: modalData.ratePerPiece || '',
        dueDate: modalData.dueDate ? modalData.dueDate.split('T')[0] : '',
        notes: modalData.notes || '',
        linkedOrderId: modalData.linkedOrderId || ''
      });
      setPhoto(modalData.upperPhoto || '');
      setColorRows(modalData.items?.length > 0 ? 
        modalData.items.map(it => ({ color: it.color, sizes: { ...it.sizes } })) : 
        [{ color: '', sizes: {} }]
      );
    } else {
      setFormData({
        workerName: '',
        workerPhone: '',
        upperDesign: '',
        ratePerPiece: '',
        dueDate: '',
        notes: '',
        linkedOrderId: ''
      });
      setPhoto('');
      setColorRows([{ color: '', sizes: {} }]);
    }
    setError('');
  }, [isEditing, modalData]);

  if (activeModal !== 'add-workslip' && activeModal !== 'edit-workslip') return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) closeModal();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Photo must be under 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => setPhoto(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleColorChange = (index, field, value) => {
    const newRows = [...colorRows];
    newRows[index][field] = value;
    setColorRows(newRows);
  };

  const handleSizeChange = (rowIndex, size, value) => {
    const newRows = [...colorRows];
    newRows[rowIndex].sizes[size] = parseInt(value, 10) || 0;
    setColorRows(newRows);
  };

  const addColorRow = () => setColorRows([...colorRows, { color: '', sizes: {} }]);
  
  const removeColorRow = (index) => {
    if (colorRows.length <= 1) return;
    setColorRows(colorRows.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    let totalQty = 0;
    colorRows.forEach(row => {
      Object.values(row.sizes).forEach(v => totalQty += (parseInt(v) || 0));
    });
    const rate = parseFloat(formData.ratePerPiece) || 0;
    return { qty: totalQty, amount: totalQty * rate };
  };

  const totals = calculateTotals();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      if (!formData.workerName || !formData.upperDesign || !formData.ratePerPiece) {
        throw new Error('Please fill in required fields (Worker, Design, Rate).');
      }

      // Format Items
      const items = colorRows.filter(r => r.color.trim()).map(row => {
        const cleanSizes = {};
        let sub = 0;
        Object.entries(row.sizes).forEach(([sz, qty]) => {
          const q = parseInt(qty) || 0;
          if (q > 0) { cleanSizes[sz] = q; sub += q; }
        });
        return { color: row.color.trim().toUpperCase(), sizes: cleanSizes, subtotal: sub };
      });

      const totalQuantity = items.reduce((s, it) => s + it.subtotal, 0);
      if (totalQuantity <= 0) throw new Error('Add at least one color with size quantities.');

      const payload = {
        ...formData,
        ratePerPiece: parseFloat(formData.ratePerPiece),
        upperPhoto: photo,
        items,
        totalQuantity,
        totalAmount: totalQuantity * parseFloat(formData.ratePerPiece),
        dueDate: formData.dueDate || null
      };

      if (isEditing) {
        await window.api.updateWorkSlip(modalData.id, payload);
      } else {
        await window.api.addWorkSlip(payload);
      }
      
      onSuccess?.();
      closeModal();
    } catch (err) {
      setError(err.message || 'Failed to save work slip.');
    } finally {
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
            maxWidth: '800px',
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
              {isEditing ? `Edit Slip ${modalData.slipNumber}` : 'New Work Slip'}
            </h2>
            <button onClick={closeModal} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {error && (
              <div style={{ padding: '1rem', background: 'var(--status-red-bg)', color: 'var(--status-red)', borderRadius: 'var(--radius-md)' }}>{error}</div>
            )}

            {/* Worker & Design Info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={labelStyle}>Worker Name *</label>
                  <input required type="text" name="workerName" list="worker-list" value={formData.workerName} onChange={handleChange} style={inputStyle} />
                  <datalist id="worker-list">
                    {workers?.map(w => <option key={w.name} value={w.name} />)}
                  </datalist>
                </div>
                <div>
                  <label style={labelStyle}>Worker Phone</label>
                  <input type="tel" name="workerPhone" value={formData.workerPhone} onChange={handleChange} style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={labelStyle}>Upper Design *</label>
                  <input required type="text" name="upperDesign" value={formData.upperDesign} onChange={handleChange} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Reference Photo</label>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <label style={{ ...secondaryBtnStyle, display: 'flex', gap: '0.5rem', alignItems: 'center', margin: 0, width: 'auto' }}>
                      <Camera size={16} /> {photo ? 'Change Photo' : 'Upload'}
                      <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
                    </label>
                    {photo && <img src={photo} alt="Preview" style={{ height: '40px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }} />}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Rate Per Piece (₹) *</label>
                <input required type="number" step="0.5" min="0" name="ratePerPiece" value={formData.ratePerPiece} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Due Date</label>
                <input type="date" name="dueDate" value={formData.dueDate} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Linked Order ID</label>
                <input type="text" name="linkedOrderId" value={formData.linkedOrderId} onChange={handleChange} style={inputStyle} placeholder="Optional" />
              </div>
            </div>

            {/* Matrix */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>Color & Size Breakdown *</label>
                <button type="button" onClick={addColorRow} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.85rem', fontWeight: 500 }}>
                  <Plus size={14} /> Add Color
                </button>
              </div>
              
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                {colorRows.map((row, idx) => (
                  <div key={idx} style={{ padding: '1rem', borderBottom: idx < colorRows.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                      <input 
                        type="text" 
                        placeholder="Color (e.g. BLACK)" 
                        value={row.color} 
                        onChange={(e) => handleColorChange(idx, 'color', e.target.value)}
                        style={{ ...inputStyle, width: '200px' }}
                      />
                      {colorRows.length > 1 && (
                        <button type="button" onClick={() => removeColorRow(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--status-red)', cursor: 'pointer', padding: '0.5rem' }}>
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {SIZES.map(sz => (
                        <div key={sz} style={{ flex: 1, minWidth: '60px' }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '0.2rem' }}>Size {sz}</div>
                          <input 
                            type="number" 
                            min="0" 
                            placeholder="0" 
                            value={row.sizes[sz] || ''}
                            onChange={(e) => handleSizeChange(idx, sz, e.target.value)}
                            style={{ ...inputStyle, textAlign: 'center', padding: '0.5rem' }}
                          />
                        </div>
                      ))}
                      <div style={{ flex: 1, minWidth: '80px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Subtotal</div>
                        <div style={{ fontWeight: 600, height: '35px', display: 'flex', alignItems: 'center' }}>
                          {Object.values(row.sizes).reduce((s,v) => s + (parseInt(v)||0), 0)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label style={labelStyle}>Notes</label>
              <textarea name="notes" rows="2" value={formData.notes} onChange={handleChange} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', gap: '2rem' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Quantity</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{totals.qty}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Amount</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--status-green)' }}>₹{totals.amount.toLocaleString('en-IN')}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" onClick={closeModal} style={secondaryBtnStyle}>Cancel</button>
                <button type="submit" disabled={isSaving} style={primaryBtnStyle}>
                  <Save size={18} />
                  {isSaving ? 'Saving...' : (isEditing ? 'Save Changes' : 'Issue Slip')}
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
