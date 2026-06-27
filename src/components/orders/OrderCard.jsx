import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Package, Factory, AlertCircle } from 'lucide-react';
import Badge from '../ui/Badge';
import { getUrgencyLevel, getUrgencyColor, getStatusColor, formatIndianDate } from '../../utils/helpers';

export default function OrderCard({ order, onClick }) {
  const urgency = getUrgencyLevel(order);
  const urgencyColor = getUrgencyColor(urgency);
  
  // Format urgency text
  let urgencyText = '';
  switch (urgency) {
    case 'overdue': urgencyText = 'Overdue'; break;
    case 'sameDay': urgencyText = 'Due Today'; break;
    case 'oneDay': urgencyText = 'Due Tomorrow'; break;
    case 'threeDays': urgencyText = 'Due Soon'; break;
    case 'onTrack': urgencyText = 'On Track'; break;
    default: urgencyText = 'Complete'; break;
  }

  // Determine badge variants
  let statusVariant = 'default';
  if (order.status === 'delivered' || order.status === 'dispatched') statusVariant = 'success';
  else if (order.status === 'in-production') statusVariant = 'warning';
  
  let urgencyVariant = 'default';
  if (urgency === 'overdue' || urgency === 'sameDay') urgencyVariant = 'danger';
  else if (urgency === 'oneDay') urgencyVariant = 'warning';
  else if (urgency === 'threeDays') urgencyVariant = 'primary';
  else if (urgency === 'onTrack') urgencyVariant = 'success';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
      onClick={onClick}
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.25rem',
        cursor: 'pointer',
        borderLeft: `4px solid ${urgencyColor}`,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        transition: 'border-color 0.3s',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: '0 0 0.25rem 0', color: 'var(--text-main)' }}>
            {order.dealerName}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <Package size={14} />
            <span>{order.productName}</span>
            {order.itemNumber && (
              <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>
                {order.itemNumber}
              </span>
            )}
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
            {order.quantity} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>units</span>
          </div>
          <Badge variant={statusVariant}>{order.status || 'Pending'}</Badge>
        </div>
      </div>

      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        paddingTop: '0.75rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          <Calendar size={14} />
          <span>{formatIndianDate(order.deadline)}</span>
        </div>
        
        {urgencyText !== 'Complete' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: urgencyColor, fontSize: '0.85rem', fontWeight: 600 }}>
            {(urgency === 'overdue' || urgency === 'sameDay') && <AlertCircle size={14} />}
            {urgencyText}
          </div>
        )}
      </div>
    </motion.div>
  );
}
