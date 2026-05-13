import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { 
  Wallet2,
  Loader2,
  TrendingUp,
  ArrowUpRight,
  History
} from 'lucide-react';
import { formatPrice } from '../../lib/utils';

import { toast } from 'react-hot-toast';
import { Download } from 'lucide-react';

const AdminFinances: React.FC = () => {
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const handleExport = () => {
    if (payouts.length === 0) {
      toast.error("Aucune donnée à exporter");
      return;
    }
    const headers = ['Hôtel', 'Gérant', 'Réservations', 'Volume', 'Commission', 'Part de l\'hôtel'];
    const rows = payouts.map(p => {
      const commission = p.total_revenue * 0.15;
      const partnerDue = p.total_revenue - commission;
      return [
        p.hotel_nom,
        `${p.gerant_prenom} ${p.gerant_nom}`,
        p.reservations_count,
        p.total_revenue,
        commission,
        partnerDue
      ];
    });
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `rapport-global-finances-${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    toast.success("Rapport global exporté !");
  };

  useEffect(() => {
    const fetchPayouts = async () => {
      try {
        const data = await api.get('/admin/payouts');
        setPayouts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPayouts();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Chargement financier...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <Wallet2 className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Administration</div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Finances & Commissions</h1>
          </div>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-900/10"
        >
          <Download className="h-4 w-4" /> Exporter le rapport global
        </button>
      </header>

      <div className="bg-white rounded-2xl border border-border-base overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-border-base">
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Hôtel / Gérant</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Réservations</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-right">Volume Total</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-right text-primary">Com. Plateforme</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-right text-emerald-600">Dû au partenaire</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-base">
              {payouts.map((pay: any) => {
                const commission = pay.total_revenue * 0.15;
                const partnerDue = pay.total_revenue - commission;
                return (
                  <tr key={pay.hotel_id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900 text-sm">{pay.hotel_nom}</span>
                        <span className="text-[9px] text-text-muted uppercase font-bold tracking-widest">{pay.gerant_prenom} {pay.gerant_nom}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <History className="h-3.5 w-3.5 text-gray-400" />
                        <span className="text-xs font-bold text-gray-900">{pay.reservations_count}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right font-bold text-gray-900 text-sm">
                      {formatPrice(pay.total_revenue || 0)}
                    </td>
                    <td className="px-8 py-5 text-right font-black text-primary text-sm">
                      {formatPrice(commission)}
                    </td>
                    <td className="px-8 py-5 text-right font-black text-emerald-600 text-sm">
                      {formatPrice(partnerDue)}
                    </td>
                  </tr>
                );
              })}
              {payouts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-text-muted italic text-xs">
                    Aucune donnée financière disponible.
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

export default AdminFinances;
