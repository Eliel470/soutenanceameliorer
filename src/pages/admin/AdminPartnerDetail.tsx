import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userService } from '../../services/userService';
import { hotelService } from '../../services/hotelService';
import { UserProfile, Hotel } from '../../types';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Loader2,
  Building2,
  Eye,
  MapPin,
  Star,
  ExternalLink
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getImageUrl } from '../../lib/utils';
import { format } from 'date-fns';

const AdminPartnerDetail: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return;
      try {
        const [userData, hotelData] = await Promise.all([
          userService.getUserById(userId),
          hotelService.getManagerHotels(userId)
        ]);
        setUser(userData);
        setHotels(hotelData);
      } catch (err: any) {
        console.error('Fetch AdminPartnerDetail Error:', err);
        toast.error(`Erreur de récupération: ${err.message || 'Problème serveur'}`);
        navigate('/admin/dashboard/partenaires');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId, navigate]);

  const handleVerify = async (status: 'verified' | 'rejected') => {
    if (!userId) return;
    setIsProcessing(true);
    try {
      await userService.verifyUser(userId, status);
      setUser(prev => prev ? { ...prev, verification_status: status } : null);
      toast.success(status === 'verified' ? "Compte approuvé !" : "Candidature rejetée");
    } catch (err: any) {
      toast.error(`Erreur de validation: ${err.message || ''}`);
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Chargement du profil...</p>
    </div>
  );

  if (!user) return <div className="p-20 text-center">Utilisateur non trouvé</div>;

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-3 bg-white border border-border-base rounded-xl hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="space-y-1">
            <div className="text-[10px] font-black text-amber-600 uppercase tracking-[0.4em]">Administration</div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Dossier Partenaire</h1>
          </div>
        </div>

        <div className="flex gap-3">
          {user.verification_status === 'pending' ? (
            <>
              <button 
                onClick={() => handleVerify('rejected')}
                disabled={isProcessing}
                className="px-6 py-2.5 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all disabled:opacity-50"
              >
                Rejeter
              </button>
              <button 
                onClick={() => handleVerify('verified')}
                disabled={isProcessing}
                className="px-6 py-2.5 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200 disabled:opacity-50 flex items-center gap-2"
              >
                {isProcessing ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                Approuver le dossier
              </button>
            </>
          ) : (
            <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 ${
              user.verification_status === 'verified' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
            }`}>
              {user.verification_status === 'verified' ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              {user.verification_status === 'verified' ? 'Compte Vérifié' : 'Compte Rejeté'}
            </div>
          )}
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Personal Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-border-base shadow-sm space-y-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-24 h-24 bg-primary/10 text-primary flex items-center justify-center rounded-3xl font-black text-3xl">
                {user.prenom?.[0]}{user.nom?.[0]}
              </div>
              <div>
                <h2 className="text-xl font-black text-gray-900 tracking-tight">{user.prenom} {user.nom}</h2>
                <p className="text-[10px] font-black uppercase tracking-widest text-primary">Gérant de Partenariat</p>
              </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-gray-50">
              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 bg-gray-50 text-text-muted flex items-center justify-center rounded-xl group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Email</p>
                  <p className="text-sm font-bold text-text-main">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 bg-gray-50 text-text-muted flex items-center justify-center rounded-xl group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Téléphone</p>
                  <p className="text-sm font-bold text-text-main">{user.phone || 'Non renseigné'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 group">
                <div className="w-10 h-10 bg-gray-50 text-text-muted flex items-center justify-center rounded-xl group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Numéro IFU</p>
                  <p className="text-sm font-bold text-text-main">{user.ifu || 'Non fourni'}</p>
                </div>
              </div>
            </div>
            
            <div className="pt-6 border-t border-gray-50">
               <p className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-4">Statistiques Platforme</p>
               <div className="grid grid-cols-2 gap-4">
                 <div className="bg-gray-50 p-4 rounded-2xl text-center">
                    <p className="text-2xl font-black text-gray-900">{hotels.length}</p>
                    <p className="text-[8px] font-black uppercase tracking-widest text-text-muted">Établissements</p>
                 </div>
                 <div className="bg-gray-50 p-4 rounded-2xl text-center">
                    <p className="text-2xl font-black text-gray-900">
                      {user.created_at ? format(new Date(user.created_at), 'MMM yy') : 'N/A'}
                    </p>
                    <p className="text-[8px] font-black uppercase tracking-widest text-text-muted">Membre depuis</p>
                 </div>
               </div>
            </div>
          </div>
        </div>

        {/* Right Column: KYC Documents & Hotels */}
        <div className="lg:col-span-2 space-y-8">
          {/* KYC Docs */}
          <div className="bg-white p-8 rounded-3xl border border-border-base shadow-sm space-y-6">
            <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight flex items-center gap-2">
              <FileText className="h-5 w-5 text-amber-500" />
              Documents Justificatifs (KYC)
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Pièce d'identité (Recto)</p>
                {user.kyc_doc_recto ? (
                  <div className="aspect-[16/10] bg-gray-100 rounded-2xl overflow-hidden border border-border-base relative group">
                    {user.kyc_doc_recto.toLowerCase().endsWith('.pdf') ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 text-red-500">
                        <FileText className="h-12 w-12 mb-2" />
                        <span className="text-[10px] font-black uppercase">Document PDF</span>
                      </div>
                    ) : (
                      <img src={getImageUrl(user.kyc_doc_recto)} className="w-full h-full object-cover" />
                    )}
                    <button 
                      onClick={() => window.open(getImageUrl(user.kyc_doc_recto), '_blank')}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-black text-[10px] uppercase tracking-widest"
                    >
                      <Eye className="h-5 w-5" />
                      {user.kyc_doc_recto.toLowerCase().endsWith('.pdf') ? 'Ouvrir le PDF' : 'Voir en plein écran'}
                    </button>
                  </div>
                ) : (
                  <div className="aspect-[16/10] bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Non fourni</p>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Pièce d'identité (Verso)</p>
                {user.kyc_doc_verso ? (
                  <div className="aspect-[16/10] bg-gray-100 rounded-2xl overflow-hidden border border-border-base relative group">
                    {user.kyc_doc_verso.toLowerCase().endsWith('.pdf') ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 text-red-500">
                        <FileText className="h-12 w-12 mb-2" />
                        <span className="text-[10px] font-black uppercase">Document PDF</span>
                      </div>
                    ) : (
                      <img src={getImageUrl(user.kyc_doc_verso)} className="w-full h-full object-cover" />
                    )}
                    <button 
                      onClick={() => window.open(getImageUrl(user.kyc_doc_verso), '_blank')}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-black text-[10px] uppercase tracking-widest"
                    >
                      <Eye className="h-5 w-5" />
                      {user.kyc_doc_verso.toLowerCase().endsWith('.pdf') ? 'Ouvrir le PDF' : 'Voir en plein écran'}
                    </button>
                  </div>
                ) : (
                  <div className="aspect-[16/10] bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Non fourni</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Hotels registered by this manager */}
          <div className="bg-white p-8 rounded-3xl border border-border-base shadow-sm space-y-6">
            <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight flex items-center gap-2">
              <Building2 className="h-5 w-5 text-indigo-500" />
              Établissements rattachés
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              {hotels.map(hotel => (
                <div key={hotel.id} className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 items-start hover:bg-white hover:border-indigo-100 transition-all group">
                   <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-border-base">
                      <img src={getImageUrl(hotel.image)} className="w-full h-full object-cover" alt={hotel.nom} />
                   </div>
                   <div className="flex flex-col gap-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate tracking-tight">{hotel.nom}</h4>
                      <div className="flex items-center gap-1 text-[10px] text-text-muted font-black uppercase">
                        <MapPin className="h-3 w-3" />
                        <span className="truncate">{hotel.ville}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                        <span className="text-[10px] font-black">{hotel.stars} ÉToiles</span>
                      </div>
                      <button 
                        onClick={() => navigate(`/hotels/${hotel.id}`)}
                        className="mt-2 text-[8px] font-black uppercase tracking-widest text-indigo-600 flex items-center gap-1 hover:text-indigo-700"
                      >
                         Accéder à la page <ExternalLink className="h-2 w-2" />
                      </button>
                   </div>
                </div>
              ))}
              {hotels.length === 0 && (
                <div className="col-span-full py-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Aucun établissement enregistré</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPartnerDetail;
