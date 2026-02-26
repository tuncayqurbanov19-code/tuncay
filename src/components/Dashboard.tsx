import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Footprints, MapPin, Flame, TrendingUp, Calendar } from 'lucide-react';
import { api } from '../services/api';
import { Activity, User, Tour } from '../types';
import { ANIMAL_MILESTONES } from '../constants';

export const Dashboard: React.FC<{ user: User }> = ({ user }) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [bookings, setBookings] = useState<Tour[]>([]);

  useEffect(() => {
    api.getActivities(user.id).then(data => {
      setActivities(data);
      const total = data.reduce((acc, curr) => acc + curr.distance, 0);
      setTotalDistance(total);
    });
    api.getUserBookings(user.id).then(setBookings);
  }, [user.id]);

  const currentMilestone = [...ANIMAL_MILESTONES].reverse().find(m => totalDistance >= m.distance) || ANIMAL_MILESTONES[0];
  const nextMilestone = ANIMAL_MILESTONES.find(m => m.distance > totalDistance);

  const progress = nextMilestone 
    ? ((totalDistance - currentMilestone.distance) / (nextMilestone.distance - currentMilestone.distance)) * 100
    : 100;

  return (
    <div className="space-y-8 pb-24 relative min-h-screen">
      {/* Main Background - Azerbaijan Nature Blur */}
      <div className="fixed inset-0 -z-20 overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?auto=format&fit=crop&q=80&w=2000" 
          alt="Azerbaijan Nature" 
          className="w-full h-full object-cover blur-xl scale-110 opacity-30"
        />
      </div>

      {/* Hero Welcome Section */}
      <section className="relative h-64 rounded-[3rem] overflow-hidden shadow-2xl border border-white/20 group">
        <img 
          src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=1500" 
          alt="Welcome Background" 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="font-serif text-5xl font-bold text-white drop-shadow-lg">Xoş gəldin, {user.name}</h1>
            <p className="text-white/80 mt-2 italic text-lg">Təbiət səni gözləyir. Yeni zirvələrə doğru!</p>
          </motion.div>
          <div className="absolute top-10 right-10 text-right">
            <div className="text-5xl font-bold text-nature-green drop-shadow-md">{currentMilestone.icon}</div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-white/60 mt-2">{currentMilestone.name} Səviyyəsi</div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Stats and Progress */}
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4">
            <StatCard icon={Footprints} label="Addımlar" value={activities[0]?.steps || 0} unit="addım" color="text-nature-green" />
            <StatCard icon={MapPin} label="Məsafə" value={activities[0]?.distance.toFixed(1) || 0} unit="km" color="text-sky-blue" />
            <StatCard icon={Flame} label="Kalori" value={activities[0]?.calories.toFixed(0) || 0} unit="kcal" color="text-energy-red" />
            <StatCard icon={TrendingUp} label="Yüksəklik" value={activities[0]?.elevation || 0} unit="m" color="text-orange-500" />
          </div>

          <section className="bg-white/40 backdrop-blur-xl p-8 rounded-[3rem] shadow-xl border border-white/40">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-serif text-2xl font-bold text-gray-900">Uğur Yolu</h2>
              <span className="text-sm font-mono font-bold text-nature-green bg-white/50 px-3 py-1 rounded-full">{totalDistance.toFixed(1)} / {nextMilestone?.distance || '∞'} km</span>
            </div>
            <div className="relative h-6 bg-gray-200/50 rounded-full overflow-hidden border border-white/20">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-nature-green to-emerald-400 shadow-[0_0_20px_rgba(11,93,59,0.3)]"
              />
            </div>
            <div className="mt-8 grid grid-cols-4 md:grid-cols-7 gap-4">
              {ANIMAL_MILESTONES.map((m) => (
                <div 
                  key={m.name} 
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all duration-500 ${
                    totalDistance >= m.distance 
                      ? 'opacity-100 scale-110 bg-white/60 shadow-lg' 
                      : 'opacity-20 grayscale scale-90'
                  }`}
                >
                  <span className="text-3xl">{m.icon}</span>
                  <span className="text-[9px] font-black uppercase tracking-tighter text-center leading-none">{m.name}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Activity and Regions */}
        <div className="space-y-8">
          <section className="bg-white/40 backdrop-blur-xl p-8 rounded-[3rem] shadow-xl border border-white/40">
            <h2 className="font-serif text-2xl font-bold mb-6 text-gray-900">Son Aktivliklər</h2>
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="bg-white/60 backdrop-blur-md p-5 rounded-[2rem] flex justify-between items-center border border-white/20 hover:border-nature-green/40 hover:bg-white/80 transition-all group">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-nature-green/10 flex items-center justify-center text-nature-green group-hover:scale-110 transition-transform">
                      <Footprints size={24} />
                    </div>
                    <div>
                      <div className="font-bold text-gray-800">{new Date(activity.date).toLocaleDateString('az-AZ', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                      <div className="text-xs text-gray-400 font-bold uppercase tracking-widest">{activity.steps} Addım</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-black text-nature-green text-lg">+{activity.distance.toFixed(1)} km</div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{activity.calories.toFixed(0)} kcal</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold mb-6 text-gray-900">Bölgələrimiz</h2>
            <div className="grid grid-cols-2 gap-4">
              <RegionCard img="https://picsum.photos/seed/naxcivan/400/300" name="Naxçıvan" />
              <RegionCard img="https://picsum.photos/seed/baku/400/300" name="Bakı" />
              <RegionCard img="https://picsum.photos/seed/shaki/400/300" name="Şəki" />
              <RegionCard img="https://picsum.photos/seed/guba/400/300" name="Quba" />
            </div>
          </section>

          {bookings.length > 0 && (
            <section className="bg-white/40 backdrop-blur-xl p-8 rounded-[3rem] shadow-xl border border-white/40">
              <h2 className="font-serif text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                <Calendar className="text-nature-green" /> Rezervasiyalarım
              </h2>
              <div className="space-y-4">
                {bookings.map((tour) => (
                  <div key={tour.id} className="bg-white/60 p-4 rounded-2xl border border-white/20 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-sm">{tour.title}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{new Date(tour.date).toLocaleDateString()}</div>
                    </div>
                    <div className="text-nature-green font-bold text-xs">{tour.location}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

const RegionCard = ({ img, name }: { img: string, name: string }) => (
  <div className="h-32 rounded-[2rem] overflow-hidden relative group cursor-pointer shadow-lg">
    <img src={img} alt={name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-125" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-center justify-center">
      <span className="text-white font-black text-xs tracking-[0.3em] uppercase drop-shadow-md">{name}</span>
    </div>
  </div>
);

const StatCard = ({ icon: Icon, label, value, unit, color }: any) => (
  <div className="bg-white/40 backdrop-blur-xl p-6 rounded-[2.5rem] shadow-xl border border-white/40 flex flex-col gap-3 hover:bg-white/60 transition-all group">
    <div className={`${color} opacity-80 group-hover:scale-110 transition-transform`}>
      <Icon size={28} />
    </div>
    <div>
      <div className="text-3xl font-black font-mono text-gray-800">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">{label} ({unit})</div>
    </div>
  </div>
);
