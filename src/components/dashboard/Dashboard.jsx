import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Package, Truck, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useElectronQuery } from '../../hooks/useElectronQuery';
import { useAppStore } from '../../store/useAppStore';
import StatCard from './StatCard';
import { getUrgencyLevel } from '../../utils/helpers';
import OrderCard from '../orders/OrderCard';

export default function Dashboard() {
  const { data: orders, isLoading, error } = useElectronQuery('getOrders');
  const { setActiveView, openModal } = useAppStore();

  const metrics = useMemo(() => {
    if (!orders) return { total: 0, urgent: 0, pending: 0, completed: 0, urgentOrders: [] };

    let urgent = 0;
    let pending = 0;
    let completed = 0;
    const urgentOrders = [];

    orders.forEach(order => {
      if (order.status === 'delivered' || order.status === 'dispatched') {
        completed++;
      } else {
        pending++;
        const urgency = getUrgencyLevel(order);
        if (urgency === 'overdue' || urgency === 'sameDay') {
          urgent++;
          urgentOrders.push(order);
        }
      }
    });

    // Sort urgent orders by deadline
    urgentOrders.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    return { total: orders.length, urgent, pending, completed, urgentOrders };
  }, [orders]);

  if (error) {
    return (
      <div style={{ padding: '2rem', color: 'var(--status-red)' }}>
        <h2>Failed to load dashboard data</h2>
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
          Overview
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Welcome back. Here is your manufacturing status for today.
        </p>
      </div>

      {isLoading ? (
        <div style={{ color: 'var(--text-muted)' }}>Loading metrics...</div>
      ) : (
        <>
          {/* Metrics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
            <StatCard 
              title="Active Orders" 
              value={metrics.pending} 
              icon={Package} 
              color="var(--primary)"
              trendLabel="Currently in pipeline"
            />
            <StatCard 
              title="Urgent Actions" 
              value={metrics.urgent} 
              icon={AlertTriangle} 
              color="var(--status-red)"
              trend={metrics.urgent > 0 ? `+${metrics.urgent}` : '0'}
              trendLabel="Require immediate attention"
            />
            <StatCard 
              title="Completed Items" 
              value={metrics.completed} 
              icon={CheckCircle2} 
              color="var(--status-green)"
              trendLabel="Total delivered/dispatched"
            />
            <StatCard 
              title="Total Volume" 
              value={metrics.total} 
              icon={Truck} 
              color="var(--status-yellow)"
              trendLabel="Lifetime orders logged"
            />
          </div>

          {/* Action Required Section */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)' }}>Action Required</h2>
              <button 
                onClick={() => setActiveView('orders')}
                style={{
                  background: 'transparent',
                  color: 'var(--primary)',
                  border: 'none',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                View All Orders &rarr;
              </button>
            </div>

            {metrics.urgentOrders.length === 0 ? (
              <div style={{ 
                background: 'rgba(16, 185, 129, 0.05)', 
                border: '1px solid rgba(16, 185, 129, 0.2)',
                borderRadius: 'var(--radius-lg)',
                padding: '2rem',
                textAlign: 'center',
                color: 'var(--status-green)'
              }}>
                <CheckCircle2 size={32} style={{ margin: '0 auto 0.5rem auto' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>All Caught Up</h3>
                <p style={{ opacity: 0.8, fontSize: '0.9rem', marginTop: '0.25rem' }}>No overdue or same-day orders requiring attention.</p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '1.5rem',
              }}>
                {metrics.urgentOrders.map(order => (
                  <OrderCard key={order.id} order={order} onClick={() => { setActiveView('orders'); openModal('edit-order', order); }} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
