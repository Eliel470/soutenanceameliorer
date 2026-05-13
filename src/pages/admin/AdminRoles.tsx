import React, { useEffect, useState } from 'react';
import { userService } from '../../services/userService';
import { UserProfile, UserRole } from '../../types';
import { 
  ShieldAlert,
  Loader2,
  Search,
  Plus,
  UserCheck,
  UserX,
  ShieldCheck,
  Mail,
  MoreVertical
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion } from 'motion/react';

const AdminRoles: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({
    nom: '', prenom: '', email: '', password: '', role: 'client' as UserRole
  });

  const fetchUsers = async () => {
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (userId: string, currentStatus: any) => {
    try {
      // In a real app we'd have a specific endpoint, let's assume we use verifyUser or similar if extended
      toast.promise(
        userService.verifyUser(userId, currentStatus === 'rejected' ? 'verified' : 'rejected'),
        {
          loading: 'Mise à jour du statut...',
          success: 'Statut utilisateur mis à jour',
          error: 'Échec de la mise à jour'
        }
      ).then(() => fetchUsers());
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Typically we'd have an admin route to create users directly
      // For now let's assume register logic or a specific admin/users post
      toast.success("Demande d'ajout envoyée (Simulé)");
      setShowAddModal(false);
    } catch (err) {
      toast.error("Erreur lors de l'ajout");
    }
  };

  const filteredUsers = users.filter(u => 
    `${u.prenom} ${u.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Génération de la base utilisateurs...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-black text-rose-600 uppercase tracking-[0.4em]">Administration</div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Gestion des Comptes & Accès</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              type="text"
              placeholder="Rechercher un compte..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-border-base rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/10 w-64 transition-all"
            />
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Ajouter un compte
          </button>
        </div>
      </header>

      <div className="bg-white rounded-2xl border border-border-base overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-border-base">
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">Utilisateur</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-center">Rôle</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-center">Statut</th>
                <th className="px-8 py-5 text-[10px] font-black text-text-muted uppercase tracking-[0.2em] text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-base">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 bg-gray-100 flex items-center justify-center rounded-xl font-black text-xs text-gray-500 uppercase">
                        {u.prenom?.[0]}{u.nom?.[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">{u.prenom} {u.nom}</span>
                        <span className="text-[10px] text-text-muted">{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-[0.1em] border ${
                      u.role === 'admin' ? 'bg-red-50 text-red-600 border-red-100' :
                      u.role === 'gerant' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                      'bg-emerald-50 text-emerald-600 border-emerald-100'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border transition-all ${
                      u.verification_status === 'verified' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      u.verification_status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      'bg-gray-100 text-gray-500 border-gray-200'
                    }`}>
                      {u.verification_status === 'verified' ? 'Actif' : u.verification_status === 'pending' ? 'En attente' : 'Désactivé'}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <div className="flex items-center justify-center gap-2">
                       <button 
                         onClick={() => handleToggleStatus(u.id, u.verification_status)}
                         className={`p-2 rounded-lg transition-all border ${
                           u.verification_status === 'rejected' 
                             ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100' 
                             : 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100'
                         }`}
                         title={u.verification_status === 'rejected' ? 'Activer le compte' : 'Désactiver le compte'}
                       >
                         {u.verification_status === 'rejected' ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black uppercase tracking-tight italic">Nouveau Compte</h3>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-bg-base rounded-xl"><MoreVertical className="h-5 w-5" /></button>
              </div>
              
              <form onSubmit={handleAddUser} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-text-muted">Prénom</label>
                    <input required type="text" className="w-full px-4 py-3 bg-gray-50 border border-border-base rounded-xl text-xs font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-text-muted">Nom</label>
                    <input required type="text" className="w-full px-4 py-3 bg-gray-50 border border-border-base rounded-xl text-xs font-bold" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-text-muted">Email Pro</label>
                  <input required type="email" className="w-full px-4 py-3 bg-gray-50 border border-border-base rounded-xl text-xs font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-text-muted">Mot de passe provisoire</label>
                  <input required type="password" underline className="w-full px-4 py-3 bg-gray-50 border border-border-base rounded-xl text-xs font-bold" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-text-muted">Rôle système</label>
                  <select className="w-full px-4 py-3 bg-gray-50 border border-border-base rounded-xl text-xs font-bold outline-none">
                    <option value="client">Explorateur (Client)</option>
                    <option value="gerant">Propriétaire (Gérant)</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>
                
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-6 py-4 bg-gray-50 text-text-muted rounded-2xl font-black text-[10px] uppercase tracking-widest">Annuler</button>
                  <button type="submit" className="flex-1 px-6 py-4 bg-primary text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20">Créer le compte</button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminRoles;
