import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { Tours } from './components/Tours';
import { Competitions } from './components/Competitions';
import { PremiumPlans } from './components/PremiumPlans';
import { Community } from './components/Community';
import { Profile } from './components/Profile';
import { AdminDashboard } from './components/AdminDashboard';
import { Login } from './components/Login';
import { api } from './services/api';
import { User } from './types';
import { Play, Pause, LogOut } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const fetchUser = async () => {
    if (!user) return;
    try {
      const userData = await api.getUser(user.id);
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error("İstifadəçi məlumatlarını yeniləmək mümkün olmadı", error);
    }
  };

  // Mock tracking interval
  useEffect(() => {
    let interval: any;
    if (isTracking && user) {
      interval = setInterval(() => {
        const mockData = {
          userId: user.id,
          steps: Math.floor(Math.random() * 50) + 10,
          distance: (Math.random() * 0.05) + 0.01,
          calories: (Math.random() * 2) + 0.5,
          elevation: Math.random() > 0.8 ? Math.random() * 2 : 0
        };
        api.logActivity(mockData);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isTracking, user]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-nature-green">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex flex-col items-center gap-6"
        >
          <img 
            src="https://picsum.photos/seed/mountain-sketch/300/300" 
            alt="Logo" 
            className="w-32 h-32 object-contain invert"
          />
          <div className="text-white text-4xl font-serif font-bold">
            ıdmancım.az
          </div>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard user={user} />;
      case 'tours': return <Tours user={user} />;
      case 'competitions': return <Competitions />;
      case 'premium': return <PremiumPlans user={user} />;
      case 'community': return <Community />;
      case 'profile': return <Profile user={user} onUpdate={fetchUser} setActiveTab={setActiveTab} />;
      case 'admin': return <AdminDashboard onLogout={handleLogout} />;
      default: return <Dashboard user={user} />;
    }
  };

  if (activeTab === 'admin' && user?.role === 'admin') {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-20 md:pb-0 md:pt-20">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} user={user} />
      
      <div className="fixed top-4 right-4 z-50 hidden md:block">
        <button 
          onClick={handleLogout}
          className="bg-white/80 backdrop-blur-md p-3 rounded-full shadow-sm border border-gray-100 text-energy-red hover:bg-energy-red hover:text-white transition-all"
        >
          <LogOut size={20} />
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Tracking Button */}
      <div className="fixed bottom-24 right-6 z-40 md:bottom-8">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsTracking(!isTracking)}
          className={`w-16 h-16 rounded-full shadow-2xl flex items-center justify-center text-white transition-colors ${
            isTracking ? 'bg-energy-red animate-pulse' : 'bg-nature-green'
          }`}
        >
          {isTracking ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
        </motion.button>
        {isTracking && (
          <div className="absolute -top-12 right-0 bg-white px-3 py-1 rounded-full shadow-md text-[10px] font-bold uppercase tracking-widest text-energy-red whitespace-nowrap border border-energy-red/20">
            İzlənilir...
          </div>
        )}
      </div>
    </div>
  );
}
