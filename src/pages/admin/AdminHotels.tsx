import React, { useEffect, useState } from 'react';
import { hotelService } from '../../services/hotelService';
import { api } from '../../services/api';
import { 
  Building2,
  Loader2,
  Star,
  Eye,
  EyeOff,
  Search,
  CheckCircle,
  XCircle,
  Settings
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Hotel as HotelType } from '../../types';
import { useNavigate } from 'react-router-dom';
import { getImageUrl } from '../../lib/utils';

const AdminHotels: React.FC = () => {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState<HotelType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchHotels = async () => {
    try {
      const data = await hotelService.getHotelsAdmin();
      setHotels(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  const handleUpdateStatus = async (hotelId: string, status: string) => {
    // Mise à jour optimiste pour une interface instantanée
    const oldHotels = [...hotels];
    const newStatus = status === 'active' ? 'approuve' : 'suspendu';
    
    setHotels(prev => prev.map(h => 
      h.id === hotelId ? { ...h, status: newStatus } : h
    ));

    try {
      await api.put(`/admin/hotels/${hotelId}/status`, { status });
      toast.success(`Hôtel ${status === 'active' ? 'activé' : 'désactivé'}`);
    } catch (err) {
      // En cas d'erreur, on revient en arrière
      setHotels(oldHotels);
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const filteredHotels = hotels.filter(h => h.nom.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Inventaire des hôtels...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Administration</div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Gestion du Parc Hôtelier</h1>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Rechercher un hôtel..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-white border border-border-base rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/10 w-64 transition-all"
          />
        </div>
      </header>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHotels.map((hotel: any) => (
          <div key={hotel.id} className="bg-white rounded-2xl border border-border-base overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
            <div className="h-40 relative group">
              <img 
                src={getImageUrl(hotel.image || hotel.images?.[0]?.url, 'https://images.unsplash.com/photo-1566073771259-6a8506099945')} 
                alt={hotel.nom}
                className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-500"
              />
              <div className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                {hotel.stars} Étoiles
              </div>
              <div className="absolute top-4 right-4">
                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                  (hotel.status === 'active' || hotel.status === 'approuve') ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-red-50 text-red-600 border-red-200'
                }`}>
                  {(hotel.status === 'active' || hotel.status === 'approuve') ? 'Activé' : 'Désactivé'}
                </span>
              </div>
            </div>
            
            <div className="p-6 flex-grow flex flex-col">
              <div className="space-y-1 mb-4">
                <h3 className="text-lg font-black text-text-main tracking-tight uppercase line-clamp-1">{hotel.nom}</h3>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">{hotel.ville}, {hotel.adresse}</p>
              </div>

              <div className="mt-auto pt-6 border-t border-gray-50 flex items-center justify-between">
                <div className="flex -space-x-2">
                   {[1,2,3].map(i => (
                     <div key={i} className="w-6 h-6 rounded-lg border-2 border-white bg-gray-100 flex items-center justify-center text-[8px] font-black">{i}</div>
                   ))}
                   <div className="w-6 h-6 rounded-lg border-2 border-white bg-indigo-50 text-indigo-600 flex items-center justify-center text-[8px] font-black">+2</div>
                </div>
                
                <div className="flex gap-2">
                   {(hotel.status === 'active' || hotel.status === 'approuve') ? (
                     <button 
                       onClick={() => handleUpdateStatus(hotel.id, 'inactive')}
                       className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200"
                       title="Désactiver"
                     >
                       <EyeOff className="h-4 w-4" />
                     </button>
                   ) : (
                     <button 
                       onClick={() => handleUpdateStatus(hotel.id, 'active')}
                       className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors border border-transparent hover:border-emerald-200"
                       title="Activer"
                     >
                       <Eye className="h-4 w-4" />
                     </button>
                   )}
                   <button 
                    onClick={() => navigate(`/gerant/hotels/${hotel.id}/rooms`)}
                    className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Gérer les chambres"
                   >
                     <Settings className="h-4 w-4" />
                   </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredHotels.length === 0 && (
          <div className="col-span-full py-20 text-center text-text-muted border-2 border-dashed border-gray-100 rounded-3xl">
            Aucun établissement trouvé.
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminHotels;
