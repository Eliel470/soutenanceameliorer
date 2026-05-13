import React from 'react';
import { ShieldAlert, ArrowRight, TrendingUp, Users, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminOverview: React.FC = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center gap-4">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Administration</div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Panel de Pilotage</h1>
        </div>
      </header>

      <div className="bg-indigo-600 rounded-3xl p-10 text-white relative overflow-hidden shadow-2xl shadow-indigo-200">
         <div className="relative z-10 max-w-lg space-y-6">
            <h2 className="text-4xl font-black tracking-tight leading-none uppercase">Bienvenue sur votre espace de contrôle</h2>
            <p className="text-sm font-medium text-indigo-100 opacity-90">Supervisez l'activité globale de HôteEase, validez les nouveaux partenaires et gérez les configurations critiques de la plateforme.</p>
            <div className="flex gap-4">
               <Link to="/admin/dashboard/partenaires" className="px-6 py-3 bg-white text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50 transition-all flex items-center gap-2">
                  Valider Gérants <ArrowRight className="h-4 w-4" />
               </Link>
            </div>
         </div>
         <div className="absolute top-0 right-0 p-12 opacity-10">
            <ShieldAlert className="h-64 w-64 rotate-12" />
         </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
         <Link to="/admin/dashboard/performance" className="p-8 bg-white rounded-2xl border border-border-base hover:border-primary transition-all group">
            <TrendingUp className="h-8 w-8 text-indigo-600 mb-6 group-hover:scale-110 transition-transform" />
            <h3 className="font-black uppercase tracking-tight mb-2">Performances</h3>
            <p className="text-xs text-text-muted font-medium">Analyses détaillées du CA et volume.</p>
         </Link>
         <Link to="/admin/dashboard/roles" className="p-8 bg-white rounded-2xl border border-border-base hover:border-emerald-500 transition-all group">
            <Users className="h-8 w-8 text-emerald-600 mb-6 group-hover:scale-110 transition-transform" />
            <h3 className="font-black uppercase tracking-tight mb-2">Comptes</h3>
            <p className="text-xs text-text-muted font-medium">Gérer les accès des utilisateurs.</p>
         </Link>
         <Link to="/admin/dashboard/hotels" className="p-8 bg-white rounded-2xl border border-border-base hover:border-indigo-600 transition-all group">
            <Building2 className="h-8 w-8 text-indigo-600 mb-6 group-hover:scale-110 transition-transform" />
            <h3 className="font-black uppercase tracking-tight mb-2">Établissements</h3>
            <p className="text-xs text-text-muted font-medium">Contrôle du catalogue hôtelier.</p>
         </Link>
      </div>
    </div>
  );
};

export default AdminOverview;
