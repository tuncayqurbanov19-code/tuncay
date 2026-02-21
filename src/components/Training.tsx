import React, { useState } from 'react';
import { Dumbbell, Sparkles, Play, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { generateWorkoutPlan } from '../services/gemini';
import { User } from '../types';
import { CoachChat } from './CoachChat';

export const Training: React.FC<{ user: User }> = ({ user }) => {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<any>(null);
  const [level, setLevel] = useState('Orta');
  const [showChat, setShowChat] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await generateWorkoutPlan(user.goals || "Genel fitness", level);
      setPlan(data);
    } catch (error) {
      console.error(error);
      alert("Plan oluşturulurken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-24">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="font-serif text-4xl font-bold text-gray-900">Antrenman</h1>
          <p className="text-gray-500 mt-2 italic">Yapay zeka destekli kişisel gelişim.</p>
        </div>
        <button 
          onClick={() => setShowChat(!showChat)}
          className={`p-3 rounded-full shadow-lg transition-all ${
            showChat ? 'bg-energy-red text-white' : 'bg-nature-green text-white'
          }`}
        >
          <MessageCircle size={24} />
        </button>
      </header>

      {showChat && (
        <section className="animate-in fade-in slide-in-from-top-4 duration-300">
          <CoachChat workoutPlan={plan} />
        </section>
      )}

      {!plan ? (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center space-y-6">
          <div className="w-20 h-20 bg-nature-green/10 rounded-full flex items-center justify-center mx-auto text-nature-green">
            <Sparkles size={40} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Kişisel Planını Oluştur</h2>
            <p className="text-gray-500 mt-2">Hedeflerine ve seviyene özel antrenman programı saniyeler içinde hazır.</p>
          </div>
          
          <div className="flex justify-center gap-4">
            {['Başlangıç', 'Orta', 'İleri'].map(l => (
              <button 
                key={l}
                onClick={() => setLevel(l)}
                className={`px-6 py-2 rounded-full font-bold text-sm transition-all ${
                  level === l ? 'bg-nature-green text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="w-full max-w-xs bg-nature-green text-white py-4 rounded-2xl font-bold text-lg hover:bg-nature-green/90 transition-colors flex items-center justify-center gap-2 mx-auto"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
            {loading ? 'Plan Hazırlanıyor...' : 'Yapay Zeka ile Planla'}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Senin Planın</h2>
            <button onClick={() => setPlan(null)} className="text-nature-green font-bold text-sm">Yeni Plan Oluştur</button>
          </div>
          
          <div className="space-y-6">
            {plan.days?.map((day: any, idx: number) => (
              <div key={idx} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="font-serif text-xl font-bold text-nature-green mb-4">{day.day}</h3>
                <div className="space-y-4">
                  {day.exercises.map((ex: any, eIdx: number) => (
                    <div key={eIdx} className="flex gap-4 p-4 bg-gray-50 rounded-2xl group hover:bg-gray-100 transition-colors">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-nature-green shadow-sm">
                        <Play size={20} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <h4 className="font-bold">{ex.name}</h4>
                          <span className="text-xs font-mono text-gray-400 font-bold">{ex.reps}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{ex.description}</p>
                      </div>
                      <button className="text-gray-300 hover:text-nature-green transition-colors">
                        <CheckCircle2 size={24} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video Exercises Placeholder */}
      <section>
        <h2 className="font-serif text-xl font-bold mb-4">Video Kütüphanesi</h2>
        <div className="grid grid-cols-2 gap-4">
          {[1, 2].map(i => (
            <div key={i} className="relative aspect-video rounded-2xl overflow-hidden group cursor-pointer">
              <img src={`https://picsum.photos/seed/workout${i}/400/225`} alt="workout" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-nature-green">
                  <Play fill="currentColor" size={20} />
                </div>
              </div>
              <div className="absolute bottom-2 left-2 text-[10px] font-bold text-white uppercase tracking-widest bg-black/20 backdrop-blur px-2 py-1 rounded">
                {i === 1 ? 'Temel Germe' : 'Kuvvet Antrenmanı'}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
