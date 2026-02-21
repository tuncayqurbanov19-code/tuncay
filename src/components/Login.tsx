import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogIn, Mail, Lock, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'login' | 'otp'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [debugCode, setDebugCode] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.sendOtp({ email, password });
      if (res.success) {
        setStep('otp');
        if (res.debugCode) setDebugCode(res.debugCode);
      } else {
        setError(res.error || 'Xəta baş verdi');
      }
    } catch (err: any) {
      setError(err.message || 'OTP göndərilmədi');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await api.verifyOtp({ email, code: otp });
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Təsdiq kodu yanlışdır');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-nature-green p-4 relative overflow-hidden">
      {/* Background Image Placeholder */}
      <div className="absolute inset-0 opacity-20">
        <img 
          src="https://picsum.photos/seed/hacadag/1920/1080" 
          alt="Haça Dağ" 
          className="w-full h-full object-cover"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-2xl w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <img 
            src="https://picsum.photos/seed/mountain-sketch/200/200" 
            alt="Logo" 
            className="w-32 h-32 mx-auto mb-2 object-contain mix-blend-multiply opacity-70"
          />
          <h1 className="font-serif text-4xl font-bold text-nature-green">ıdmancım.az</h1>
          <p className="text-gray-500 mt-2">
            {step === 'login' ? 'Xoş gəlmisiniz! Hesabınıza giriş edin.' : 'Təsdiq kodu göndərildi.'}
          </p>
        </div>

        {error && (
          <div className="bg-energy-red/10 text-energy-red p-3 rounded-xl text-sm mb-6 text-center font-bold">
            {error}
          </div>
        )}

        {step === 'otp' && debugCode && (
          <div className="bg-blue-50 text-blue-600 p-3 rounded-xl text-xs mb-6 text-center font-mono border border-blue-100">
            Test üçün kod: <span className="font-bold text-lg">{debugCode}</span>
          </div>
        )}

        {step === 'login' ? (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Mail size={14} /> Email ünvanı
              </label>
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-gray-100 border-0 rounded-2xl p-4 focus:ring-2 focus:ring-nature-green outline-none"
                placeholder="nümunə@gmail.com"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Lock size={14} /> Şifrə
              </label>
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-gray-100 border-0 rounded-2xl p-4 focus:ring-2 focus:ring-nature-green outline-none"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-nature-green text-white py-4 rounded-2xl font-bold text-lg hover:bg-nature-green/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-nature-green/20"
            >
              {loading ? <Loader2 className="animate-spin" /> : <LogIn size={20} />}
              {loading ? 'Kod göndərilir...' : 'Kodu Göndər'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Lock size={14} /> Təsdiq Kodu
              </label>
              <input 
                type="text" 
                required
                maxLength={6}
                value={otp}
                onChange={e => setOtp(e.target.value)}
                className="w-full bg-gray-100 border-0 rounded-2xl p-4 focus:ring-2 focus:ring-nature-green outline-none text-center text-2xl tracking-[1em] font-bold"
                placeholder="000000"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-nature-green text-white py-4 rounded-2xl font-bold text-lg hover:bg-nature-green/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-nature-green/20"
            >
              {loading ? <Loader2 className="animate-spin" /> : <LogIn size={20} />}
              {loading ? 'Təsdiqlənir...' : 'Təsdiqlə və Giriş Et'}
            </button>

            <button 
              type="button"
              onClick={() => setStep('login')}
              className="w-full text-gray-400 text-sm font-bold hover:text-gray-600 transition-colors"
            >
              Geri qayıt
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
