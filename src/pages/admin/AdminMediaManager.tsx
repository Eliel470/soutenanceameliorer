import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  Trash2, 
  Image as ImageIcon, 
  Copy, 
  Check, 
  Search, 
  Filter,
  MoreVertical,
  Download,
  ExternalLink,
  Loader2,
  FileText
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

interface MediaFile {
  name: string;
  url: string;
  size: number;
  atime: string;
}

const AdminMediaManager: React.FC = () => {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/upload');
      const data = await response.json();
      setFiles(data.files || []);
    } catch (error) {
      console.error('Error fetching files:', error);
      toast.error('Erreur lors du chargement des fichiers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    const formData = new FormData();
    for (let i = 0; i < selectedFiles.length; i++) {
      formData.append('images', selectedFiles[i]);
    }

    try {
      setUploading(true);
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        toast.success('Téléchargement réussi');
        fetchFiles();
      } else {
        const error = await response.json();
        toast.error(error.message || 'Erreur lors du téléchargement');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Une erreur est survenue');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (filename: string) => {
    if (!confirm('Voulez-vous vraiment supprimer ce fichier ?')) return;

    try {
      const response = await fetch(`/api/upload/${filename}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Fichier supprimé');
        setFiles(files.filter(f => f.name !== filename));
      } else {
        toast.error('Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Une erreur est survenue');
    }
  };

  const copyToClipboard = (url: string) => {
    const fullUrl = window.location.origin + url;
    navigator.clipboard.writeText(fullUrl).then(() => {
      setCopiedUrl(url);
      toast.success('Lien copié !');
      setTimeout(() => setCopiedUrl(null), 2000);
    });
  };

  const filteredFiles = files.filter(file => 
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-text-main tracking-tight uppercase">Gestionnaire de Médias</h1>
          <p className="text-sm text-text-muted">Gérez vos images et ressources pour la plateforme</p>
        </div>
        
        <div className="flex items-center gap-3">
          <input 
            type="file" 
            multiple 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleUpload}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? 'Chargement...' : 'Télécharger'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-card border border-border-base overflow-hidden">
        <div className="p-6 border-b border-border-base flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-50/50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input 
              type="text"
              placeholder="Rechercher un fichier..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-border-base rounded-xl text-xs font-bold focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-[10px] font-black text-text-muted uppercase tracking-widest">
              {filteredFiles.length} fichiers
            </div>
            <button className="p-2.5 bg-white border border-border-base rounded-xl text-text-muted hover:text-primary transition-colors">
              <Filter className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
              <p className="text-xs font-bold text-text-muted uppercase tracking-widest">Chargement de votre bibliothèque...</p>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center gap-6 text-center border-2 border-dashed border-gray-100 rounded-3xl">
              <div className="p-6 bg-gray-50 rounded-full">
                <ImageIcon className="h-12 w-12 text-gray-300" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-black text-text-main uppercase tracking-tight">Aucun média trouvé</p>
                <p className="text-xs text-text-muted">Commencez par télécharger vos premières images</p>
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-black text-primary uppercase tracking-widest hover:underline"
              >
                Parcourir mes fichiers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              <AnimatePresence>
                {filteredFiles.map((file, index) => (
                  <motion.div 
                    key={file.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.05 }}
                    className="group relative bg-white border border-border-base rounded-2xl overflow-hidden hover:shadow-xl transition-all h-fit"
                  >
                    <div className="aspect-square bg-gray-50 relative overflow-hidden">
                      <img 
                        src={file.url} 
                        alt={file.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button 
                          onClick={() => copyToClipboard(file.url)}
                          className="p-2.5 bg-white/90 backdrop-blur-sm rounded-xl text-text-main hover:bg-white transition-all transform translate-y-4 group-hover:translate-y-0 duration-300"
                          title="Copier le lien"
                        >
                          {copiedUrl === file.url ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                        </button>
                        <a 
                          href={file.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-2.5 bg-white/90 backdrop-blur-sm rounded-xl text-text-main hover:bg-white transition-all transform translate-y-4 group-hover:translate-y-0 delay-75 duration-300"
                          title="Voir en plein écran"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <button 
                          onClick={() => handleDelete(file.name)}
                          className="p-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all transform translate-y-4 group-hover:translate-y-0 delay-150 duration-300"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="p-3 border-t border-border-base bg-white">
                      <div className="text-[10px] font-black text-text-main truncate uppercase tracking-tight" title={file.name}>
                        {file.name}
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-[8px] font-bold text-text-muted uppercase">{formatSize(file.size)}</span>
                        <span className="text-[8px] font-bold text-text-muted">{new Date(file.atime).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 flex gap-4 items-center">
        <div className="p-3 bg-primary/20 rounded-xl text-primary">
          <FileText className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-black text-text-main uppercase tracking-tight">Comment utiliser vos images ?</h3>
          <p className="text-xs text-text-muted font-medium">
            Cliquez sur l'icône <Copy className="h-3 w-3 inline mb-1" /> pour copier le lien direct de l'image. 
            Vous pouvez ensuite coller ce lien dans les formulaires d'hôtels, de chambres ou de profils pour afficher votre propre média.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminMediaManager;
