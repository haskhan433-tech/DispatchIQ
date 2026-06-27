import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, AlertTriangle, Plus, Minus } from 'lucide-react';

export default function InventoryCard({ item, onClick, onAdjustStock }) {
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [adjustAmount, setAdjustAmount] = useState('');

  const isLowStock = item.stock <= item.minStock;

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!adjustAmount || isNaN(adjustAmount)) return;
    
    await onAdjustStock(item.id, parseFloat(adjustAmount));
    setIsAdjusting(false);
    setAdjustAmount('');
  };

  const handleQuickAdjust = (e, amount) => {
    e.stopPropagation();
    onAdjustStock(item.id, amount);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: `1px solid ${isLowStock ? 'rgba(239, 68, 68, 0.3)' : 'rgba(255, 255, 255, 0.05)'}`,
        padding: '1.5rem',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
            {item.name}
          </h3>
          <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {item.sku && <span>{item.sku}</span>}
            {item.sku && item.category && <span>&bull;</span>}
            {item.category && <span>{item.category}</span>}
          </div>
        </div>
        
        {isLowStock && (
          <div style={{ background: 'var(--status-red-bg)', color: 'var(--status-red)', padding: '0.4rem', borderRadius: '50%' }}>
            <AlertTriangle size={18} />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 'auto' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Current Stock</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: isLowStock ? 'var(--status-red)' : 'var(--text-main)', lineHeight: 1 }}>
            {item.stock} <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>{item.unit}</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Min: {item.minStock} {item.unit}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            onClick={(e) => handleQuickAdjust(e, -1)}
            style={actionBtnStyle}
            title="Subtract 1"
          >
            <Minus size={16} />
          </button>
          <button 
            onClick={(e) => handleQuickAdjust(e, 1)}
            style={actionBtnStyle}
            title="Add 1"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

const actionBtnStyle = {
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  color: 'var(--text-main)',
  width: '32px',
  height: '32px',
  borderRadius: 'var(--radius-md)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s'
};
