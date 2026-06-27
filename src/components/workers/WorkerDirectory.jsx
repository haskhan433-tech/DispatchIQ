import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Users, HardHat } from 'lucide-react';
import { useElectronQuery } from '../../hooks/useElectronQuery';
import WorkerCard from './WorkerCard';
import WorkerDetail from './WorkerDetail';
import StatCard from '../dashboard/StatCard';

export default function WorkerDirectory() {
  const { data: slips, isLoading, error, refetch } = useElectronQuery('getWorkSlips');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWorkerName, setSelectedWorkerName] = useState(null);

  const { workers, stats } = useMemo(() => {
    if (!slips) return { workers: [], stats: { total: 0, active: 0 } };

    const workerMap = {};

    slips.forEach(slip => {
      const name = slip.workerName || 'Unknown';
      if (!workerMap[name]) {
        workerMap[name] = { 
          name, 
          phone: slip.workerPhone || '', 
          slips: [], 
          totalQty: 0, 
          totalEarned: 0, 
          pendingPay: 0 
        };
      }
      
      const w = workerMap[name];
      w.slips.push(slip);
      w.totalQty += slip.totalQuantity || 0;
      
      if (slip.status === 'paid') {
        w.totalEarned += slip.totalAmount || 0;
      } else if (slip.status === 'completed') {
        w.pendingPay += slip.totalAmount || 0;
      }
      if (slip.workerPhone && !w.phone) {
        w.phone = slip.workerPhone;
      }
    });

    let workerArr = Object.values(workerMap);
    
    // Calculate Stats before filtering
    const total = workerArr.length;
    const active = workerArr.filter(w => w.slips.some(s => s.status === 'issued' || s.status === 'in-progress')).length;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      workerArr = workerArr.filter(w => w.name.toLowerCase().includes(term));
    }
    
    workerArr.sort((a, b) => b.slips.length - a.slips.length);

    return { workers: workerArr, stats: { total, active } };
  }, [slips, searchTerm]);

  if (error) {
    return (
      <div style={{ padding: '2rem', color: 'var(--status-red)' }}>
        <h2>Failed to load workers</h2>
        <p>{error.message}</p>
      </div>
    );
  }

  // Find the selected worker object if any
  const selectedWorker = selectedWorkerName 
    ? workers.find(w => w.name === selectedWorkerName) 
    : null;

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
      
      <AnimatePresence mode="wait">
        {selectedWorker ? (
          <WorkerDetail 
            key="detail" 
            worker={selectedWorker} 
            onBack={() => setSelectedWorkerName(null)} 
            onRefresh={refetch}
          />
        ) : (
          <motion.div 
            key="grid"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                  Worker Directory
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {stats.total} total workers registered
                </p>
              </div>
              
              <div style={{ position: 'relative' }}>
                <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  type="text" 
                  placeholder="Search workers..." 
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
                    width: '250px',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
                />
              </div>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
              <StatCard title="Total Workers" value={stats.total} icon={Users} color="var(--status-yellow)" />
              <StatCard title="Active Now" value={stats.active} icon={HardHat} color="var(--status-green)" trendLabel="Currently assigned slips" />
            </div>

            {isLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, color: 'var(--text-muted)' }}>
                Loading workers...
              </div>
            ) : workers.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '4rem 0', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)' }}>
                <Users size={48} opacity={0.5} style={{ marginBottom: '1rem' }} />
                <h3>No workers found</h3>
                <p style={{ marginTop: '0.5rem' }}>Workers automatically appear here when they are assigned a work slip.</p>
              </div>
            ) : (
              <motion.div 
                layout
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
                  gap: '1.5rem',
                }}
              >
                <AnimatePresence mode="popLayout">
                  {workers.map(worker => (
                    <WorkerCard 
                      key={worker.name} 
                      worker={worker} 
                      onClick={() => setSelectedWorkerName(worker.name)} 
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
