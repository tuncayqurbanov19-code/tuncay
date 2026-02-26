import React, { useEffect, useState } from 'react';
import { Dumbbell, DollarSign, CheckCircle2, Download, Lock, Sparkles, UserCheck, Loader2, X, Save } from 'lucide-react';
import { api } from '../services/api';
import { PremiumPlan, User } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';

export const PremiumPlans: React.FC<{ user: User }> = ({ user }) => {
  const [plans, setPlans] = useState<PremiumPlan[]>([]);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<any>(null);
  const [savedPlans, setSavedPlans] = useState<any[]>([]);

  useEffect(() => {
    api.getPremiumPlans().then(setPlans);
    api.getTrainingPlans(user.id).then(setSavedPlans);
  }, [user.id]);

  const handleOrderCoachPlan = () => {
    const message = `Salam, Koç tərəfindən fərdi idman planı sifariş etmək istəyirəm.\n\nMəqsədlərim: ${user.goals || '____________________'}\n\nÇəki: ${user.weight} kg\nBoy: ${user.height} cm\nYaş: ${user.age}`;
    const whatsappUrl = `https://wa.me/994602377137?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const generateAiPlan = async () => {
    setAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: (process.env as any).GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a personalized training plan for a user with the following profile:
          Weight: ${user.weight}kg, Height: ${user.height}cm, Age: ${user.age}, Goals: ${user.goals}, Health Issues: ${user.health_issues}.
          The plan should be in Azerbaijani language.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              level: { type: Type.STRING },
              exercises: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    sets: { type: Type.STRING },
                    reps: { type: Type.STRING },
                    description: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });

      const plan = JSON.parse(response.text || '{}');
      setGeneratedPlan(plan);
    } catch (error) {
      console.error("AI Generation error:", error);
      alert("Plan yaradılarkən xəta baş verdi.");
    } finally {
      setAiLoading(false);
    }
  };

  const savePlan = async () => {
    if (!generatedPlan) return;
    await api.saveTrainingPlan({
      userId: user.id,
      ...generatedPlan
    });
    alert("Plan yadda saxlanıldı!");
    setShowAiModal(false);
    setGeneratedPlan(null);
    api.getTrainingPlans(user.id).then(setSavedPlans);
  };

  return (
    <div className="space-y-8 pb-24">
      <header>
        <h1 className="font-serif text-4xl font-bold text-gray-900">Şəxsi İdman Planı</h1>
        <p className="text-gray-500 mt-2 italic">Sənə özəl, peşəkar proqramlar.</p>
      </header>

      {savedPlans.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-gray-900">Yadda Saxlanılan Planlar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedPlans.map((p, idx) => (
              <div key={idx} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{p.title}</h3>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-nature-green bg-nature-green/10 px-2 py-1 rounded-full">{p.level}</span>
                  </div>
                  <Dumbbell size={20} className="text-gray-300" />
                </div>
                <p className="text-sm text-gray-500 mb-4">{p.description}</p>
                <div className="space-y-2">
                  {p.exercises.slice(0, 3).map((ex: any, i: number) => (
                    <div key={i} className="text-xs flex justify-between">
                      <span className="font-bold">{ex.name}</span>
                      <span className="text-gray-400">{ex.sets} x {ex.reps}</span>
                    </div>
                  ))}
                  {p.exercises.length > 3 && <div className="text-[10px] text-nature-green font-bold">+ {p.exercises.length - 3} daha çox hərəkət</div>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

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

        {/* AI Generator Card */}
        <div className="bg-nature-green text-white rounded-[2.5rem] p-8 flex flex-col justify-center items-center text-center space-y-6 shadow-xl shadow-nature-green/20">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <Sparkles size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-bold">Süni İntellekt Planı</h3>
            <p className="opacity-80 text-sm mt-2">Sənin üçün saniyələr içində özəl proqram hazırlayaq.</p>
          </div>
          <button 
            onClick={() => setShowAiModal(true)}
            className="bg-white text-nature-green px-8 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all"
          >
            Hazırla
          </button>
        </div>
      </div>

      {/* AI Modal */}
      <AnimatePresence>
        {showAiModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAiModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-[2.5rem] p-8 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setShowAiModal(false)}
                className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} className="text-gray-400" />
              </button>

              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-nature-green/10 rounded-2xl flex items-center justify-center text-nature-green">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-bold">Süni İntellekt Planı</h2>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Sənin üçün özəl hazırlanır</p>
                </div>
              </div>

              {!generatedPlan ? (
                <div className="text-center py-12 space-y-6">
                  <p className="text-gray-500">Məlumatların əsasında sənə ən uyğun idman proqramını hazırlayacağıq.</p>
                  <button 
                    onClick={generateAiPlan}
                    disabled={aiLoading}
                    className="bg-nature-green text-white px-10 py-4 rounded-2xl font-bold hover:bg-nature-green/90 transition-all disabled:opacity-50 flex items-center gap-2 mx-auto"
                  >
                    {aiLoading ? <><Loader2 className="animate-spin" /> Hazırlanır...</> : 'Planı Hazırla'}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
                    <h3 className="text-xl font-bold mb-2">{generatedPlan.title}</h3>
                    <p className="text-sm text-gray-500 mb-4">{generatedPlan.description}</p>
                    <div className="flex gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest bg-nature-green/10 text-nature-green px-3 py-1 rounded-full">{generatedPlan.level}</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-bold text-sm uppercase tracking-widest text-gray-400 ml-2">Hərəkətlər</h4>
                    <div className="grid grid-cols-1 gap-3">
                      {generatedPlan.exercises.map((ex: any, i: number) => (
                        <div key={i} className="bg-white p-4 rounded-2xl border border-gray-100 flex justify-between items-center">
                          <div>
                            <div className="font-bold">{ex.name}</div>
                            <div className="text-xs text-gray-400">{ex.description}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-mono font-bold text-nature-green">{ex.sets} x {ex.reps}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button 
                      onClick={savePlan}
                      className="flex-1 bg-nature-green text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-nature-green/90 transition-all"
                    >
                      <Save size={20} /> Yadda Saxla
                    </button>
                    <button 
                      onClick={() => setGeneratedPlan(null)}
                      className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-2xl font-bold"
                    >
                      Yenidən Hazırla
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FeatureItem = ({ text }: { text: string }) => (
  <div className="flex items-center gap-3 text-sm font-medium text-gray-600">
    <CheckCircle2 size={18} className="text-nature-green" />
    {text}
  </div>
);
