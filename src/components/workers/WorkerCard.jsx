import React from 'react';
import { motion } from 'framer-motion';
import { Phone, ClipboardList, CheckCircle2, HardHat } from 'lucide-react';

export default function WorkerCard({ worker, onClick }) {
  const activeSlips = worker.slips.filter(s => s.status === 'issued' || s.status === 'in-progress').length;
  const completedSlips = worker.slips.filter(s => s.status === 'completed' || s.status === 'paid').length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
      onClick={onClick}
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        padding: '1.5rem',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem',
        transition: 'border-color 0.2s',
      }}
      onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
      onMouseOut={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)'}
    >
      {/* Avatar */}
      <div style={{
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--primary), #8b5cf6)',
        color: '#fff',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '1.5rem',
        fontWeight: 600,
        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
        flexShrink: 0
      }}>
        {worker.name.charAt(0).toUpperCase()}
      </div>

      {/* Info */}
      <div style={{ flex: 1 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
          {worker.name}
        </h3>
        
        {worker.phone && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <Phone size={14} />
            {worker.phone}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }} title="Total Slips">
            <ClipboardList size={14} /> {worker.slips.length}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: activeSlips > 0 ? 'var(--status-yellow)' : 'inherit' }} title="Active">
            <HardHat size={14} /> {activeSlips}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: completedSlips > 0 ? 'var(--status-green)' : 'inherit' }} title="Completed">
            <CheckCircle2 size={14} /> {completedSlips}
          </span>
        </div>
      </div>

      {/* Financials */}
      <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)' }}>
          ₹{(worker.totalEarned + worker.pendingPay).toLocaleString('en-IN')}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Value</div>
        
        {worker.pendingPay > 0 && (
          <div style={{ 
            fontSize: '0.75rem', 
            color: 'var(--status-yellow)',
            background: 'var(--status-yellow-bg)',
            padding: '2px 6px',
            borderRadius: '4px',
            marginTop: '0.25rem',
            display: 'inline-block'
          }}>
            ₹{worker.pendingPay.toLocaleString('en-IN')} pending
          </div>
        )}
      </div>
    </motion.div>
  );
}
