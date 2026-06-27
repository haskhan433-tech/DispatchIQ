import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, ClipboardList } from 'lucide-react';
import { useElectronQuery } from '../../hooks/useElectronQuery';
import { useAppStore } from '../../store/useAppStore';
import WorkSlipCard from './WorkSlipCard';
import WorkSlipModal from './WorkSlipModal';

export default function WorkSlips() {
  const { data: rawSlips, isLoading, error, refetch } = useElectronQuery('getWorkSlips');
  const { openModal } = useAppStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  const filteredSlips = useMemo(() => {
    if (!rawSlips) return [];
    
    return rawSlips.filter(slip => {
      if (filter !== 'all' && slip.status !== filter) return false;
      
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const worker = (slip.workerName || '').toLowerCase();
        const design = (slip.upperDesign || '').toLowerCase();
        const num = (slip.slipNumber || '').toLowerCase();
        
        if (!worker.includes(term) && !design.includes(term) && !num.includes(term)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => new Date(b.issuedAt || 0) - new Date(a.issuedAt || 0)); // Sort newest first
  }, [rawSlips, searchTerm, filter]);

  const handleAdvanceStatus = async (id, newStatus) => {
    try {
      await window.api.updateWorkSlipStatus(id, newStatus);
      refetch();
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const handleDelete = async (id, num) => {
    if (!window.confirm(`Delete slip ${num}? This cannot be undone.`)) return;
    try {
      await window.api.deleteWorkSlip(id);
      refetch();
    } catch (err) {
      alert('Failed to delete slip.');
    }
  };

  if (error) {
    return (
      <div style={{ padding: '2rem', color: 'var(--status-red)' }}>
        <h2>Failed to load work slips</h2>
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
            Production Log
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {filteredSlips.length} {filteredSlips.length === 1 ? 'slip' : 'slips'} found
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text" 
              placeholder="Search worker, design, slip #..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 'var(--radius-md)',
                padding: '0.6rem 1rem 0.6rem 2.25rem',
                color: 'var(--text-main)',
                fontSize: '0.9rem',
                outline: 'none',
                width: '260px',
                transition: 'border-color 0.2s',
              }}
            />
          </div>
          
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 'var(--radius-md)',
              padding: '0.6rem 1rem',
              color: 'var(--text-main)',
              fontSize: '0.9rem',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="all">All Statuses</option>
            <option value="issued">Issued</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="paid">Paid</option>
          </select>
          
          <button 
            onClick={() => openModal('add-workslip')}
            style={{
              background: 'var(--primary)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '0 1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Plus size={18} />
            New Slip
          </button>
        </div>
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, color: 'var(--text-muted)' }}>
          Loading work slips...
        </div>
      ) : filteredSlips.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '4rem 0', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)' }}>
          <ClipboardList size={48} opacity={0.5} style={{ marginBottom: '1rem' }} />
          <h3>No slips found</h3>
          <p style={{ marginTop: '0.5rem' }}>Try adjusting your filters or click "New Slip".</p>
        </div>
      ) : (
        <motion.div 
          layout
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem',
            alignContent: 'start',
            paddingBottom: '2rem'
          }}
        >
          <AnimatePresence mode="popLayout">
            {filteredSlips.map(slip => (
              <WorkSlipCard 
                key={slip.id} 
                slip={slip} 
                onEdit={() => openModal('edit-workslip', slip)}
                onDelete={handleDelete}
                onAdvanceStatus={handleAdvanceStatus}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <WorkSlipModal onSuccess={refetch} />
    </div>
  );
}
