import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Package } from 'lucide-react';
import { useElectronQuery } from '../../hooks/useElectronQuery';
import { useAppStore } from '../../store/useAppStore';
import InventoryCard from './InventoryCard';
import InventoryModal from './InventoryModal';

export default function Inventory() {
  const { data: rawInventory, isLoading, error, refetch } = useElectronQuery('getInventory');
  const { openModal } = useAppStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, low

  const filteredItems = useMemo(() => {
    if (!rawInventory) return [];
    
    return rawInventory.filter(item => {
      if (filter === 'low' && item.stock > item.minStock) return false;
      
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const name = (item.name || '').toLowerCase();
        const sku = (item.sku || '').toLowerCase();
        const cat = (item.category || '').toLowerCase();
        
        if (!name.includes(term) && !sku.includes(term) && !cat.includes(term)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [rawInventory, searchTerm, filter]);

  const handleAdjustStock = async (id, amount) => {
    try {
      await window.api.adjustStock(id, amount);
      refetch();
    } catch (err) {
      console.error('Failed to adjust stock', err);
      alert('Failed to adjust stock: ' + err.message);
    }
  };

  if (error) {
    return (
      <div style={{ padding: '2rem', color: 'var(--status-red)' }}>
        <h2>Failed to load inventory</h2>
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
            Inventory Management
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text" 
              placeholder="Search items..." 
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
            <option value="all">All Items</option>
            <option value="low">Low Stock Alert</option>
          </select>
          
          <button 
            onClick={() => openModal('add-inventory')}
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
            Add Item
          </button>
        </div>
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, color: 'var(--text-muted)' }}>
          Loading inventory...
        </div>
      ) : filteredItems.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flex: 1, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)' }}>
          <Package size={48} opacity={0.5} style={{ marginBottom: '1rem' }} />
          <h3>No items found</h3>
          <p style={{ marginTop: '0.5rem' }}>Try adjusting your filters or search term.</p>
        </div>
      ) : (
        <motion.div 
          layout
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1.5rem',
            alignContent: 'start',
            paddingBottom: '2rem'
          }}
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map(item => (
              <InventoryCard 
                key={item.id} 
                item={item} 
                onClick={() => openModal('edit-inventory', item)} 
                onAdjustStock={handleAdjustStock}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <InventoryModal onSuccess={refetch} />
    </div>
  );
}
