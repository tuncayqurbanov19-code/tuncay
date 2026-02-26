import React, { useState } from 'react';
import { User as UserIcon, Scale, Ruler, Calendar, Target, ShieldCheck, LogOut } from 'lucide-react';
import { User } from '../types';
import { api } from '../services/api';

interface ProfileProps {
  user: User;
  onUpdate: () => void;
  onLogout: () => void;
  setActiveTab: (tab: string) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onUpdate, onLogout, setActiveTab }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    weight: user.weight,
    height: user.height,
    age: user.age,
    goals: user.goals || '',
    health_issues: user.health_issues || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.updateHealth(user.id, formData);
    onUpdate();
    alert("Profil yeniləndi!");
  };

  return (
    <div className="space-y-8 pb-24">
      <header className="flex items-center gap-6">
        <div className="w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden">
          <img src={`https://picsum.photos/seed/${user.name}/200/200`} alt={user.name} />
        </div>
        <div>
          <h1 className="font-serif text-3xl font-bold">{user.name}</h1>
          <p className="text-gray-500">{user.email}</p>
          <div className="mt-2 flex gap-2">
            <span className="bg-nature-green/10 text-nature-green text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-widest">
              {user.role === 'admin' ? 'Admin' : (user.is_premium ? 'Premium Üzv' : 'Standart Üzv')}
            </span>
            {user.role === 'admin' && (
              <button 
                onClick={() => setActiveTab('admin')}
                className="bg-nature-green text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest hover:bg-nature-green/90 transition-colors flex items-center gap-1"
              >
                <ShieldCheck size={10} /> Admin Paneli
              </button>
            )}
          </div>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
        <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
          <ShieldCheck className="text-nature-green" />
          Şəxsi Məlumatlar
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1">
              <UserIcon size={14} /> Ad Soyad
            </label>
            <input 
              type="text" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full bg-gray-50 border-0 rounded-xl p-3 focus:ring-2 focus:ring-nature-green outline-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1">
              <Calendar size={14} /> Yaş
            </label>
            <input 
              type="number" 
              value={formData.age}
              onChange={e => setFormData({...formData, age: Number(e.target.value)})}
              className="w-full bg-gray-50 border-0 rounded-xl p-3 focus:ring-2 focus:ring-nature-green outline-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1">
              <Scale size={14} /> Çəki (kg)
            </label>
            <input 
              type="number" 
              value={formData.weight}
              onChange={e => setFormData({...formData, weight: Number(e.target.value)})}
              className="w-full bg-gray-50 border-0 rounded-xl p-3 focus:ring-2 focus:ring-nature-green outline-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1">
              <Ruler size={14} /> Boy (cm)
            </label>
            <input 
              type="number" 
              value={formData.height}
              onChange={e => setFormData({...formData, height: Number(e.target.value)})}
              className="w-full bg-gray-50 border-0 rounded-xl p-3 focus:ring-2 focus:ring-nature-green outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1">
            <Target size={14} /> Məqsədlər
          </label>
          <textarea 
            value={formData.goals}
            onChange={e => setFormData({...formData, goals: e.target.value})}
            className="w-full bg-gray-50 border-0 rounded-xl p-3 focus:ring-2 focus:ring-nature-green outline-none min-h-[100px]"
            placeholder="Arıqlamaq, əzələ yığmaq, marafon qaçmaq..."
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1">
            <ShieldCheck size={14} /> Sağlamlıq Problemləri
          </label>
          <textarea 
            value={formData.health_issues}
            onChange={e => setFormData({...formData, health_issues: e.target.value})}
            className="w-full bg-gray-50 border-0 rounded-xl p-3 focus:ring-2 focus:ring-nature-green outline-none min-h-[100px]"
            placeholder="Varsa xroniki xəstəlikləriniz..."
          />
        </div>

        <button 
          type="submit"
          className="w-full bg-nature-green text-white py-4 rounded-2xl font-bold text-lg hover:bg-nature-green/90 transition-colors"
        >
          Məlumatları Yenilə
        </button>
      </form>

      <div className="flex gap-4">
        <button 
          onClick={onLogout}
          className="flex-1 bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-center gap-2 font-bold text-gray-500 hover:bg-gray-50 transition-colors"
        >
          <LogOut size={20} />
          Çıxış Et
        </button>
        <button className="flex-1 bg-energy-red/10 p-4 rounded-2xl border border-energy-red/20 flex items-center justify-center gap-2 font-bold text-energy-red hover:bg-energy-red/20 transition-colors">
          Hesabı Sil
        </button>
      </div>
    </div>
  );
};
