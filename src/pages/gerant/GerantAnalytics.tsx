import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { statsService } from '../../services/statsService';
import { 
  Activity,
  Loader2,
  TrendingUp,
  Award,
  Users,
  Target
} from 'lucide-react';
import AdvancedStats from '../../components/dashboard/AdvancedStats';
import { formatPrice } from '../../lib/utils';

const GerantAnalytics: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const data = await statsService.getManagerStats(user.id);
        setStats(data);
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
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Analyse des données d'exploitation...</p>
    </div>
  );

  return (
    <div className="space-y-12 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center gap-4">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
          <Activity className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Dashboard Gérant</div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Performances d'Exploitation</h1>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
         <div className="bg-white p-6 rounded-2xl border border-border-base shadow-sm space-y-4">
            <div className="flex items-center justify-between">
               <span className="text-[10px] font-black uppercase text-text-muted">Taux d'occupation</span>
               <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Target className="h-4 w-4" /></div>
            </div>
            <div className="text-2xl font-black text-gray-900">{stats?.occupancy_rate || 0}%</div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
               <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats?.occupancy_rate || 0}%` }} />
            </div>
         </div>
         
         <div className="bg-white p-6 rounded-2xl border border-border-base shadow-sm space-y-4">
            <div className="flex items-center justify-between">
               <span className="text-[10px] font-black uppercase text-text-muted">Note Client Moyenne</span>
               <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Award className="h-4 w-4" /></div>
            </div>
            <div className="text-2xl font-black text-gray-900">{Number(stats?.avg_rating || 0).toFixed(1)} / 5</div>
            <div className="flex gap-1 text-amber-400">
               {[1,2,3,4,5].map(i => (
                 <div 
                  key={i} 
                  className={`h-1 w-full rounded-full ${i <= Math.round(stats?.avg_rating || 0) ? 'bg-amber-400' : 'bg-gray-100'}`} 
                 />
               ))}
            </div>
         </div>

         <div className="bg-white p-6 rounded-2xl border border-border-base shadow-sm space-y-4">
            <div className="flex items-center justify-between">
               <span className="text-[10px] font-black uppercase text-text-muted">Revenu par client (ARPU)</span>
               <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><TrendingUp className="h-4 w-4" /></div>
            </div>
            <div className="text-2xl font-black text-gray-900">{formatPrice(stats?.unique_clients > 0 ? stats.revenue / stats.unique_clients : 0)}</div>
            <p className="text-[9px] text-text-muted font-black uppercase">Basé sur le chiffre d'affaires total</p>
         </div>

         <div className="bg-white p-6 rounded-2xl border border-border-base shadow-sm space-y-4">
            <div className="flex items-center justify-between">
               <span className="text-[10px] font-black uppercase text-text-muted">Clients Uniques</span>
               <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Users className="h-4 w-4" /></div>
            </div>
            <div className="text-2xl font-black text-gray-900">{stats?.unique_clients || 0}</div>
            <div className="flex -space-x-2">
               {[1,2,3,4].map(i => <div key={i} className="w-6 h-6 rounded-lg bg-gray-100 border-2 border-white" />)}
               {stats?.unique_clients > 4 && (
                 <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 text-[8px] font-black flex items-center justify-center border-2 border-white">
                   +{stats.unique_clients - 4}
                 </div>
               )}
            </div>
         </div>
      </div>

      <div className="bg-white rounded-3xl border border-border-base p-10">
         <AdvancedStats managerId={user?.id || ''} />
      </div>
    </div>
  );
};

export default GerantAnalytics;
