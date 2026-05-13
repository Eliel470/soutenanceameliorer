import React, { useState, useEffect } from 'react';
import { ArrowRight, Star, ShieldCheck, Clock, MapPin, Search, Calendar, Heart, Share2, Sparkles, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { hotelService } from '../services/hotelService';
import { geminiService } from '../services/geminiService';
import { Hotel as HotelType } from '../types';
import { getImageUrl, formatPrice } from '../lib/utils';
import { FavoriteButton } from '../components/FavoriteButton';
import { toast } from 'react-hot-toast';

import { useTitle } from '../hooks/useTitle';

const Home: React.FC = () => {
  useTitle('Accueil');
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [checkin, setCheckin] = useState('');
  const [checkout, setCheckout] = useState('');
  const [featuredHotels, setFeaturedHotels] = useState<HotelType[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [aiQuery, setAiQuery] = useState('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        // Fetch all hotels to show a variety from different cities
        const data = await hotelService.getHotels();
        
        // Ensure Natitingou is included in featured if available
        let featured = [...data].sort((a, b) => (b.stars || 0) - (a.stars || 0));
        
        // If we have Natitingou, make sure it's in the top items
        const natitingouHotel = data.find(h => 
          h.ville?.toLowerCase().includes('natitingou') || 
          h.nom?.toLowerCase().includes('tata somba')
        );
        
        if (natitingouHotel && !featured.slice(0, 6).find(h => h.id === natitingouHotel.id)) {
          featured = [natitingouHotel, ...featured.filter(h => h.id !== natitingouHotel.id)];
        }
        
        setFeaturedHotels(featured.slice(0, 6));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city) params.append('city', city);
    if (checkin) params.append('checkin', checkin);
    if (checkout) params.append('checkout', checkout);
    navigate(`/hotels?${params.toString()}`);
  };

  const handleAiSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    
    setIsAiProcessing(true);
    try {
      const filters = await geminiService.parseSearchQuery(aiQuery);
      const params = new URLSearchParams();
      
      if (filters.city) params.append('city', filters.city);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
      if (filters.stars) params.append('stars', filters.stars.toString());
      if (filters.amenities?.length) params.append('amenities', filters.amenities.join(','));
      if (filters.vibe) params.append('vibe', filters.vibe);
      if (filters.search) params.append('search', filters.search);
      
      // Navigate to hotels with AI filters
      navigate(`/hotels?${params.toString()}&ai=true`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiProcessing(false);
    }
  };

  const quickCities = [
    { name: 'Cotonou' },
    { name: 'Ouidah' },
    { name: 'Grand-Popo' },
    { name: 'Natitingou' }
  ];

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative h-[600px] md:h-[800px] flex items-center justify-center overflow-hidden bg-text-main">
        <div className="absolute inset-0 z-0">
          <img 
            src="/mes-images/fond.png" 
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-1000"
            alt="Benin Luxury Hotel"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-text-main/5 via-transparent to-text-main" />
        </div>
        
        <div className="relative z-10 max-w-5xl mx-auto text-center px-4 space-y-12">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter leading-[0.85]">
              L'évasion <br />
              <span className="text-primary italic">Inattendue.</span>
            </h1>
            <p className="text-[10px] text-white max-w-xl mx-auto font-black uppercase tracking-widest pt-4">
              Découvrez une collection de lieux d'exception, du Golfe de Guinée aux collines de l'Atacora.
            </p>
            
            <div className="pt-8 max-w-xl mx-auto w-full space-y-4">
              <form onSubmit={handleAiSearch} className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-indigo-600 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative">
                  <textarea 
                    placeholder="Décrivez votre séjour de rêve..."
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    className="w-full h-12 px-6 py-3.5 bg-white/10 backdrop-blur-3xl border border-white/20 rounded-2xl text-white text-sm font-bold placeholder:text-white/40 focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all resize-none shadow-2xl overflow-hidden"
                  />
                  <div className="absolute top-1/2 -translate-y-1/2 right-3">
                    <button 
                      type="submit"
                      disabled={isAiProcessing || !aiQuery.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg"
                    >
                      {isAiProcessing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          <span>Trouver</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
              
              <div className="flex flex-wrap justify-center gap-2">
                {["Un hôtel de luxe à Cotonou", "Auberge calme à Natitingou", "Hôtel plage à Grand-Popo"].map((example) => (
                  <button 
                    key={example}
                    onClick={() => {
                      setAiQuery(example);
                    }}
                    className="px-5 py-2 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Moved AI Search Overlay logic - but we remove it now as requested */}

          {/* Search Bar */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="max-w-5xl mx-auto w-full"
          >
            <form onSubmit={handleSearch} className="bg-white p-3 rounded-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] flex flex-col md:flex-row gap-2 border border-white/20">
              <div className="flex-grow flex items-center px-8 gap-4 border-b md:border-b-0 md:border-r border-border-base py-5 md:py-3 transition-colors hover:bg-gray-50/50 rounded-l-2xl">
                <MapPin className="h-5 w-5 text-primary" />
                <div className="flex flex-col items-start w-full">
                  <label className="text-[9px] font-black text-text-muted uppercase tracking-[0.2em] mb-1">Destination</label>
                  <input 
                    type="text" 
                    placeholder="Ville ou hôtel..." 
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-transparent font-black text-base outline-none placeholder:text-text-muted/30 tracking-tight"
                  />
                </div>
              </div>
              
              <div className="md:w-60 flex items-center px-8 gap-4 border-b md:border-b-0 md:border-r border-border-base py-5 md:py-3 transition-colors hover:bg-gray-50/50">
                <Calendar className="h-5 w-5 text-primary" />
                <div className="flex flex-col items-start w-full">
                  <label className="text-[9px] font-black text-text-muted uppercase tracking-[0.2em] mb-1">Arrivée</label>
                  <input 
                    type="date" 
                    value={checkin}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setCheckin(e.target.value)}
                    className="w-full bg-transparent font-bold text-sm outline-none cursor-pointer"
                  />
                </div>
              </div>

              <div className="md:w-60 flex items-center px-8 gap-4 py-5 md:py-3 transition-colors hover:bg-gray-50/50">
                <Calendar className="h-5 w-5 text-primary" />
                <div className="flex flex-col items-start w-full">
                  <label className="text-[9px] font-black text-text-muted uppercase tracking-[0.2em] mb-1">Départ</label>
                  <input 
                    type="date" 
                    value={checkout}
                    min={checkin || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setCheckout(e.target.value)}
                    className="w-full bg-transparent font-bold text-sm outline-none cursor-pointer"
                  />
                </div>
              </div>

              <button className="bg-primary text-white px-10 py-5 rounded-2xl hover:bg-indigo-700 transition-all shadow-2xl shadow-primary/40 active:scale-95 group flex items-center gap-2">
                <Search className="h-5 w-5 transition-transform group-hover:scale-110" />
                <span className="text-xs font-black uppercase tracking-widest">Rechercher</span>
              </button>
            </form>
            
            {/* Quick cities */}
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              <span className="text-[10px] font-black text-white uppercase tracking-widest py-2 mr-2">Suggestions :</span>
              {quickCities.map((item) => (
                <button 
                  key={item.name}
                  onClick={() => navigate(`/hotels?city=${item.name}`)}
                  className="px-5 py-2 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Hotels Section */}
      {!loading && featuredHotels.length > 0 && (
        <section className="bg-bg-base py-24">
          <div className="max-w-7xl mx-auto px-4 space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-4xl md:text-5xl font-black text-text-main tracking-tighter uppercase">Nos Coups de Cœur</h2>
              <p className="text-text-muted text-sm font-medium max-w-lg mx-auto">Une sélection rigoureuse pour des séjours inoubliables.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-10">
              {featuredHotels.map((hotel) => (
                <Link key={hotel.id} to={`/hotels/${hotel.id}`} className="group relative flex flex-col bg-white rounded-[2.5rem] border border-border-base transition-all hover:shadow-2xl overflow-hidden">
                  <div className="relative h-72 overflow-hidden">
                    <img 
                      src={getImageUrl(hotel.image || hotel.images?.[0], `https://picsum.photos/seed/${hotel.id}/1000/800`)} 
                      alt={hotel.nom} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute top-6 left-6">
                      <div className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-xl flex items-center gap-1.5 shadow-sm">
                        <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                        <span className="text-[10px] font-black">{hotel.stars} Étoiles</span>
                      </div>
                    </div>
                    <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
                      <FavoriteButton hotelId={hotel.id} className="!bg-white/90 !text-text-muted hover:!text-red-500" />
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          navigator.clipboard.writeText(`${window.location.origin}/hotels/${hotel.id}`);
                          toast.success("Lien copié !");
                        }}
                        className="p-3 bg-white/90 backdrop-blur-sm rounded-2xl text-text-muted hover:text-primary shadow-sm transition-all"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="absolute bottom-6 left-6 right-6">
                       <div className="px-4 py-2 bg-text-main/80 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-between">
                         <div className="flex items-center gap-2 text-white">
                           <MapPin className="h-3 w-3 text-primary" />
                           <span className="text-[10px] font-bold uppercase tracking-tight truncate max-w-[120px]">{hotel.adresse}</span>
                         </div>
                         <div className="text-white">
                           <span className="text-xs font-black">{formatPrice(hotel.starting_price || 0)}</span>
                           <span className="text-[8px] opacity-60 ml-1">/ nuit</span>
                         </div>
                       </div>
                    </div>
                  </div>
                  <div className="p-8 space-y-4">
                    <h3 className="text-xl font-black text-text-main tracking-tight leading-none transition-colors group-hover:text-primary">{hotel.nom}</h3>
                    <p className="text-sm text-text-muted line-clamp-2 leading-relaxed">
                      {hotel.description || "Un établissement d'exception offrant un confort inégalé et des services haut de gamme."}
                    </p>
                    <div className="pt-4 flex items-center justify-between border-t border-border-base">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-text-main uppercase tracking-tight">{hotel.avg_rating?.toFixed(1) || '4.8'}</span>
                          <span className="text-[8px] font-bold text-text-muted uppercase tracking-tight">Score</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-text-main uppercase tracking-tight">{hotel.total_reviews || '24'}</span>
                          <span className="text-[8px] font-bold text-text-muted uppercase tracking-tight">Avis</span>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-2 group-hover:text-primary" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="text-center pt-4">
               <button onClick={() => navigate('/hotels')} className="inline-flex items-center gap-3 px-8 py-4 bg-white border border-border-base text-text-muted rounded-button font-black text-xs uppercase tracking-widest hover:border-primary hover:text-primary transition-all">
                 Découvrir toute la sélection Prestige <ArrowRight className="h-4 w-4" />
               </button>
            </div>
          </div>
        </section>
      )}

      {/* Featured Destinations */}
      <section className="max-w-7xl mx-auto px-4 space-y-10 pb-20">
        <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-border-base pb-8">
          <div className="space-y-1">
            <div className="text-[10px] font-black text-primary uppercase tracking-widest">Inspiration Locale</div>
            <h2 className="text-4xl font-black text-text-main tracking-tight">Nos Villes Phares</h2>
          </div>
          <Link to="/hotels" className="text-text-muted text-xs font-black uppercase tracking-widest hover:text-primary transition-colors flex items-center gap-2">
            Voir tout le catalogue Bénin <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            { 
              name: 'Cotonou', 
              img: '/mes-images/Cotonou.png',
              desc: 'Énergie & Modernité'
            },
            { 
              name: 'Ouidah', 
              img: '/mes-images/Ouidah.png',
              desc: 'Histoire & Sérénité'
            },
            { 
              name: 'Grand-Popo', 
              img: '/mes-images/grand-popo.png',
              desc: 'Authenticité & Plages'
            },
            { 
              name: 'Natitingou', 
              img: '/mes-images/Natitingou.jpg',
              desc: 'Aventure & Montagnes'
            }
          ].map((city, i) => (
            <Link key={i} to={`/hotels?city=${city.name}`} className="group relative h-[400px] rounded-card overflow-hidden border border-border-base transition-all hover:shadow-2xl">
              <img 
                src={city.img} 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 group-hover:rotate-1"
                alt={city.name}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-text-main/90 via-text-main/20 to-transparent opacity-80 transition-opacity group-hover:opacity-100" />
              <div className="absolute bottom-8 left-8 text-white space-y-1">
                <div className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">{city.desc}</div>
                <h3 className="text-3xl font-black tracking-tighter">{city.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust Features */}
      <section className="max-w-7xl mx-auto px-4 grid md:grid-cols-3 gap-10">
        {[
          { icon: ShieldCheck, title: "Paiement Sécurisé", desc: "Transactions protégées par cryptage SSL de pointe." },
          { icon: Star, title: "Qualité Garantie", desc: "Inspection régulière de chaque établissement partenaire." },
          { icon: Clock, title: "Réservation Instantanée", desc: "Confirmation temps-réelle sans attente inutile." },
        ].map((feature, i) => (
          <div key={i} className="group p-10 bg-white rounded-card border border-border-base transition-all hover:border-primary/30 hover:shadow-xl">
            <div className="p-4 bg-bg-base rounded-2xl text-primary w-fit mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
              <feature.icon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-black text-text-main uppercase tracking-tight mb-2">{feature.title}</h3>
            <p className="text-sm text-text-muted leading-relaxed">{feature.desc}</p>
          </div>
        ))}
      </section>

    </div>
  );
};

export default Home;
