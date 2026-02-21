import React, { useEffect, useState } from 'react';
import { Trophy, Calendar, MapPin, Gift, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { Competition } from '../types';

export const Competitions: React.FC = () => {
  const [competitions, setCompetitions] = useState<Competition[]>([]);

  useEffect(() => {
    api.getCompetitions().then(setCompetitions);
  }, []);

  const handleRegister = (comp: Competition) => {
    const message = `Yeni Yarış Qeydiyyatı: ${comp.title}\n\nAd: ____________________\n\nSoyad: ____________________\n\nYaş: ____________________\n\nƏlaqə nömrəsi: ____________________`;
    const whatsappUrl = `https://wa.me/994602377137?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-8 pb-24">
      <header>
        <h1 className="font-serif text-4xl font-bold text-gray-900">Yarışlar</h1>
        <p className="text-gray-500 mt-2 italic">Gücünü sına, qalib gəl!</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {competitions.map((comp) => (
          <div key={comp.id} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-gray-100 group">
            <div className="relative h-48">
              <img src={comp.image_url} alt={comp.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
              <div className="absolute top-4 left-4 bg-nature-green text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                Yarışma
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-serif text-2xl font-bold mb-3">{comp.title}</h3>
              <p className="text-gray-500 text-sm mb-4 line-clamp-2">{comp.description}</p>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-widest">
                  <Calendar size={14} className="text-nature-green" />
                  {new Date(comp.date).toLocaleDateString('az-AZ')}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400 font-bold uppercase tracking-widest">
                  <MapPin size={14} className="text-nature-green" />
                  {comp.location}
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2">
                  <Gift size={18} className="text-energy-red" />
                  <span className="font-bold text-gray-900">{comp.prize}</span>
                </div>
                <button 
                  onClick={() => handleRegister(comp)}
                  className="bg-nature-green/10 text-nature-green px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-nature-green hover:text-white transition-all"
                >
                  Qeydiyyat <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
