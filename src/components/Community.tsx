import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Flame, MapPin } from 'lucide-react';
import { api } from '../services/api';
import { LeaderboardEntry } from '../types';

export const Community: React.FC = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    api.getLeaderboard().then(setLeaderboard);
  }, []);

  return (
    <div className="space-y-8 pb-24">
      <header>
        <h1 className="font-serif text-4xl font-bold text-gray-900">Topluluq</h1>
        <p className="text-gray-500 mt-2 italic">Birlikdə daha güclüyük.</p>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-nature-green p-8 text-white">
          <div className="flex items-center gap-3 mb-6">
            <Trophy size={32} />
            <h2 className="text-2xl font-bold">Liderlik Cədvəli</h2>
          </div>
          <div className="flex justify-around items-end gap-4">
            {leaderboard.slice(0, 3).map((entry, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div className={`relative ${idx === 0 ? 'w-20 h-20' : 'w-16 h-16'} rounded-full border-4 border-white/20 overflow-hidden`}>
                  <img src={`https://picsum.photos/seed/${entry.name}/100/100`} alt={entry.name} />
                  {idx === 0 && <div className="absolute -top-1 -right-1 bg-yellow-400 text-white p-1 rounded-full"><Medal size={16} /></div>}
                </div>
                <div className="text-center">
                  <div className={`font-bold ${idx === 0 ? 'text-lg' : 'text-sm'}`}>{entry.name}</div>
                  <div className="text-[10px] font-bold uppercase tracking-widest opacity-70">{entry.total_distance.toFixed(1)} KM</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4">
          {leaderboard.map((entry, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-4">
                <span className="font-mono font-bold text-gray-300 w-6">{idx + 1}</span>
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <img src={`https://picsum.photos/seed/${entry.name}/50/50`} alt={entry.name} />
                </div>
                <div>
                  <div className="font-bold">{entry.name}</div>
                  <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                    <span className="flex items-center gap-1"><MapPin size={10} /> {entry.total_distance.toFixed(1)} KM</span>
                    <span className="flex items-center gap-1"><Flame size={10} /> {entry.total_calories.toFixed(0)} KCAL</span>
                  </div>
                </div>
              </div>
              <div className="text-nature-green font-mono font-bold">
                {entry.total_distance.toFixed(1)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
