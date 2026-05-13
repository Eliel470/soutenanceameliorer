import React, { useEffect, useState } from 'react';
import { statsService } from '../../services/statsService';
import { 
  BarChart3, 
  TrendingUp, 
  CalendarDays,
  Loader2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatPrice } from '../../lib/utils';

const AdminPerformance: React.FC = () => {
  const [monthlyStats, setMonthlyStats] = useState<any[]>([]);
  const [distributionData, setDistributionData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mStats, distStats] = await Promise.all([
          statsService.getMonthlyAdminStats(),
          statsService.getDistributionStats()
        ]);
        setMonthlyStats(mStats);
        setDistributionData(distStats);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatMonth = (monthStr: string) => {
    try {
      return format(parseISO(monthStr + '-01'), 'MMM yy', { locale: fr });
    } catch {
      return monthStr;
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Chargement des analyses...</p>
    </div>
  );

  return (
    <div className="space-y-12 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center gap-4">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Administration</div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Analyses de Performances</h1>
        </div>
      </header>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Revenue Chart */}
        <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-8">
          <header className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Évolution du Revenu</h3>
              <p className="text-xs text-gray-400 font-medium">Croissance mensuelle du chiffre d'affaires.</p>
            </div>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </header>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyStats} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="month" 
                  tickFormatter={formatMonth}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }}
                  tickFormatter={(val) => `${val / 1000}k`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '16px' }}
                  labelFormatter={formatMonth}
                  formatter={(value: number) => [formatPrice(value), 'Revenu']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#4F46E5" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bookings Chart */}
        <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-8">
          <header className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">Volume de Réservations</h3>
              <p className="text-xs text-gray-400 font-medium">Nombre de séjours confirmés par mois.</p>
            </div>
            <CalendarDays className="h-5 w-5 text-blue-500" />
          </header>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStats} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="month" 
                  tickFormatter={formatMonth}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }}
                />
                <Tooltip 
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '16px' }}
                  labelFormatter={formatMonth}
                  formatter={(value: number) => [value, 'Réservations']}
                />
                <Bar dataKey="bookings" fill="#10B981" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {distributionData && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-6">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight">Distribution des Rôles</h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData.roles}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="role"
                  >
                    {distributionData.roles.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={['#4F46E5', '#10B981', '#F59E0B'][index % 3]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-6">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight">Établissements par Étoiles</h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={distributionData.stars} margin={{ left: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="stars" type="category" tickFormatter={(val) => `${val} ★`} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="count" fill="#4F46E5" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPerformance;
