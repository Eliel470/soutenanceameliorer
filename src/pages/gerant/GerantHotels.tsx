import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { hotelService } from '../../services/hotelService';
import { Hotel as HotelType } from '../../types';
import { 
  Building2, 
  Plus, 
  Loader2, 
  Trash2,
  Star,
  Settings2,
  Tag,
  Bed,
  MessageSquare,
  Clock,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { formatPrice, getImageUrl } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '../../components/common/ConfirmationModal';

const GerantHotels: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hotels, setHotels] = useState<HotelType[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    hotelId: string | null;
    isLoading: boolean;
  }>({
    isOpen: false,
    hotelId: null,
    isLoading: false
  });

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const managedHotels = await hotelService.getManagerHotels(user.id);
      setHotels(managedHotels);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleDelete = async () => {
    if (!confirmModal.hotelId) return;
    setConfirmModal(prev => ({ ...prev, isLoading: true }));
    try {
      await hotelService.deleteHotel(confirmModal.hotelId);
      toast.success("Hôtel supprimé");
      await fetchData();
    } catch (err) {
      toast.error("Erreur suppression");
    } finally {
      setConfirmModal({ isOpen: false, hotelId: null, isLoading: false });
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Récupération de vos établissements...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Dashboard Gérant</div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Mes Établissements</h1>
          </div>
        </div>
        <div>
           {user?.verification_status === 'verified' ? (
             <Link to="/gerant/setup" className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg active:scale-95">
               <Plus className="h-4 w-4" /> Ajouter un hôtel
             </Link>
           ) : (
             <div className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-400 rounded-xl font-black text-[10px] uppercase tracking-widest border border-gray-200 cursor-not-allowed">
               Vérification requise
             </div>
           )}
        </div>
      </header>

      {user?.verification_status === 'pending' && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-5 flex items-center gap-4 text-amber-800">
          <Clock className="h-5 w-5 shrink-0" />
          <p className="text-[11px] font-bold uppercase tracking-tight">Votre compte est en cours de validation. Vous pourrez gérer vos hôtels une fois approuvé.</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
        {hotels.map(hotel => (
          <div key={hotel.id} className="bg-white rounded-2xl border border-border-base group hover:border-primary/30 hover:shadow-xl transition-all overflow-hidden flex flex-col">
            <div className="h-48 relative overflow-hidden">
              <img 
                src={getImageUrl(hotel.image || (hotel as any).images?.[0]?.url, `https://picsum.photos/seed/${hotel.id}/400/300`)} 
                className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700" 
                alt={hotel.nom} 
              />
              <div className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                 <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                 {hotel.stars} Étoiles
              </div>
            </div>

            <div className="p-6 space-y-6 flex-grow flex flex-col">
              <div className="space-y-1">
                <h3 className="font-black text-text-main text-lg uppercase tracking-tight line-clamp-1">{hotel.nom}</h3>
                <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest truncate">{hotel.adresse}, {hotel.ville}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/50">
                    <span className="text-[8px] font-black uppercase text-indigo-400 block mb-1">Chambres</span>
                    <div className="flex items-center gap-1.5 font-black text-indigo-600 text-xs">
                       <Bed className="h-3.5 w-3.5" /> {hotel.total_rooms || 0} Unités
                    </div>
                 </div>
                 <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100/50">
                    <span className="text-[8px] font-black uppercase text-emerald-400 block mb-1">Status</span>
                    <div className="flex items-center gap-1.5 font-black text-emerald-600 text-[10px] uppercase tracking-widest">
                       {(hotel.status === 'active' || hotel.status === 'approuve') ? 'En Ligne' : 'Hors Ligne'}
                    </div>
                 </div>
              </div>

              <div className="mt-auto pt-6 border-t border-gray-50 grid grid-cols-5 gap-2">
                 <button 
                   onClick={() => navigate(`/gerant/hotels/${hotel.id}/rooms`)}
                   className="col-span-3 py-3 bg-primary text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-sm active:scale-95"
                 >
                   Gérer les chambres
                 </button>
                 <button 
                   onClick={() => navigate(`/gerant/hotels/${hotel.id}/edit`)}
                   className="p-3 bg-gray-50 text-text-muted hover:text-primary rounded-xl transition-all border border-transparent hover:border-border-base"
                 >
                    <Settings2 className="h-5 w-5" />
                 </button>
                 <button 
                   onClick={() => setConfirmModal({ isOpen: true, hotelId: hotel.id, isLoading: false })}
                   className="p-3 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all"
                 >
                    <Trash2 className="h-5 w-5" />
                 </button>
              </div>
            </div>
          </div>
        ))}

        {hotels.length === 0 && (
          <div className="col-span-full py-24 border-2 border-dashed border-gray-100 rounded-3xl flex flex-col items-center justify-center space-y-4">
             <div className="p-6 bg-gray-50 rounded-2xl text-gray-300">
                <Building2 className="h-12 w-12" />
             </div>
             <p className="text-xs font-black uppercase tracking-widest text-gray-400">Aucun établissement enregistré</p>
          </div>
        )}
      </div>

      <ConfirmationModal 
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, hotelId: null, isLoading: false })}
        onConfirm={handleDelete}
        title="Supprimer l'établissement"
        message="Attention : cette action est irréversible et supprimera toutes les chambres et réservations associées."
        isLoading={confirmModal.isLoading}
        confirmLabel="Supprimer définitivement"
      />
    </div>
  );
};

export default GerantHotels;
