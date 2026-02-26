import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Map, Trophy, Dumbbell, Image as ImageIcon, FileText, 
  DollarSign, Loader2, Trash2, Users, LayoutDashboard, 
  Settings, LogOut, ChevronRight, Edit2, Tag, Percent, 
  Calendar as CalendarIcon, MapPin, Info, Upload, X
} from 'lucide-react';
import { api } from '../services/api';
import { Tour, Competition, PremiumPlan, User } from '../types';

type AdminTab = 'dashboard' | 'tours' | 'competitions' | 'users' | 'pricing' | 'plans';

export const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
// ... existing state ...
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<{
    tours: Tour[],
    competitions: Competition[],
    plans: PremiumPlan[],
    users: User[],
    promoCodes: any[],
    campaigns: any[]
  }>({ tours: [], competitions: [], plans: [], users: [], promoCodes: [], campaigns: [] });

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userData, setUserData] = useState({ name: '', email: '', role: 'user', is_premium: 0 });
  const [editingItem, setEditingItem] = useState<any>(null);

  const [tourData, setTourData] = useState({
    title: '', location: '', difficulty: 'Orta', price: '', max_participants: '', 
    equipment: '', weather_preview: '', guide_info: '', guide_phone: '', date: '', image_url: '', map_url: ''
  });

  const [compData, setCompData] = useState({
    title: '', description: '', date: '', location: '', prize: '', image_url: ''
  });

  const [planData, setPlanData] = useState({
    title: '', description: '', price: '', image_url: '', file_url: ''
  });

  const [promoData, setPromoData] = useState({ code: '', discount_percent: '', expiry_date: '' });
  const [campaignData, setCampaignData] = useState({ title: '', description: '', discount_percent: '' });

  const fetchData = async () => {
    const [tours, competitions, plans, users, promoCodes, campaigns] = await Promise.all([
      api.getTours(),
      api.getCompetitions(),
      api.getPremiumPlans(),
      api.adminGetUsers(),
      api.adminGetPromoCodes(),
      api.adminGetCampaigns()
    ]);
    setItems({ tours, competitions, plans, users, promoCodes, campaigns });
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    await api.adminUpdateUser(editingUser.id, userData);
    setEditingUser(null);
    fetchData();
    alert('İstifadəçi məlumatları yeniləndi!');
  };

  const startEditingUser = (user: User) => {
    setEditingUser(user);
    setUserData({ 
      name: user.name, 
      email: user.email, 
      role: user.role, 
      is_premium: user.is_premium 
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddOrUpdateTour = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (editingItem) {
      await api.adminUpdateTour(editingItem.id, tourData);
    } else {
      await api.adminAddTour(tourData);
    }
    setLoading(false);
    resetForms();
    fetchData();
    alert(editingItem ? 'Tur yeniləndi!' : 'Tur əlavə edildi!');
  };

  const handleAddOrUpdateComp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (editingItem) {
      await api.adminUpdateCompetition(editingItem.id, compData);
    } else {
      await api.adminAddCompetition(compData);
    }
    setLoading(false);
    resetForms();
    fetchData();
    alert(editingItem ? 'Yarış yeniləndi!' : 'Yarış əlavə edildi!');
  };

  const handleAddOrUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Note: Update not implemented in API for plans yet, but we can add it or just support Add for now
    await api.adminAddPremiumPlan(planData);
    setLoading(false);
    resetForms();
    fetchData();
    alert('Plan əlavə edildi!');
  };

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.adminAddPromoCode(promoData);
    setPromoData({ code: '', discount_percent: '', expiry_date: '' });
    fetchData();
    alert('Promo kod əlavə edildi!');
  };

  const handleAddCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.adminAddCampaign(campaignData);
    setCampaignData({ title: '', description: '', discount_percent: '' });
    fetchData();
    alert('Kampaniya əlavə edildi!');
  };

  const resetForms = () => {
    setEditingItem(null);
    setTourData({
      title: '', location: '', difficulty: 'Orta', price: '', max_participants: '', 
      equipment: '', weather_preview: '', guide_info: '', guide_phone: '', date: '', image_url: '', map_url: ''
    });
    setCompData({
      title: '', description: '', date: '', location: '', prize: '', image_url: ''
    });
  };

  const handleDelete = async (type: string, id: number | string) => {
    if (!confirm('Silmək istədiyinizə əminsiniz?')) return;
    
    if (type === 'tour') await api.adminDeleteTour(id);
    else if (type === 'comp') await api.adminDeleteCompetition(id);
    else if (type === 'user') await api.adminDeleteUser(id);
    else if (type === 'promo') await api.adminDeletePromoCode(id);
    else if (type === 'campaign') await api.adminDeleteCampaign(id);
    else if (type === 'plan') await api.adminDeletePremiumPlan(id);
    
    fetchData();
  };

  const startEditing = (item: any, type: AdminTab) => {
    setEditingItem(item);
    setActiveTab(type);
    if (type === 'tours') {
      setTourData({
        ...item,
        map_url: item.map_url || '',
        guide_phone: item.guide_phone || ''
      });
    }
    if (type === 'competitions') setCompData(item);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col fixed h-full">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3 font-serif text-xl font-bold text-nature-green">
            Admin Panel
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <SidebarLink active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={LayoutDashboard} label="Dashboard" />
          <SidebarLink active={activeTab === 'tours'} onClick={() => setActiveTab('tours')} icon={Map} label="Turlar" />
          <SidebarLink active={activeTab === 'competitions'} onClick={() => setActiveTab('competitions')} icon={Trophy} label="Yarışlar" />
          <SidebarLink active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={Users} label="İstifadəçilər" />
          <SidebarLink active={activeTab === 'plans'} onClick={() => setActiveTab('plans')} icon={Dumbbell} label="İdman Planları" />
          <SidebarLink active={activeTab === 'pricing'} onClick={() => setActiveTab('pricing')} icon={Tag} label="Qiymət & Kampaniya" />
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-energy-red font-bold hover:bg-energy-red/5 rounded-xl transition-all"
          >
            <LogOut size={20} /> Çıxış
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 capitalize">{activeTab}</h1>
            <p className="text-gray-500 text-sm">Xoş gəldiniz, Admin</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="font-bold text-sm">Tuncay Qurbanlı</div>
              <div className="text-[10px] text-nature-green font-bold uppercase tracking-widest">Baş Admin</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-nature-green/10 flex items-center justify-center text-nature-green font-bold">
              TQ
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard label="Ümumi İstifadəçi" value={items.users.length} icon={Users} color="bg-blue-500" />
                <StatCard label="Aktiv Turlar" value={items.tours.length} icon={Map} color="bg-nature-green" />
                <StatCard label="Yarışlar" value={items.competitions.length} icon={Trophy} color="bg-orange-500" />
                <StatCard label="Planlar" value={items.plans.length} icon={Dumbbell} color="bg-purple-500" />
                <StatCard label="Kampaniyalar" value={items.campaigns.length} icon={Percent} color="bg-energy-red" />
              </div>
            )}

            {activeTab === 'tours' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold mb-6 flex items-center gap-2">
                      {editingItem ? <Edit2 size={18} /> : <Plus size={18} />}
                      {editingItem ? 'Turu Redaktə Et' : 'Yeni Tur Əlavə Et'}
                    </h3>
                    <form onSubmit={handleAddOrUpdateTour} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input label="Başlıq" value={tourData.title} onChange={v => setTourData({...tourData, title: v})} />
                      <Input label="Məkan" value={tourData.location} onChange={v => setTourData({...tourData, location: v})} />
                      <Input label="Qiymət" type="number" value={tourData.price} onChange={v => setTourData({...tourData, price: v})} />
                      <Input label="Tarix" type="datetime-local" value={tourData.date} onChange={v => setTourData({...tourData, date: v})} />
                      <FileUpload label="Tur Şəkli" value={tourData.image_url} onChange={v => setTourData({...tourData, image_url: v})} />
                      <FileUpload label="Oflayn Xəritə (Şəkil)" value={tourData.map_url || ''} onChange={v => setTourData({...tourData, map_url: v})} />
                      <Input label="Maks. İştirakçı" type="number" value={tourData.max_participants} onChange={v => setTourData({...tourData, max_participants: v})} />
                      <Input label="Hava Proqnozu" value={tourData.weather_preview} onChange={v => setTourData({...tourData, weather_preview: v})} />
                      <Input label="Bələdçi Məlumatı" value={tourData.guide_info} onChange={v => setTourData({...tourData, guide_info: v})} />
                      <Input label="Bələdçi Telefonu" value={tourData.guide_phone || ''} onChange={v => setTourData({...tourData, guide_phone: v})} />
                      <div className="md:col-span-2">
                        <TextArea label="Açıqlama / Ekipmanlar" value={tourData.equipment} onChange={v => setTourData({...tourData, equipment: v})} />
                      </div>
                      <div className="md:col-span-2 flex gap-3">
                        <button className="flex-1 bg-nature-green text-white py-3 rounded-xl font-bold hover:bg-nature-green/90 transition-all">
                          {loading ? <Loader2 className="animate-spin mx-auto" /> : (editingItem ? 'Yenilə' : 'Əlavə Et')}
                        </button>
                        {editingItem && (
                          <button type="button" onClick={resetForms} className="px-6 py-3 bg-gray-100 text-gray-500 rounded-xl font-bold">Ləğv Et</button>
                        )}
                      </div>
                    </form>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold">Mövcud Turlar</h3>
                  {items.tours.map(tour => (
                    <AdminListItem 
                      key={tour.id} 
                      title={tour.title} 
                      subtitle={`${tour.price} AZN - ${tour.location}`}
                      onEdit={() => startEditing(tour, 'tours')}
                      onDelete={() => handleDelete('tour', tour.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'competitions' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold mb-6 flex items-center gap-2">
                      {editingItem ? <Edit2 size={18} /> : <Plus size={18} />}
                      {editingItem ? 'Yarışı Redaktə Et' : 'Yeni Yarış Əlavə Et'}
                    </h3>
                    <form onSubmit={handleAddOrUpdateComp} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input label="Yarış Adı" value={compData.title} onChange={v => setCompData({...compData, title: v})} />
                      <Input label="Məkan" value={compData.location} onChange={v => setCompData({...compData, location: v})} />
                      <Input label="Tarix" type="date" value={compData.date} onChange={v => setCompData({...compData, date: v})} />
                      <Input label="Mükafat" value={compData.prize} onChange={v => setCompData({...compData, prize: v})} />
                      <FileUpload label="Yarış Şəkli" value={compData.image_url} onChange={v => setCompData({...compData, image_url: v})} />
                      <div className="md:col-span-2">
                        <TextArea label="Təsvir" value={compData.description} onChange={v => setCompData({...compData, description: v})} />
                      </div>
                      <div className="md:col-span-2 flex gap-3">
                        <button className="flex-1 bg-nature-green text-white py-3 rounded-xl font-bold hover:bg-nature-green/90 transition-all">
                          {loading ? <Loader2 className="animate-spin mx-auto" /> : (editingItem ? 'Yenilə' : 'Əlavə Et')}
                        </button>
                        {editingItem && (
                          <button type="button" onClick={resetForms} className="px-6 py-3 bg-gray-100 text-gray-500 rounded-xl font-bold">Ləğv Et</button>
                        )}
                      </div>
                    </form>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold">Mövcud Yarışlar</h3>
                  {items.competitions.map(comp => (
                    <AdminListItem 
                      key={comp.id} 
                      title={comp.title} 
                      subtitle={`${comp.location} - ${comp.prize}`}
                      onEdit={() => startEditing(comp, 'competitions')}
                      onDelete={() => handleDelete('comp', comp.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-xs font-bold uppercase tracking-widest text-gray-400">
                        <th className="px-6 py-4">İstifadəçi</th>
                        <th className="px-6 py-4">Email</th>
                        <th className="px-6 py-4">Rol</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Əməliyyat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {items.users.map(user => (
                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-bold">{user.name}</td>
                          <td className="px-6 py-4 text-gray-500">{user.email}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${user.role === 'admin' ? 'bg-energy-red/10 text-energy-red' : 'bg-blue-100 text-blue-600'}`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${user.is_premium ? 'bg-nature-green/10 text-nature-green' : 'bg-gray-100 text-gray-400'}`}>
                              {user.is_premium ? 'Premium' : 'Standart'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right flex justify-end gap-2">
                            <button 
                              onClick={() => startEditingUser(user)}
                              className="p-2 text-gray-400 hover:text-nature-green transition-colors"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button 
                              onClick={() => handleDelete('user', user.id)}
                              className="p-2 text-gray-400 hover:text-energy-red transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* User Edit Modal */}
                <AnimatePresence>
                  {editingUser && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setEditingUser(null)}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                      />
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative z-10"
                      >
                        <h3 className="font-serif text-2xl font-bold mb-6">İstifadəçini Redaktə Et</h3>
                        <form onSubmit={handleUpdateUser} className="space-y-4">
                          <Input label="Ad Soyad" value={userData.name} onChange={(v: string) => setUserData({...userData, name: v})} />
                          <Input label="Email" value={userData.email} onChange={(v: string) => setUserData({...userData, email: v})} />
                          
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 ml-1">Rol</label>
                            <select 
                              value={userData.role}
                              onChange={e => setUserData({...userData, role: e.target.value})}
                              className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-nature-green outline-none"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                            <input 
                              type="checkbox" 
                              id="is_premium"
                              checked={userData.is_premium === 1}
                              onChange={e => setUserData({...userData, is_premium: e.target.checked ? 1 : 0})}
                              className="w-5 h-5 rounded border-gray-300 text-nature-green focus:ring-nature-green"
                            />
                            <label htmlFor="is_premium" className="text-sm font-bold text-gray-700 cursor-pointer">Premium Status</label>
                          </div>

                          <div className="flex gap-3 pt-4">
                            <button type="submit" className="flex-1 bg-nature-green text-white py-3 rounded-xl font-bold hover:bg-nature-green/90 transition-all">Yenilə</button>
                            <button type="button" onClick={() => setEditingUser(null)} className="flex-1 bg-gray-100 text-gray-500 py-3 rounded-xl font-bold">Ləğv Et</button>
                          </div>
                        </form>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {activeTab === 'plans' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold mb-6 flex items-center gap-2">
                      <Plus size={18} /> Yeni İdman Planı Əlavə Et
                    </h3>
                    <form onSubmit={handleAddOrUpdatePlan} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input label="Plan Adı" value={planData.title} onChange={v => setPlanData({...planData, title: v})} />
                      <Input label="Qiymət" type="number" value={planData.price} onChange={v => setPlanData({...planData, price: v})} />
                      <FileUpload label="Plan Şəkli" value={planData.image_url} onChange={v => setPlanData({...planData, image_url: v})} />
                      <Input label="Fayl URL (PDF/Video)" value={planData.file_url} onChange={v => setPlanData({...planData, file_url: v})} />
                      <div className="md:col-span-2">
                        <TextArea label="Təsvir" value={planData.description} onChange={v => setPlanData({...planData, description: v})} />
                      </div>
                      <div className="md:col-span-2">
                        <button className="w-full bg-nature-green text-white py-3 rounded-xl font-bold hover:bg-nature-green/90 transition-all">
                          {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Əlavə Et'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold">Mövcud Planlar</h3>
                  {items.plans.map(plan => (
                    <AdminListItem 
                      key={plan.id} 
                      title={plan.title} 
                      subtitle={`${plan.price} AZN`}
                      onEdit={() => alert('Redaktə tezliklə aktiv olacaq')}
                      onDelete={() => handleDelete('plan', plan.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'pricing' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold mb-6 flex items-center gap-2 text-nature-green">
                      <Tag size={18} /> Promo Kod Əlavə Et
                    </h3>
                    <form onSubmit={handleAddPromo} className="space-y-4">
                      <Input label="Kod" value={promoData.code} onChange={v => setPromoData({...promoData, code: v})} />
                      <Input label="Endirim (%)" type="number" value={promoData.discount_percent} onChange={v => setPromoData({...promoData, discount_percent: v})} />
                      <Input label="Bitmə Tarixi" type="date" value={promoData.expiry_date} onChange={v => setPromoData({...promoData, expiry_date: v})} />
                      <button className="w-full bg-nature-green text-white py-3 rounded-xl font-bold hover:bg-nature-green/90 transition-all">
                        Əlavə Et
                      </button>
                    </form>
                  </div>
                  <div className="space-y-3">
                    <h4 className="font-bold text-sm text-gray-400 uppercase tracking-widest">Aktiv Promo Kodlar</h4>
                    {items.promoCodes.map(p => (
                      <div key={p.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex justify-between items-center">
                        <div>
                          <div className="font-bold">{p.code}</div>
                          <div className="text-xs text-nature-green">{p.discount_percent}% Endirim</div>
                        </div>
                        <button onClick={() => handleDelete('promo', p.id)} className="text-gray-300 hover:text-energy-red"><Trash2 size={16} /></button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <h3 className="font-bold mb-6 flex items-center gap-2 text-orange-500">
                      <Percent size={18} /> Yeni Kampaniya
                    </h3>
                    <form onSubmit={handleAddCampaign} className="space-y-4">
                      <Input label="Kampaniya Adı" value={campaignData.title} onChange={v => setCampaignData({...campaignData, title: v})} />
                      <Input label="Endirim (%)" type="number" value={campaignData.discount_percent} onChange={v => setCampaignData({...campaignData, discount_percent: v})} />
                      <TextArea label="Təsvir" value={campaignData.description} onChange={v => setCampaignData({...campaignData, description: v})} />
                      <button className="w-full bg-orange-500 text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-all">
                        Kampaniya Yarat
                      </button>
                    </form>
                  </div>
                  <div className="space-y-3">
                    <h4 className="font-bold text-sm text-gray-400 uppercase tracking-widest">Aktiv Kampaniyalar</h4>
                    {items.campaigns.map(c => (
                      <div key={c.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex justify-between items-center">
                        <div>
                          <div className="font-bold">{c.title}</div>
                          <div className="text-xs text-orange-500">{c.discount_percent}% Endirim</div>
                        </div>
                        <button onClick={() => handleDelete('campaign', c.id)} className="text-gray-300 hover:text-energy-red"><Trash2 size={16} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

const SidebarLink = ({ active, onClick, icon: Icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
      active ? 'bg-nature-green text-white shadow-lg shadow-nature-green/20' : 'text-gray-400 hover:bg-gray-50'
    }`}
  >
    <Icon size={20} /> {label}
  </button>
);

const StatCard = ({ label, value, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-2xl ${color} text-white flex items-center justify-center shadow-lg`}>
      <Icon size={24} />
    </div>
    <div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-400 font-bold uppercase tracking-widest">{label}</div>
    </div>
  </div>
);

const AdminListItem = ({ title, subtitle, onEdit, onDelete }: any) => (
  <div className="bg-white p-4 rounded-2xl border border-gray-100 flex justify-between items-center group hover:border-nature-green/30 transition-all">
    <div className="overflow-hidden">
      <div className="font-bold truncate text-sm">{title}</div>
      <div className="text-[10px] text-gray-400 truncate uppercase tracking-widest">{subtitle}</div>
    </div>
    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
      <button onClick={onEdit} className="p-2 text-gray-400 hover:text-nature-green"><Edit2 size={16} /></button>
      <button onClick={onDelete} className="p-2 text-gray-400 hover:text-energy-red"><Trash2 size={16} /></button>
    </div>
  </div>
);

const Input = ({ label, type = 'text', value, onChange }: any) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 ml-1">{label}</label>
    <input 
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-nature-green outline-none transition-all"
    />
  </div>
);

const TextArea = ({ label, value, onChange }: any) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 ml-1">{label}</label>
    <textarea 
      value={value ?? ''}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-nature-green outline-none transition-all min-h-[80px]"
    />
  </div>
);

const FileUpload = ({ label, value, onChange }: { label: string, value: string, onChange: (url: string) => void }) => {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { url } = await api.uploadFile(file);
      onChange(url);
    } catch (error) {
      console.error("Yükləmə xətası:", error);
      alert("Fayl yüklənərkən xəta baş verdi");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 ml-1">{label}</label>
      <div 
        onClick={() => fileInputRef.current?.click()}
        className={`relative w-full aspect-video bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-nature-green/50 transition-all overflow-hidden ${value ? 'border-nature-green/30' : ''}`}
      >
        {value ? (
          <>
            <img src={value} alt="Yüklənmiş şəkil" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <div className="bg-white/20 backdrop-blur-md p-3 rounded-full text-white">
                <Upload size={24} />
              </div>
            </div>
            <button 
              type="button"
              onClick={(e) => { e.stopPropagation(); onChange(''); }}
              className="absolute top-2 right-2 p-1.5 bg-energy-red text-white rounded-full shadow-lg"
            >
              <X size={14} />
            </button>
          </>
        ) : (
          <>
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-2">
              {uploading ? <Loader2 className="animate-spin" /> : <Upload size={20} />}
            </div>
            <div className="text-xs font-bold text-gray-400">Şəkil seçin və ya sürükləyin</div>
          </>
        )}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept="image/*"
        />
      </div>
    </div>
  );
};
