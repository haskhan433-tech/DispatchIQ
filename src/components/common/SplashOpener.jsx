import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PackageOpen, Package } from 'lucide-react';

export default function SplashOpener({ onComplete }) {
  const [stage, setStage] = useState('dropping'); // 'dropping', 'opening', 'done'

  useEffect(() => {
    // Stage 1: Drop for 1s
    const t1 = setTimeout(() => {
      setStage('opening');
    }, 1200);

    // Stage 2: Open for 0.8s, then finish
    const t2 = setTimeout(() => {
      setStage('done');
      onComplete();
    }, 2200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {stage !== 'done' && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--bg-dark)',
            zIndex: 9999,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'column',
          }}
        >
          {/* Box Animation */}
          <motion.div
            initial={{ y: -500, rotate: -15, scale: 0.5, opacity: 0 }}
            animate={{ 
              y: 0, 
              rotate: 0, 
              scale: stage === 'opening' ? 1.5 : 1,
              opacity: 1
            }}
            transition={{ 
              type: 'spring', 
              damping: 12, 
              stiffness: 100,
              delay: 0.2
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              color: 'var(--primary)'
            }}
          >
            {stage === 'dropping' ? (
              <Package size={100} strokeWidth={1.5} />
            ) : (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                <PackageOpen size={120} strokeWidth={1.5} color="var(--status-green)" />
              </motion.div>
            )}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: stage === 'opening' ? 1 : 0.5, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            style={{
              marginTop: '2rem',
              fontSize: '2.5rem',
              fontWeight: 800,
              background: 'linear-gradient(to right, #fff, var(--text-muted))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '2px'
            }}
          >
            DispatchIQ
          </motion.h1>
          
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: '200px', opacity: 1 }}
            transition={{ delay: 0.8, duration: 1.2 }}
            style={{
              height: '2px',
              background: 'var(--primary)',
              marginTop: '1.5rem',
              borderRadius: '2px'
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
