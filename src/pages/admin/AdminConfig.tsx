import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { 
  Settings,
  Loader2,
  Save,
  Globe,
  Database,
  Lock,
  Mail
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminConfig: React.FC = () => {
  const [settings, setSettings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      const data = await api.get('/admin/settings');
      setSettings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleUpdate = async (key: string, value: string) => {
    setSaving(key);
    try {
      await api.put(`/admin/settings/${key}`, { value });
      toast.success("Paramètre sauvegardé");
      await fetchSettings();
    } catch (err) {
      toast.error("Erreur de sauvegarde");
    } finally {
      setSaving(null);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Chargement des configurations...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center gap-4">
        <div className="p-3 bg-gray-50 text-gray-600 rounded-xl border border-gray-100">
          <Settings className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <div className="text-[10px] font-black text-gray-600 uppercase tracking-[0.4em]">Administration</div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Paramètres du Système</h1>
        </div>
      </header>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Security / SMTP */}
        <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-6">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                 <Lock className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-widest">Sécurité & API</h2>
           </div>
           
           <div className="space-y-6">
              {settings
                .filter(s => {
                  const k = (s.key || s.setting_key || '').toLowerCase();
                  return k.includes('api') || k.includes('key') || k.includes('secret') || k.includes('token');
                })
                .map(s => {
                  const key = s.key || s.setting_key;
                  const value = s.value || s.setting_value || '';
                  return (
                    <div key={key} className="space-y-2 group">
                       <div className="flex justify-between items-center">
                          <label className="text-[10px] font-black uppercase text-text-muted">
                            {key.replace(/_/g, ' ')}
                          </label>
                          {s.description && (
                            <span className="text-[8px] text-gray-400 font-medium italic opacity-0 group-hover:opacity-100 transition-opacity">
                              {s.description}
                            </span>
                          )}
                       </div>
                       <div className="flex gap-2">
                          <input 
                            type="password"
                            defaultValue={value}
                            placeholder={`Entrez ${key.replace(/_/g, ' ')}`}
                            onBlur={(e) => handleUpdate(key, e.target.value)}
                            className="flex-grow px-4 py-2.5 bg-gray-50 border border-border-base rounded-xl text-xs font-bold focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all"
                          />
                       </div>
                    </div>
                  );
                })}
              {settings.filter(s => {
                const k = (s.key || s.setting_key || '').toLowerCase();
                return k.includes('api') || k.includes('key') || k.includes('secret') || k.includes('token');
              }).length === 0 && (
                <div className="py-10 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                  <p className="text-xs text-text-muted font-bold">Aucune clé API configurée</p>
                </div>
              )}
           </div>
        </div>

        {/* Platform Config */}
        <div className="bg-white p-8 rounded-2xl border border-border-base shadow-sm space-y-6">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                 <Globe className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-widest">Configuration Plateforme</h2>
           </div>
           
           <div className="space-y-6">
              {settings
                .filter(s => {
                  const k = (s.key || s.setting_key || '').toLowerCase();
                  return !k.includes('api') && !k.includes('key') && !k.includes('secret') && !k.includes('token');
                })
                .map(s => {
                  const key = s.key || s.setting_key;
                  const value = s.value || s.setting_value || '';
                  return (
                    <div key={key} className="space-y-2 group">
                       <div className="flex justify-between items-center">
                          <label className="text-[10px] font-black uppercase text-text-muted">
                            {key.replace(/_/g, ' ')}
                          </label>
                          {s.description && (
                            <span className="text-[8px] text-gray-400 font-medium italic opacity-0 group-hover:opacity-100 transition-opacity">
                              {s.description}
                            </span>
                          )}
                       </div>
                       <div className="flex gap-2">
                          <input 
                            type="text"
                            defaultValue={value}
                            placeholder={`Entrez ${key.replace(/_/g, ' ')}`}
                            onBlur={(e) => handleUpdate(key, e.target.value)}
                            className="flex-grow px-4 py-2.5 bg-gray-50 border border-border-base rounded-xl text-xs font-bold focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all"
                          />
                       </div>
                    </div>
                  );
                })}
           </div>
        </div>
      </div>
    </div>
  );
};

export default AdminConfig;
