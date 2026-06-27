import React from 'react';
import { motion } from 'framer-motion';
import { Printer, Edit, Trash2, Image as ImageIcon, Play, Check, IndianRupee } from 'lucide-react';

const STATUS_MAP = {
  'issued': { label: 'Issued', icon: '📋', next: 'in-progress', nextLabel: 'Start Work', color: 'var(--status-yellow)' },
  'in-progress': { label: 'In Progress', icon: '🔨', next: 'completed', nextLabel: 'Mark Done', color: 'var(--primary)' },
  'completed': { label: 'Completed', icon: '✅', next: 'paid', nextLabel: 'Mark Paid', color: 'var(--status-green)' },
  'paid': { label: 'Paid', icon: '💰', next: null, color: 'var(--text-muted)' }
};

export default function WorkSlipCard({ slip, onEdit, onDelete, onAdvanceStatus, onPrint }) {
  const st = STATUS_MAP[slip.status] || STATUS_MAP.issued;
  const colorSummary = (slip.items || []).map(it => `${it.color} (${it.subtotal})`).join(', ');

  const handleAdvance = (e) => {
    e.stopPropagation();
    if (st.next) onAdvanceStatus(slip.id, st.next);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(slip.id, slip.slipNumber);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        position: 'relative',
        overflow: 'hidden',
        borderTop: `4px solid ${st.color}`
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{slip.slipNumber}</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-main)', marginTop: '0.2rem' }}>
            {slip.upperDesign}
          </h3>
        </div>
        <div style={{ 
          background: `color-mix(in srgb, ${st.color} 15%, transparent)`, 
          color: st.color, 
          padding: '4px 10px', 
          borderRadius: 'var(--radius-full)',
          fontSize: '0.8rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '0.3rem'
        }}>
          {st.label}
        </div>
      </div>

      {/* Worker & Image */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
        {slip.upperPhoto ? (
          <img src={slip.upperPhoto} alt="design" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '40px', height: '40px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--text-muted)' }}>
            <ImageIcon size={20} />
          </div>
        )}
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Assigned to</div>
          <div style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-main)' }}>{slip.workerName}</div>
        </div>
      </div>

      {/* Colors */}
      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        {colorSummary || 'No colors specified'}
      </div>

      {/* Metrics */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Qty</div>
          <div style={{ fontWeight: 600 }}>{slip.totalQuantity}</div>
        </div>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rate</div>
          <div style={{ fontWeight: 600 }}>₹{slip.ratePerPiece}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total</div>
          <div style={{ fontWeight: 700, color: 'var(--status-green)' }}>₹{(slip.totalAmount || 0).toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Footer Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => onEdit(slip)} style={iconBtnStyle} title="Edit"><Edit size={16} /></button>
          {/* Print slip omitted for now, normally triggers IPC */}
          <button onClick={handleDelete} style={{ ...iconBtnStyle, color: 'var(--status-red)' }} title="Delete"><Trash2 size={16} /></button>
        </div>
        
        {st.next && (
          <button 
            onClick={handleAdvance}
            style={{
              background: 'var(--primary)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '0.5rem 1rem',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'background 0.2s'
            }}
          >
            {st.next === 'in-progress' && <Play size={14} />}
            {st.next === 'completed' && <Check size={14} />}
            {st.next === 'paid' && <IndianRupee size={14} />}
            {st.nextLabel}
          </button>
        )}
      </div>
    </motion.div>
  );
}

const iconBtnStyle = {
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  color: 'var(--text-muted)',
  width: '32px',
  height: '32px',
  borderRadius: 'var(--radius-md)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s'
};
