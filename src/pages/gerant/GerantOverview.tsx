import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { statsService } from '../../services/statsService';
import { reservationService } from '../../services/reservationService';
import { 
  Plus, 
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  Building2,
  Calendar,
  ShieldAlert
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const GerantOverview: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [reservations, setReservations] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      statsService.getManagerStats(user.id).then(setStats);
      reservationService.getReservationsByManager(user.id).then(setReservations);
    }
  }, [user]);

  const today = new Date().toISOString().split('T')[0];
  const arrivalsToday = reservations.filter(r => r.date_arrivee === today && r.statut === 'confirmee');

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {user?.verification_status !== 'verified' && (
        <div className="p-6 bg-amber-50 border border-amber-200 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl">
                 <ShieldAlert className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                 <h3 className="font-black text-amber-900 uppercase tracking-tight leading-none">Compte en attente de validation</h3>
                 <p className="text-xs text-amber-700 font-medium">Vous ne pouvez pas encore ajouter de chambres ou mettre vos hôtels en ligne. Complétez votre profil avec les documents requis.</p>
              </div>
           </div>
           <Link to="/profile" className="px-6 py-3 bg-amber-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-amber-700 transition-all shadow-lg active:scale-95 whitespace-nowrap">
              Finaliser mon profil
           </Link>
        </div>
      )}

      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <div className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Dashboard Gérant</div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Panel de Gestion</h1>
        </div>
        <div className="flex gap-3">
          <Link to="/gerant/setup" className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg active:scale-95">
            <Plus className="h-4 w-4" /> Nouvel Hôtel
          </Link>
        </div>
      </header>

      <div className="grid md:grid-cols-4 gap-6">
          {[
            { label: "Hôtels", value: stats?.hotels || 0, icon: Building2, color: "indigo" },
            { label: "Confirmées", value: reservations.filter(r => r.statut === 'confirmee').length, icon: CheckCircle2, color: "emerald" },
            { label: "Attente", value: stats?.pending || 0, icon: Clock, color: "amber" },
            { label: "Revenue Brut", value: formatPrice(stats?.revenue || 0), icon: TrendingUp, color: "blue" },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-border-base shadow-sm group hover:border-primary transition-all">
               <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-lg bg-${stat.color}-50 text-${stat.color}-600`}>
                     <stat.icon className="h-4 w-4" />
                  </div>
               </div>
               <div className="text-2xl font-black text-gray-900">{stat.value}</div>
               <p className="text-[9px] font-black uppercase tracking-widest text-text-muted mt-1">{stat.label}</p>
            </div>
          ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
         {/* Today arrivals */}
         <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-6">
            <div className="flex items-center justify-between">
               <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                 <Calendar className="h-4 w-4 text-primary" /> Arrivées aujourd'hui
               </h3>
               <span className="text-[10px] text-text-muted font-black">{format(new Date(), 'EEEE dd MMM', { locale: fr })}</span>
            </div>
            
            <div className="space-y-3">
               {arrivalsToday.length > 0 ? arrivalsToday.map(r => (
                 <div key={r.id} className="p-4 bg-gray-50 rounded-xl flex items-center justify-between">
                    <div className="flex flex-col">
                       <span className="font-bold text-gray-900 text-sm">{r.client_prenom} {r.client_nom}</span>
                       <span className="text-[10px] text-text-muted font-bold uppercase">{r.chambre_type}</span>
                    </div>
                    <Link to="/gerant/dashboard/reservations" className="p-2 hover:bg-white rounded-lg transition-all text-primary">
                       <ArrowRight className="h-4 w-4" />
                    </Link>
                 </div>
               )) : (
                 <div className="py-12 text-center text-text-muted italic text-xs border border-dashed border-gray-100 rounded-xl">
                   Aucune arrivée prévue aujourd'hui.
                 </div>
               )}
            </div>
         </div>

         {/* Quick Links */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 h-fit">
            <Link to="/gerant/dashboard/reservations" className="p-6 bg-indigo-50 border border-indigo-100 rounded-2xl flex flex-col justify-between group hover:bg-indigo-600 transition-all min-h-[120px]">
               <Clock className="h-6 w-6 text-indigo-600 group-hover:text-white" />
               <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 group-hover:text-indigo-100">Registre</span>
                  <p className="text-sm font-black text-indigo-900 group-hover:text-white uppercase tracking-tight">Réservations</p>
               </div>
            </Link>
            <Link to="/gerant/dashboard/communication" className="p-6 bg-emerald-50 border border-emerald-100 rounded-2xl flex flex-col justify-between group hover:bg-emerald-600 transition-all min-h-[120px]">
               <Plus className="h-6 w-6 text-emerald-600 group-hover:text-white" />
               <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 group-hover:text-emerald-100">Assistant</span>
                  <p className="text-sm font-black text-emerald-900 group-hover:text-white uppercase tracking-tight">Relation IA</p>
               </div>
            </Link>
            <Link to="/gerant/dashboard/hotels" className="p-6 bg-amber-50 border border-amber-100 rounded-2xl flex flex-col justify-between group hover:bg-amber-600 transition-all min-h-[120px]">
               <Building2 className="h-6 w-6 text-amber-600 group-hover:text-white" />
               <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 group-hover:text-amber-100">Catalogue</span>
                  <p className="text-sm font-black text-amber-900 group-hover:text-white uppercase tracking-tight">Mes Hôtels</p>
               </div>
            </Link>
            <Link to="/gerant/dashboard/finances" className="p-6 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-between group hover:bg-slate-600 transition-all min-h-[120px]">
               <TrendingUp className="h-6 w-6 text-slate-600 group-hover:text-white" />
               <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-100">Bilan</span>
                  <p className="text-sm font-black text-slate-900 group-hover:text-white uppercase tracking-tight">Finances</p>
               </div>
            </Link>
          </div>
      </div>
    </div>
  );
};

export default GerantOverview;
