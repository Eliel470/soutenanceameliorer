import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { reservationService } from '../../services/reservationService';
import { Reservation } from '../../types';
import { 
  Calendar,
  Loader2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  LayoutList,
  Calendar as CalendarIcon,
  Download,
  ArrowUpDown
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { formatPrice } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import ManagerCalendar from '../../components/dashboard/ManagerCalendar';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { differenceInDays } from 'date-fns';

const GerantReservations: React.FC = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('tous');

  const handleDownloadInvoice = (res: any) => {
    const doc = new jsPDF();
    const total = res.prix_total || 0;
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229); // Primary color
    doc.text("HOTEEASE - RECU DE SEJOUR", 20, 30);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Reçu N°: ${res.id.substring(0, 8).toUpperCase()}`, 20, 40);
    doc.text(`Date d'émission: ${format(new Date(), 'dd/MM/yyyy')}`, 20, 45);

    // Business & Customer Info
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text("Établissement:", 20, 60);
    doc.setFont("helvetica", "normal");
    doc.text(res.hotel_nom || '', 20, 65);
    
    doc.setFont("helvetica", "bold");
    doc.text("Client:", 120, 60);
    doc.setFont("helvetica", "normal");
    doc.text(`${res.client_prenom} ${res.client_nom}`, 120, 65);

    // Table
    autoTable(doc, {
      startY: 80,
      head: [['Description', 'Prix Unitaire', 'Nuits', 'Montant']],
      body: [
        [
          `Séjour Chambre ${res.chambre_type}\ndu ${format(new Date(res.date_arrivee), 'dd/MM/yy')} au ${format(new Date(res.date_depart), 'dd/MM/yy')}`,
          formatPrice(res.chambre_prix || 0),
          differenceInDays(new Date(res.date_depart), new Date(res.date_arrivee)) || 1,
          formatPrice(total)
        ]
      ],
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
    });

    const finalY = (doc as any).lastAutoTable.finalY || 120;

    // Total
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("TOTAL:", 120, finalY + 20);
    doc.setTextColor(79, 70, 229);
    doc.text(formatPrice(total), 160, finalY + 20);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text("HôteEase - Plateforme de réservation hôtelière au Bénin", 20, 280);
    doc.text("Merci de votre confiance.", 160, 280);

    doc.save(`Recu_HoteEase_${res.id.substring(0, 6)}.pdf`);
  };

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await reservationService.getReservationsByManager(user.id);
      setReservations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleUpdateStatus = async (resId: string, status: string) => {
    try {
      await reservationService.updateReservationStatus(resId, status);
      toast.success("Statut mis à jour");
      fetchData();
    } catch (err) {
      toast.error("Échec de la mise à jour");
    }
  };

  const filteredReservations = reservations.filter(res => {
    const matchesSearch = `${res.client_prenom} ${res.client_nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         res.hotel_nom?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'tous' || res.statut === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Récupération du registre...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <Calendar className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em]">Dashboard Gérant</div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Registre des Réservations</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-3 bg-gray-100 p-1 rounded-xl border border-border-base">
           <button 
             onClick={() => setViewMode('list')}
             className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
               viewMode === 'list' ? 'bg-white text-primary shadow-sm' : 'text-text-muted hover:text-text-main'
             }`}
           >
             <LayoutList className="h-3.5 w-3.5" /> Liste
           </button>
           <button 
             onClick={() => setViewMode('calendar')}
             className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
               viewMode === 'calendar' ? 'bg-white text-primary shadow-sm' : 'text-text-muted hover:text-text-main'
             }`}
           >
             <CalendarIcon className="h-3.5 w-3.5" /> Calendrier
           </button>
        </div>
      </header>

      {viewMode === 'calendar' ? (
        <ManagerCalendar reservations={reservations} />
      ) : (
        <>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
             <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input 
                  type="text"
                  placeholder="Rechercher un client..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-border-base rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all"
                />
             </div>
             
             <div className="flex bg-gray-100 p-1 rounded-xl border border-border-base overflow-x-auto w-full md:w-auto">
                {['tous', 'en_attente', 'confirmee', 'annulee'].map(f => (
                  <button 
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`flex-grow md:flex-initial px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                      statusFilter === f ? 'bg-white text-primary shadow-sm' : 'text-text-muted hover:text-text-main'
                    }`}
                  >
                    {f.replace('_', ' ').replace('tous', 'Toutes')}
                  </button>
                ))}
             </div>
          </div>

          <div className="bg-white rounded-2xl border border-border-base overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-border-base">
                    <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Client</th>
                    <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Hôtel / Chambre</th>
                    <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Période</th>
                    <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-center">Statut</th>
                    <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-base">
                  {filteredReservations.map((res: any) => (
                    <tr key={res.id} className="hover:bg-gray-50/30 transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900 text-sm">{res.client_prenom} {res.client_nom}</span>
                          <span className="text-[10px] text-text-muted font-bold lowercase">Ref: {res.id.substring(0,8)}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900 text-xs uppercase tracking-tight">{res.hotel_nom}</span>
                          <span className="text-[10px] text-primary font-black uppercase">{res.chambre_type}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-xs font-bold text-gray-900">
                        {format(new Date(res.date_arrivee), 'dd MMM', { locale: fr })} - {format(new Date(res.date_depart), 'dd MMM', { locale: fr })}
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
                         <div className="flex justify-end gap-2">
                            {res.statut === 'confirmee' && (
                              <button 
                                onClick={() => handleDownloadInvoice(res)}
                                className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-500 hover:text-white transition-all border border-blue-100"
                                title="Télécharger le reçu"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                            )}
                            {res.statut === 'en_attente' && (
                              <>
                                <button 
                                  onClick={() => handleUpdateStatus(res.id, 'confirmee')}
                                  className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-500 hover:text-white transition-all border border-emerald-100"
                                  title="Confirmer"
                                >
                                   <CheckCircle2 className="h-4 w-4" />
                                </button>
                                <button 
                                  onClick={() => handleUpdateStatus(res.id, 'refusee')}
                                  className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-500 hover:text-white transition-all border border-red-100"
                                  title="Refuser"
                                >
                                   <XCircle className="h-4 w-4" />
                                </button>
                              </>
                            )}
                         </div>
                      </td>
                    </tr>
                  ))}
                  {filteredReservations.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-8 py-20 text-center text-text-muted italic text-sm">
                         Aucune réservation enregistrée.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default GerantReservations;
