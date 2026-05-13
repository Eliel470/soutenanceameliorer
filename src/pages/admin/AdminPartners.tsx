import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../../services/userService';
import { UserProfile } from '../../types';
import { 
  CheckCircle,
  Loader2,
  Eye,
  FileCheck,
  FileText,
  XCircle,
  Download,
  AlertCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getImageUrl } from '../../lib/utils';
import { format } from 'date-fns';

const AdminPartners: React.FC = () => {
  const [partners, setPartners] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const fetchPartners = async () => {
    try {
      const allUsers = await userService.getAllUsers();
      setPartners(allUsers.filter(u => u.role === 'gerant'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const handleVerify = async (userId: string, status: 'verified' | 'rejected') => {
    setIsProcessing(userId);
    try {
      await userService.verifyUser(userId, status);
      await fetchPartners();
      toast.success(status === 'verified' ? "Partenaire approuvé !" : "Candidature rejetée");
    } catch (err) {
      toast.error("Erreur lors de la validation");
    } finally {
      setIsProcessing(null);
    }
  };

  const navigate = useNavigate();

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Analyse des dossiers...</p>
    </div>
  );

  const pending = partners.filter(p => p.verification_status === 'pending');
  const verified = partners.filter(p => p.verification_status === 'verified');

  return (
    <div className="space-y-12 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center gap-4">
        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
          <CheckCircle className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <div className="text-[10px] font-black text-amber-600 uppercase tracking-[0.4em]">Administration</div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Validation des Partenaires</h1>
        </div>
      </header>

      {/* Pending Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Dossiers en attente</h2>
          <span className="px-3 py-1 bg-amber-100 text-amber-700 text-[10px] font-black rounded-lg">{pending.length}</span>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {pending.map(u => (
            <div key={u.id} className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm space-y-4 hover:shadow-md transition-all group/card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-amber-50 text-amber-600 flex items-center justify-center rounded-xl font-black text-xs">
                    {u.prenom?.[0]}{u.nom?.[0]}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">{u.prenom} {u.nom}</div>
                    <div className="text-[10px] text-text-muted font-medium truncate max-w-[150px]">{u.email}</div>
                  </div>
                </div>
                <button 
                  onClick={() => navigate(`/admin/dashboard/partenaires/${u.id}`)}
                  className="p-2 bg-gray-50 text-text-muted rounded-lg hover:bg-primary hover:text-white transition-all opacity-0 group-hover/card:opacity-100"
                  title="Voir le profil complet"
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-xl space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-text-muted">
                  <span>Numéro IFU</span>
                  <span className="text-text-main">{u.ifu || 'Non fourni'}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <span className="text-[8px] font-black uppercase text-text-muted">Recto</span>
                    {u.kyc_doc_recto ? (
                      <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden border border-border-base relative group">
                        {u.kyc_doc_recto.toLowerCase().endsWith('.pdf') ? (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 text-red-500">
                            <FileText className="h-6 w-6 mb-1" />
                            <span className="text-[8px] font-black uppercase">PDF</span>
                          </div>
                        ) : (
                          <img src={getImageUrl(u.kyc_doc_recto)} className="w-full h-full object-cover" />
                        )}
                        <button 
                          onClick={() => window.open(getImageUrl(u.kyc_doc_recto), '_blank')}
                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                        >
                          <Eye className="h-4 w-4 text-white" />
                        </button>
                      </div>
                    ) : <div className="aspect-video bg-gray-100 rounded-lg" />}
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] font-black uppercase text-text-muted">Verso</span>
                    {u.kyc_doc_verso ? (
                      <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden border border-border-base relative group">
                        {u.kyc_doc_verso.toLowerCase().endsWith('.pdf') ? (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 text-red-500">
                            <FileText className="h-6 w-6 mb-1" />
                            <span className="text-[8px] font-black uppercase">PDF</span>
                          </div>
                        ) : (
                          <img src={getImageUrl(u.kyc_doc_verso)} className="w-full h-full object-cover" />
                        )}
                        <button 
                          onClick={() => window.open(getImageUrl(u.kyc_doc_verso), '_blank')}
                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                        >
                          <Eye className="h-4 w-4 text-white" />
                        </button>
                      </div>
                    ) : <div className="aspect-video bg-gray-100 rounded-lg" />}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => handleVerify(u.id, 'verified')}
                  disabled={isProcessing === u.id}
                  className="flex-1 bg-emerald-500 text-white py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isProcessing === u.id ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Approuver'}
                </button>
                <button 
                  onClick={() => handleVerify(u.id, 'rejected')}
                  disabled={isProcessing === u.id}
                  className="px-4 bg-red-50 text-red-600 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all disabled:opacity-50"
                >
                  Rejeter
                </button>
              </div>
            </div>
          ))}
          {pending.length === 0 && (
            <div className="col-span-full py-16 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 space-y-2">
              <CheckCircle className="h-10 w-10 opacity-20" />
              <p className="text-[10px] font-black uppercase tracking-widest">Aucune demande en attente</p>
            </div>
          )}
        </div>
      </section>

      {/* Verified Section */}
      <section className="space-y-6">
        <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight">Partenaires Certifiés</h2>
        <div className="bg-white rounded-2xl border border-border-base overflow-hidden shadow-sm">
           <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-border-base">
                   <th className="px-8 py-4 text-[10px] font-black text-text-muted uppercase tracking-widest">Nom / Email</th>
                   <th className="px-8 py-4 text-[10px] font-black text-text-muted uppercase tracking-widest">IFU</th>
                   <th className="px-8 py-4 text-[10px] font-black text-text-muted uppercase tracking-widest">Inscrit le</th>
                   <th className="px-8 py-4 text-[10px] font-black text-text-muted uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-base">
                 {verified.map(u => (
                   <tr key={u.id} className="hover:bg-gray-50/30">
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center font-black text-[10px]">{u.prenom?.[0]}{u.nom?.[0]}</div>
                           <div className="flex flex-col">
                              <span className="font-bold text-gray-900">{u.prenom} {u.nom}</span>
                              <span className="text-[10px] text-text-muted">{u.email}</span>
                           </div>
                        </div>
                      </td>
                      <td className="px-8 py-4 text-xs font-bold text-gray-900">{u.ifu || 'N/A'}</td>
                      <td className="px-8 py-4 text-[11px] font-medium text-text-muted">
                        {u.created_at ? format(new Date(u.created_at), 'dd/MM/yyyy') : 'N/A'}
                      </td>
                      <td className="px-8 py-4 text-right flex justify-end gap-2">
                         <button 
                          onClick={() => navigate(`/admin/dashboard/partenaires/${u.id}`)}
                          className="p-2 text-text-muted hover:text-primary transition-colors flex items-center gap-1 text-[10px] font-black uppercase"
                          title="Voir Profil Complet"
                         >
                            <Eye className="h-4 w-4" />
                            Dossier
                         </button>
                         <div className="flex gap-1 border-l border-gray-100 pl-2 ml-1">
                           {(u.kyc_doc_recto || u.kyc_doc_verso || u.kyc_doc) ? (
                             <>
                               {u.kyc_doc_recto && (
                                 <button 
                                   onClick={() => window.open(getImageUrl(u.kyc_doc_recto), '_blank')}
                                   className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                   title="Voir KYC Recto"
                                 >
                                   <FileCheck className="h-4 w-3.5" />
                                 </button>
                               )}
                               {u.kyc_doc_verso && (
                                 <button 
                                   onClick={() => window.open(getImageUrl(u.kyc_doc_verso), '_blank')}
                                   className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                   title="Voir KYC Verso"
                                 >
                                   <FileCheck className="h-4 w-3.5" />
                                 </button>
                               )}
                               {u.kyc_doc && (
                                 <button 
                                   onClick={() => window.open(getImageUrl(u.kyc_doc), '_blank')}
                                   className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                   title="Voir Document Général"
                                 >
                                   <Download className="h-4 w-4" />
                                 </button>
                               )}
                             </>
                           ) : (
                               <span className="text-[8px] font-black uppercase text-gray-300 py-2 italic px-2">Aucun Doc</span>
                           )}
                         </div>
                      </td>
                   </tr>
                 ))}
              </tbody>
           </table>
        </div>
      </section>
    </div>
  );
};

export default AdminPartners;
