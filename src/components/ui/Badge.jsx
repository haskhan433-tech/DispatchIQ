import React from 'react';

export default function Badge({ children, variant = 'default', style = {} }) {
  let bg = 'rgba(255, 255, 255, 0.1)';
  let color = 'var(--text-main)';

  switch (variant) {
    case 'success':
      bg = 'var(--status-green-bg)';
      color = 'var(--status-green)';
      break;
    case 'warning':
      bg = 'var(--status-yellow-bg)';
      color = 'var(--status-yellow)';
      break;
    case 'danger':
      bg = 'var(--status-red-bg)';
      color = 'var(--status-red)';
      break;
    case 'primary':
      bg = 'rgba(59, 130, 246, 0.15)';
      color = 'var(--primary)';
      break;
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.15rem 0.6rem',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        background: bg,
        color: color,
        ...style
      }}
    >
      {children}
    </span>
  );
}
