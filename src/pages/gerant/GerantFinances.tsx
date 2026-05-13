import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { paymentService } from '../../services/paymentService';
import { Payment } from '../../types';
import { 
  Wallet,
  Loader2,
  TrendingUp,
  Download,
  CreditCard,
  ArrowUpRight,
  History
} from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { toast } from 'react-hot-toast';

const GerantFinances: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const handleExport = () => {
    if (transactions.length === 0) {
      toast.error("Aucune donnée à exporter");
      return;
    }
    const headers = ['ID', 'Date', 'Montant', 'Statut'];
    const rows = transactions.map(t => [
      t.id,
      t.date_paiement || '',
      t.montant,
      t.statut
    ]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `rapport-finances-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Rapport exporté !");
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const data = await paymentService.getManagerTransactions(user.id);
        setTransactions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Calcul du bilan financier...</p>
    </div>
  );

  const totalRevenue = transactions
    .filter(t => t.statut === 'paye')
    .reduce((sum, t) => sum + (t.montant || 0), 0);

  const platformFee = totalRevenue * 0.15;
  const netEarnings = totalRevenue - platformFee;

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <Wallet className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Dashboard Gérant</div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Portefeuille & Revenus</h1>
          </div>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-6 py-3 bg-gray-50 border border-border-base text-text-main rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-100 transition-all active:scale-95"
        >
          <Download className="h-4 w-4" /> Exporter le rapport
        </button>
      </header>

      <div className="grid sm:grid-cols-3 gap-6">
         <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">Chiffre d'Affaires Brut</span>
            <div className="text-2xl font-black text-gray-900">{formatPrice(totalRevenue)}</div>
            <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-tight">+12% vs mois dernier</span>
         </div>
         <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">Commission Guesthouse (15%)</span>
            <div className="text-2xl font-black text-primary">{formatPrice(platformFee)}</div>
            <span className="text-[9px] text-text-muted font-bold uppercase tracking-tight">Déduction automatique</span>
         </div>
         <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-2 group hover:bg-emerald-600 transition-all overflow-hidden relative">
            <span className="text-[10px] font-black uppercase tracking-widest text-text-muted group-hover:text-emerald-100 relative z-10">Revenu Net Partenaire</span>
            <div className="text-3xl font-black text-emerald-600 group-hover:text-white relative z-10">{formatPrice(netEarnings)}</div>
            <div className="absolute -right-4 -bottom-4 p-8 text-emerald-50 opacity-10 group-hover:opacity-20 transition-opacity">
               <TrendingUp className="h-24 w-24" />
            </div>
         </div>
      </div>

      <div className="bg-white rounded-2xl border border-border-base overflow-hidden shadow-sm">
         <div className="p-6 border-b border-border-base">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
               <History className="h-4 w-4 text-primary" /> Historique des transactions
            </h3>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                 <tr className="bg-gray-50/50 border-b border-border-base">
                    <th className="px-8 py-4 text-[10px] font-black text-text-muted uppercase tracking-widest">Date</th>
                    <th className="px-8 py-4 text-[10px] font-black text-text-muted uppercase tracking-widest">Hôtel / Réservation</th>
                    <th className="px-8 py-4 text-[10px] font-black text-text-muted uppercase tracking-widest">Type de Paiement</th>
                    <th className="px-8 py-4 text-[10px] font-black text-text-muted uppercase tracking-widest">Status</th>
                    <th className="px-8 py-4 text-[10px] font-black text-text-muted uppercase tracking-widest text-right">Montant</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-border-base text-sm font-medium">
                  {transactions.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50/20">
                       <td className="px-8 py-5 text-xs text-text-muted">
                         {t.date_paiement ? format(new Date(t.date_paiement), 'dd MMM yyyy HH:mm', { locale: fr }) : 'N/A'}
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex flex-col">
                             <span className="font-bold text-gray-900">{t.reservation_id.substring(0,8)}</span>
                             <span className="text-[10px] text-text-muted uppercase font-bold tracking-tight">Virement Bancaire</span>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <div className="flex items-center gap-2">
                             <CreditCard className="h-3.5 w-3.5 text-gray-400" />
                             <span className="text-xs text-gray-700">FedaPay Mobile</span>
                          </div>
                       </td>
                       <td className="px-8 py-5">
                          <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                            t.statut === 'paye' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                          }`}>
                            {t.statut === 'paye' ? 'Réglé' : 'Erreur'}
                          </span>
                       </td>
                       <td className="px-8 py-5 text-right font-black text-gray-900">
                          {formatPrice(t.montant)}
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default GerantFinances;
