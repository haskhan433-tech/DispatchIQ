import React from 'react';
import { Minus, Square, X, Package, Play } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function TitleBar() {
  const { isMaximized, setIsMaximized } = useAppStore();

  const handleMinimize = () => {
    if (window.api) window.api.minimize();
  };

  const handleMaximize = () => {
    if (window.api) {
      window.api.maximize();
      setIsMaximized(!isMaximized);
    }
  };

  const handleClose = () => {
    if (window.api) window.api.close();
  };

  return (
    <div 
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'var(--bg-dark)',
        height: '48px',
        WebkitAppRegion: 'drag',
        userSelect: 'none',
        gridColumn: '1 / -1', // Span across full width in the app-shell grid
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        zIndex: 50,
      }}
    >
      <div style={{ paddingLeft: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--primary)', color: '#fff', borderRadius: '4px', width: '24px', height: '24px' }}>
          <Package size={16} strokeWidth={2.5} />
        </div>
        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', letterSpacing: '0.5px' }}>DispatchIQ</span>
      </div>

      <div style={{ display: 'flex', height: '100%', WebkitAppRegion: 'no-drag' }}>
        <button 
          onClick={() => window.location.reload()}
          style={buttonStyle}
          title="Replay Splash Animation"
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <Play size={14} color="var(--primary)" />
        </button>
        <button 
          onClick={handleMinimize}
          style={buttonStyle}
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <Minus size={16} color="var(--text-muted)" />
        </button>
        <button 
          onClick={handleMaximize}
          style={buttonStyle}
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <Square size={14} color="var(--text-muted)" />
        </button>
        <button 
          onClick={handleClose}
          style={{ ...buttonStyle, hoverColor: 'var(--status-red)' }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'var(--status-red)';
            e.currentTarget.querySelector('svg').style.color = '#fff';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.querySelector('svg').style.color = 'var(--text-muted)';
          }}
        >
          <X size={16} color="var(--text-muted)" />
        </button>
      </div>
    </div>
  );
}

const buttonStyle = {
  background: 'transparent',
  border: 'none',
  width: '48px',
  height: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  cursor: 'pointer',
  transition: 'background 0.2s',
};
