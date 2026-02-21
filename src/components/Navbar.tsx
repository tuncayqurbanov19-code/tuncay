import React from 'react';
import { LayoutDashboard, Map, Dumbbell, Users, User as UserIcon, Trophy, ShieldCheck } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, user }) => {
  const tabs = [
    { id: 'dashboard', label: 'Panel', icon: LayoutDashboard },
    { id: 'tours', label: 'Turlar', icon: Map },
    { id: 'competitions', label: 'Yarışlar', icon: Trophy },
    { id: 'premium', label: 'Şəxsi Plan', icon: Dumbbell },
    { id: 'community', label: 'Topluluq', icon: Users },
    { id: 'profile', label: 'Profil', icon: UserIcon },
  ];

  if (user.role === 'admin') {
    tabs.push({ id: 'admin', label: 'Admin', icon: ShieldCheck });
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 px-4 py-2 z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="hidden md:flex items-center gap-3 font-serif text-2xl font-bold text-nature-green">
          <img 
            src="https://picsum.photos/seed/mountain-sketch/100/100" 
            alt="ıdmancım.az logo" 
            className="w-12 h-12 object-contain mix-blend-multiply opacity-80"
          />
          ıdmancım.az
        </div>
        <div className="flex justify-around w-full md:w-auto md:gap-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-1 p-2 transition-all ${
                  isActive ? 'text-nature-green scale-110' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <Icon size={22} />
                <span className="text-[9px] uppercase font-bold tracking-widest">{tab.label}</span>
                {isActive && (
                  <motion.div 
                    layoutId="nav-dot"
                    className="h-1 w-1 bg-nature-green rounded-full mt-1" 
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

import { motion } from 'motion/react';
