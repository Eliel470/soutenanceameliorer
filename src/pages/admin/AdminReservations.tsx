import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { 
  CalendarDays,
  Loader2,
  Search,
  Filter,
  ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatPrice } from '../../lib/utils';

const AdminReservations: React.FC = () => {
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const data = await api.get('/admin/reservations');
        setReservations(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReservations();
  }, []);

  const filteredReservations = reservations.filter(res => 
    res.client_prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    res.client_nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    res.hotel_nom?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Chargement des réservations...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <CalendarDays className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em]">Administration</div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Gestion des Réservations</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input 
                type="text"
                placeholder="Rechercher un client ou hôtel..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-border-base rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/10 w-64 transition-all"
              />
           </div>
           <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-400">
             {reservations.length} Totales
           </div>
        </div>
      </header>

      <div className="bg-white rounded-2xl border border-border-base overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-border-base">
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Client</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Établissement</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Séjour</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-center">Statut</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-right">Montant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-base">
              {filteredReservations.map((res: any) => (
                <tr key={res.id} className="hover:bg-emerald-50/10 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900">{res.client_prenom} {res.client_nom}</span>
                      <span className="text-[10px] text-text-muted">{res.client_email}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900 text-sm">{res.hotel_nom}</span>
                      <span className="text-[9px] text-primary uppercase font-black tracking-tight">{res.chambre_type}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-gray-900">
                      {res.date_arrivee && res.date_depart ? (
                        <>
                          <span>{format(new Date(res.date_arrivee), 'dd MMM', { locale: fr })}</span>
                          <div className="h-px w-3 bg-gray-300" />
                          <span>{format(new Date(res.date_depart), 'dd MMM', { locale: fr })}</span>
                        </>
                      ) : 'N/A'}
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                      res.statut === 'confirmee' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      res.statut === 'en_attente' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      'bg-red-50 text-red-600 border-red-100'
                    }`}>
                      {res.statut === 'confirmee' ? 'Confirmé' : res.statut === 'en_attente' ? 'Attente' : 'Annulé'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <span className="font-black text-gray-900">{formatPrice(res.prix_total || 0)}</span>
                  </td>
                </tr>
              ))}
              {filteredReservations.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-text-muted italic text-xs">
                    Aucune réservation trouvée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReservations;
