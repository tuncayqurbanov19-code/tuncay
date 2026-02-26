import React, { useEffect, useState } from 'react';
import { MapPin, Calendar, Users, ChevronRight, Info, ShieldAlert, Navigation, Phone, Download, X } from 'lucide-react';
import { api } from '../services/api';
import { Tour, User } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export const Tours: React.FC<{ user: User }> = ({ user }) => {
  const [tours, setTours] = useState<Tour[]>([]);
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const [userBookings, setUserBookings] = useState<(number | string)[]>([]);
  const [showSafetyHub, setShowSafetyHub] = useState<Tour | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    api.getTours().then(setTours);
    api.getUserBookings(user.id).then(bookings => {
      setUserBookings(bookings.map((b: any) => b.tour_id));
    });
  }, [user.id]);

  useEffect(() => {
    if (showSafetyHub) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        (err) => console.error(err),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [showSafetyHub]);

  const handleBooking = async (tour: Tour) => {
    try {
      await api.bookTour(user.id, tour.id);
      api.getTours().then(setTours);
      api.getUserBookings(user.id).then(bookings => {
        setUserBookings(bookings.map((b: any) => b.tour_id));
      });
      setSelectedTour(null);
      
      const message = `Yeni Tur Rezervasiyası: ${tour.title}\n\nAd: ____________________\n\nSoyad: ____________________\n\nYaş: ____________________\n\nƏlaqə nömrəsi: ____________________`;
      const whatsappUrl = `https://wa.me/994602377137?text=${encodeURIComponent(message)}`;
      
      window.open(whatsappUrl, '_blank');
    } catch (error) {
      console.error("Rezervasiya xətası:", error);
      alert("Rezervasiya zamanı xəta baş verdi.");
    }
  };

  return (
    <div className="space-y-8 pb-24">
      <header>
        <h1 className="font-serif text-4xl font-bold text-gray-900">Turlar</h1>
        <p className="text-gray-500 mt-2 italic">Yeni marşrutlar kəşf et, təbiətlə bütünləş.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tours.map((tour) => (
          <div 
            key={tour.id} 
            className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-gray-100 group cursor-pointer"
            onClick={() => setSelectedTour(tour)}
          >
            <div className="relative h-48 overflow-hidden">
              <img 
                src={tour.image_url} 
                alt={tour.title} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                {tour.difficulty}
              </div>
              <div className="absolute bottom-4 right-4 bg-nature-green text-white px-4 py-1 rounded-full font-bold">
                {tour.price} ₼
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-serif text-xl font-bold mb-2">{tour.title}</h3>
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <div className="flex items-center gap-1">
                  <MapPin size={14} />
                  <span>{tour.location}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  <span>{new Date(tour.date).toLocaleDateString('az-AZ')}</span>
                </div>
              </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                          <img src={`https://picsum.photos/seed/${tour.id + i}/50/50`} alt="user" />
                        </div>
                      ))}
                    </div>
                    <span className="text-xs text-gray-400 font-bold">+{tour.current_participants} İştirakçı</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {userBookings.includes(tour.id) && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowSafetyHub(tour);
                        }}
                        className="p-2 bg-energy-red/10 text-energy-red rounded-full hover:bg-energy-red/20 transition-colors"
                        title="Təhlükəsizlik Hub-ı"
                      >
                        <ShieldAlert size={18} />
                      </button>
                    )}
                    <ChevronRight className="text-nature-green group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tour Detail Modal */}
      {selectedTour && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end md:items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-t-[2.5rem] md:rounded-[2.5rem] overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="relative h-64">
              <img src={selectedTour.image_url} alt={selectedTour.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <button 
                onClick={() => setSelectedTour(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-serif text-3xl font-bold">{selectedTour.title}</h2>
                  <p className="text-nature-green font-bold mt-1">{selectedTour.location}</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{selectedTour.price} ₼</div>
                  <div className="text-xs text-gray-400 uppercase tracking-widest">Nəfər Başı</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-2xl">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Çətinlik</div>
                  <div className="font-bold">{selectedTour.difficulty}</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Kapasitet</div>
                  <div className="font-bold">{selectedTour.current_participants} / {selectedTour.max_participants}</div>
                </div>
              </div>

              <div>
                <h4 className="font-bold flex items-center gap-2 mb-2">
                  <Info size={18} className="text-nature-green" />
                  Lazımi Ekipmanlar
                </h4>
                <p className="text-gray-600 text-sm leading-relaxed">{selectedTour.equipment}</p>
              </div>

              <div>
                <h4 className="font-bold flex items-center gap-2 mb-2">
                  <Calendar size={18} className="text-nature-green" />
                  Bələdçi Məlumatı
                </h4>
                <p className="text-gray-600 text-sm leading-relaxed">{selectedTour.guide_info}</p>
              </div>

              {userBookings.includes(selectedTour.id) && selectedTour.map_url && (
                <div className="bg-nature-green/5 p-6 rounded-3xl border border-nature-green/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-nature-green">Oflayn Xəritə Hazırdır</h4>
                      <p className="text-xs text-gray-500">İnternet olmadan istifadə üçün yükləyin</p>
                    </div>
                    <a 
                      href={selectedTour.map_url} 
                      download 
                      target="_blank"
                      rel="noreferrer"
                      className="bg-nature-green text-white px-6 py-2 rounded-xl font-bold text-sm hover:bg-nature-green/90 transition-all flex items-center gap-2"
                    >
                      Xəritəni Yüklə
                    </a>
                  </div>
                </div>
              )}

              <button 
                onClick={() => handleBooking(selectedTour)}
                disabled={selectedTour.current_participants >= selectedTour.max_participants}
                className="w-full bg-nature-green text-white py-4 rounded-2xl font-bold text-lg hover:bg-nature-green/90 transition-colors disabled:bg-gray-300"
              >
                {selectedTour.current_participants >= selectedTour.max_participants ? 'Yer Dolub' : 'Rezerv Et'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safety Hub Modal */}
      <AnimatePresence>
        {showSafetyHub && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[70] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl"
            >
              <div className="bg-energy-red p-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <ShieldAlert size={24} />
                  <h2 className="font-bold text-xl">Təhlükəsizlik Hub-ı</h2>
                </div>
                <button onClick={() => setShowSafetyHub(null)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* GPS Coordinates */}
                <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100">
                  <div className="flex items-center gap-3 mb-3 text-gray-500">
                    <Navigation size={18} />
                    <span className="text-xs font-bold uppercase tracking-widest">Cari Koordinatlarınız</span>
                  </div>
                  {coords ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] text-gray-400 uppercase font-bold">Enlik (Lat)</div>
                        <div className="font-mono font-bold text-lg">{coords.lat.toFixed(6)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-gray-400 uppercase font-bold">Uzunluq (Lng)</div>
                        <div className="font-mono font-bold text-lg">{coords.lng.toFixed(6)}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-400 italic">Koordinatlar alınır...</div>
                  )}
                  <p className="text-[10px] text-gray-400 mt-3 italic">
                    * GPS internet olmadan da işləyir. Bu koordinatları bələdçiyə bildirin.
                  </p>
                </div>

                {/* Guide Contact */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-gray-500 px-2">
                    <Phone size={18} />
                    <span className="text-xs font-bold uppercase tracking-widest">Təcili Əlaqə</span>
                  </div>
                  <div className="bg-nature-green/5 p-4 rounded-2xl border border-nature-green/10 flex items-center justify-between">
                    <div>
                      <div className="font-bold">{showSafetyHub.guide_info}</div>
                      <div className="text-xs text-gray-500">Tur Bələdçisi</div>
                    </div>
                    {showSafetyHub.guide_phone && (
                      <a 
                        href={`tel:${showSafetyHub.guide_phone}`}
                        className="w-12 h-12 bg-nature-green text-white rounded-full flex items-center justify-center hover:scale-105 transition-transform"
                      >
                        <Phone size={20} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Offline Map */}
                {showSafetyHub.map_url && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-gray-500 px-2">
                      <Download size={18} />
                      <span className="text-xs font-bold uppercase tracking-widest">Oflayn Xəritə</span>
                    </div>
                    <div className="relative rounded-2xl overflow-hidden border border-gray-100 h-32 group">
                      <img src={showSafetyHub.map_url} alt="Map" className="w-full h-full object-cover blur-[2px] group-hover:blur-0 transition-all" />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <a 
                          href={showSafetyHub.map_url} 
                          target="_blank" 
                          rel="noreferrer"
                          className="bg-white text-gray-900 px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg"
                        >
                          Xəritəni Tam Aç
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* SOS Message */}
                <button 
                  onClick={() => {
                    const msg = `TƏCİLİ KÖMƏK LAZIMDIR!\nTur: ${showSafetyHub.title}\nKoordinatlarım: ${coords ? `${coords.lat}, ${coords.lng}` : 'Alınmadı'}\nİstifadəçi: ${user.name}`;
                    const url = `https://wa.me/${showSafetyHub.guide_phone || '994602377137'}?text=${encodeURIComponent(msg)}`;
                    window.open(url, '_blank');
                  }}
                  className="w-full bg-energy-red text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-energy-red/20 hover:bg-energy-red/90 transition-all flex items-center justify-center gap-3"
                >
                  <ShieldAlert size={24} />
                  SOS Mesajı Göndər
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
