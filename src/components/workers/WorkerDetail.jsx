import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Printer, Play, Check, IndianRupee } from 'lucide-react';
import StatCard from '../dashboard/StatCard';

const SLIP_STATUS_MAP = {
  'issued': { label: 'Issued', next: 'in-progress', nextLabel: 'Start', color: 'var(--status-yellow)' },
  'in-progress': { label: 'In Progress', next: 'completed', nextLabel: 'Complete', color: 'var(--primary)' },
  'completed': { label: 'Completed', next: 'paid', nextLabel: 'Pay', color: 'var(--status-green)' },
  'paid': { label: 'Paid', next: null, color: 'var(--text-muted)' }
};

export default function WorkerDetail({ worker, onBack, onRefresh }) {
  const slips = worker.slips;
  const issued = slips.filter(s => s.status === 'issued').length;
  const inProg = slips.filter(s => s.status === 'in-progress').length;
  const completed = slips.filter(s => s.status === 'completed').length;
  const totalAmt = slips.reduce((sum, sl) => sum + (sl.totalAmount || 0), 0);

  const handleAdvanceStatus = async (slipId, newStatus) => {
    try {
      await window.api.updateWorkSlipStatus(slipId, newStatus);
      onRefresh(); // Trigger refetch of parent data
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'var(--bg-card)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
        <button 
          onClick={onBack}
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: 'none',
            color: 'var(--text-main)',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: 'pointer',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
        >
          <ArrowLeft size={20} />
        </button>

        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary), #8b5cf6)',
          color: '#fff',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '1.8rem',
          fontWeight: 600,
        }}>
          {worker.name.charAt(0).toUpperCase()}
        </div>

        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
            {worker.name}
          </h1>
          {worker.phone && <p style={{ color: 'var(--text-muted)' }}>{worker.phone}</p>}
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        <StatCard title="Total Slips" value={slips.length} color="var(--text-muted)" />
        <StatCard title="Issued" value={issued} color="var(--status-yellow)" />
        <StatCard title="In Progress" value={inProg} color="var(--primary)" />
        <StatCard title="Completed" value={completed} color="var(--status-green)" />
        <StatCard title="Total Value" value={`₹${totalAmt.toLocaleString('en-IN')}`} color="var(--status-green)" />
      </div>

      {/* Slips Table */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>Slip History</h2>
        <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255, 255, 255, 0.02)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Slip #</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Design</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Qty</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Rate</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Amount</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Date</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 500, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {slips.map(slip => {
                const st = SLIP_STATUS_MAP[slip.status] || SLIP_STATUS_MAP.issued;
                return (
                  <tr key={slip.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '1rem', fontFamily: 'monospace', color: 'var(--text-muted)' }}>{slip.slipNumber}</td>
                    <td style={{ padding: '1rem', fontWeight: 500 }}>{slip.upperDesign}</td>
                    <td style={{ padding: '1rem' }}>{slip.totalQuantity}</td>
                    <td style={{ padding: '1rem' }}>₹{slip.ratePerPiece}</td>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>₹{(slip.totalAmount || 0).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        color: st.color, 
                        background: `color-mix(in srgb, ${st.color} 15%, transparent)`, 
                        padding: '4px 8px', 
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        fontWeight: 600
                      }}>
                        {st.label}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      {new Date(slip.issuedAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        {/* Print Button Placeholder */}
                        <button style={iconBtnStyle} title="Print Slip">
                          <Printer size={16} />
                        </button>
                        
                        {st.next && (
                          <button 
                            onClick={() => handleAdvanceStatus(slip.id, st.next)}
                            style={{
                              ...iconBtnStyle,
                              background: 'var(--primary)',
                              color: '#fff',
                              borderColor: 'var(--primary)',
                              padding: '0 1rem',
                              width: 'auto',
                            }}
                          >
                            {st.next === 'in-progress' && <Play size={14} style={{ marginRight: '0.4rem' }}/>}
                            {st.next === 'completed' && <Check size={14} style={{ marginRight: '0.4rem' }}/>}
                            {st.next === 'paid' && <IndianRupee size={14} style={{ marginRight: '0.4rem' }}/>}
                            {st.nextLabel}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </motion.div>
  );
}

const iconBtnStyle = {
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
