import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Plus } from 'lucide-react';
import { useElectronQuery } from '../../hooks/useElectronQuery';
import { useAppStore } from '../../store/useAppStore';
import OrderCard from './OrderCard';
import OrderModal from './OrderModal';

export default function OrderMatrix() {
  const { data: rawOrders, isLoading, error, refetch } = useElectronQuery('getOrders');
  const { openModal } = useAppStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, completed

  const filteredOrders = useMemo(() => {
    if (!rawOrders) return [];
    
    return rawOrders.filter(order => {
      // Status Filter
      if (statusFilter === 'active' && (order.status === 'delivered' || order.status === 'dispatched')) return false;
      if (statusFilter === 'completed' && order.status !== 'delivered' && order.status !== 'dispatched') return false;
      
      // Search Filter
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const dealer = (order.dealerName || '').toLowerCase();
        const product = (order.productName || '').toLowerCase();
        const item = (order.itemNumber || '').toLowerCase();
        
        if (!dealer.includes(term) && !product.includes(term) && !item.includes(term)) {
          return false;
        }
      }
      
      return true;
    }).sort((a, b) => new Date(a.deadline) - new Date(b.deadline)); // Sort by deadline ascending
  }, [rawOrders, searchTerm, statusFilter]);

  if (error) {
    return (
      <div style={{ padding: '2rem', color: 'var(--status-red)' }}>
        <h2>Failed to load orders</h2>
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
            Order Matrix
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'} found
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          {/* Search Input */}
          <div style={{ position: 'relative' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text" 
              placeholder="Search dealer, product..." 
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
          
          {/* Status Filter */}
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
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
            <option value="all">All Orders</option>
            <option value="active">Active Only</option>
            <option value="completed">Completed</option>
          </select>
          
          {/* Add Order Button */}
          <button 
            onClick={() => openModal('add-order')}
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
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'var(--primary-hover)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'var(--primary)'}
          >
            <Plus size={18} />
            New Order
          </button>
        </div>
      </div>

      {/* Grid Layout */}
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, color: 'var(--text-muted)' }}>
          Loading orders matrix...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flex: 1, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)' }}>
          <Package size={48} opacity={0.5} style={{ marginBottom: '1rem' }} />
          <h3>No orders found</h3>
          <p style={{ marginTop: '0.5rem' }}>Try adjusting your filters or search term.</p>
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
            {filteredOrders.map(order => (
              <OrderCard key={order.id} order={order} onClick={() => openModal('edit-order', order)} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Modal */}
      <OrderModal onSuccess={refetch} />
    </div>
  );
}
