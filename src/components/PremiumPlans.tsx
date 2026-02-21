import React, { useEffect, useState } from 'react';
import { Dumbbell, DollarSign, CheckCircle2, Download, Lock, Sparkles, UserCheck } from 'lucide-react';
import { api } from '../services/api';
import { PremiumPlan, User } from '../types';

export const PremiumPlans: React.FC<{ user: User }> = ({ user }) => {
  const [plans, setPlans] = useState<PremiumPlan[]>([]);

  useEffect(() => {
    api.getPremiumPlans().then(setPlans);
  }, []);

  const handleOrderCoachPlan = () => {
    const message = `Salam, Koç tərəfindən fərdi idman planı sifariş etmək istəyirəm.\n\nMəqsədlərim: ${user.goals || '____________________'}\n\nÇəki: ${user.weight} kg\nBoy: ${user.height} cm\nYaş: ${user.age}`;
    const whatsappUrl = `https://wa.me/994602377137?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-8 pb-24">
      <header>
        <h1 className="font-serif text-4xl font-bold text-gray-900">Şəxsi İdman Planı</h1>
        <p className="text-gray-500 mt-2 italic">Sənə özəl, peşəkar proqramlar.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 flex flex-col relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
              <Dumbbell size={80} />
            </div>
            
            <div className="mb-6">
              <h3 className="font-serif text-2xl font-bold mb-2">{plan.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{plan.description}</p>
            </div>

            <div className="text-4xl font-bold text-nature-green mb-8 flex items-baseline gap-1">
              {plan.price} <span className="text-sm font-bold uppercase tracking-widest text-gray-400">AZN</span>
            </div>

            <div className="space-y-4 mb-8 flex-1">
              <FeatureItem text="Həftəlik video dərslər" />
              <FeatureItem text="Qidalanma məsləhətləri" />
              <FeatureItem text="24/7 Koç dəstəyi" />
              <FeatureItem text="PDF və Video materiallar" />
            </div>

            <button className="w-full bg-nature-green text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-nature-green/90 transition-all shadow-lg shadow-nature-green/20">
              {user.is_premium ? (
                <><Download size={20} /> Materialları Yüklə</>
              ) : (
                <><Lock size={20} /> İndi Satın Al</>
              )}
            </button>
          </div>
        ))}

        {/* Coach Plan Card */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border-2 border-nature-green/20 flex flex-col relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
            <UserCheck size={80} className="text-nature-green" />
          </div>
          
          <div className="mb-6">
            <div className="bg-nature-green/10 text-nature-green text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest w-fit mb-4">
              Peşəkar Dəstək
            </div>
            <h3 className="font-serif text-2xl font-bold mb-2">Koç tərəfindən Fərdi Plan</h3>
            <p className="text-gray-500 text-sm leading-relaxed">Sənin məqsədlərinə, fiziki göstəricilərinə və istəklərinə uyğun olaraq peşəkar koç tərəfindən hazırlanan özəl proqram.</p>
          </div>

          <div className="space-y-4 mb-8 flex-1">
            <FeatureItem text="Sənə özəl hərəkətlər" />
            <FeatureItem text="Fərdi qidalanma planı" />
            <FeatureItem text="Həftəlik nəticə analizi" />
            <FeatureItem text="Birbaşa koçla əlaqə" />
          </div>

          <button 
            onClick={handleOrderCoachPlan}
            className="w-full bg-nature-green text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-nature-green/90 transition-all shadow-lg shadow-nature-green/20"
          >
            <Sparkles size={20} /> İndi Sifariş Et
          </button>
        </div>

        {/* AI Generator Placeholder */}
        <div className="bg-nature-green text-white rounded-[2.5rem] p-8 flex flex-col justify-center items-center text-center space-y-6 shadow-xl shadow-nature-green/20">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <Sparkles size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-bold">Süni İntellekt Planı</h3>
            <p className="opacity-80 text-sm mt-2">Sənin üçün saniyələr içində özəl proqram hazırlayaq.</p>
          </div>
          <button className="bg-white text-nature-green px-8 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all">
            Yoxla
          </button>
        </div>
      </div>
    </div>
  );
};

const FeatureItem = ({ text }: { text: string }) => (
  <div className="flex items-center gap-3 text-sm font-medium text-gray-600">
    <CheckCircle2 size={18} className="text-nature-green" />
    {text}
  </div>
);
