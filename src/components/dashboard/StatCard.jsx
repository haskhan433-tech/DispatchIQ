import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, icon: Icon, trend, trendLabel, color = 'var(--primary)' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.5rem',
        borderLeft: `4px solid ${color}`,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Background Icon Watermark */}
      {Icon && (
        <Icon 
          size={80} 
          style={{ 
            position: 'absolute', 
            right: '-10px', 
            bottom: '-10px', 
            opacity: 0.05, 
            color: color,
            transform: 'rotate(-15deg)'
          }} 
        />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
        <div>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            {title}
          </h3>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1 }}>
            {value}
          </div>
        </div>
        
        {Icon && (
          <div style={{ 
            background: `color-mix(in srgb, ${color} 20%, transparent)`, 
            padding: '0.5rem', 
            borderRadius: 'var(--radius-md)',
            color: color 
          }}>
            <Icon size={20} />
          </div>
        )}
      </div>

      {(trend || trendLabel) && (
        <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', position: 'relative', zIndex: 1 }}>
          {trend && (
            <span style={{ 
              color: trend.startsWith('+') ? 'var(--status-green)' : 'var(--status-red)',
              fontWeight: 600,
              background: trend.startsWith('+') ? 'var(--status-green-bg)' : 'var(--status-red-bg)',
              padding: '2px 6px',
              borderRadius: '4px'
            }}>
              {trend}
            </span>
          )}
          {trendLabel && <span style={{ color: 'var(--text-muted)' }}>{trendLabel}</span>}
        </div>
      )}
    </motion.div>
  );
}
