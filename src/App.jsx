import React, { useState, useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import { auth } from './js/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import OrderMatrix from './components/orders/OrderMatrix';
import Dashboard from './components/dashboard/Dashboard';
import Inventory from './components/inventory/Inventory';
import WorkerDirectory from './components/workers/WorkerDirectory';
import WorkSlips from './components/production/WorkSlips';
import Settings from './components/settings/Settings';
import SplashOpener from './components/common/SplashOpener';
import OrderModal from './components/orders/OrderModal';
import { LogOut, User } from 'lucide-react';

function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-dark)' }}>
      <form onSubmit={handleSubmit} style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '12px', width: '400px', border: '1px solid var(--border)' }}>
        <h2 style={{ textAlign: 'center', color: 'var(--primary)', marginBottom: '1.5rem' }}>DispatchIQ</h2>
        <h3 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--text-main)' }}>{isLogin ? 'Login' : 'Create Account'}</h3>
        
        {error && <div style={{ background: 'var(--status-red)', color: 'white', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '14px' }}>{error}</div>}
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-main)', borderRadius: '6px' }} />
        </div>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: '0.75rem', background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-main)', borderRadius: '6px' }} />
        </div>
        
        <button type="submit" style={{ width: '100%', padding: '0.75rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
          {isLogin ? 'Login' : 'Sign Up'}
        </button>
        
        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <button type="button" onClick={() => setIsLogin(!isLogin)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '14px' }}>
            {isLogin ? 'Need an account? Sign up' : 'Already have an account? Login'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const activeView = useAppStore(state => state.activeView);
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard />;
      case 'orders': return <OrderMatrix />;
      case 'inventory': return <Inventory />;
      case 'workers': return <WorkerDirectory />;
      case 'production': return <WorkSlips />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  if (authLoading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-dark)', color: 'var(--primary)' }}>Loading...</div>;

  if (!user) {
    return (
      <div className="app-shell">
        <TitleBar />
        <AuthScreen />
      </div>
    );
  }

  return (
    <div className="app-shell">
      {showSplash && <SplashOpener onComplete={() => setShowSplash(false)} />}
      <TitleBar />
      <Sidebar />
      <main style={{ 
        overflowY: 'auto', 
        background: 'var(--bg-dark)',
        position: 'relative'
      }}>
        {/* Logout Button */}
        <div style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10 }}>
          <button 
            onClick={() => signOut(auth)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
        {renderView()}
      </main>
      <OrderModal />
    </div>
  );
}
