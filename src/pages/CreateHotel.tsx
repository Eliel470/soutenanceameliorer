import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { 
  Building2, 
  MapPin, 
  Info, 
  Plus, 
  Loader2, 
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  X,
  CreditCard,
  FileCheck,
  ShieldCheck,
  Mail,
  Video,
  Phone,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { hotelService } from '../services/hotelService';

// Fix for default marker icon in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const LocationMarker = ({ position, setPosition, onCityFound }: { position: L.LatLng | null, setPosition: (pos: L.LatLng) => void, onCityFound?: (city: string) => void }) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      if (onCityFound) {
        fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${e.latlng.lat}&lon=${e.latlng.lng}`)
          .then(res => res.json())
          .then(data => {
            const city = data.address.city || data.address.town || data.address.village || data.address.suburb || '';
            if (city) onCityFound(city);
          })
          .catch(err => console.error("Error geocoding:", err));
      }
    },
  });

  return position === null ? null : (
    <Marker 
      position={position}
    ></Marker>
  );
};

const CreateHotel: React.FC = () => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Basic Details
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    adresse: '',
    ville: '',
    type: 'Hôtel',
    nombre_chambres: 10,
    equipements: '',
    iban: '',
  });

  // KYP Details
  const [kypType, setKypType] = useState<'particulier' | 'societe'>('particulier');
  const [kypData, setKypData] = useState({
    fullName: '',
    dob: '',
    pob: '',
    residence: '',
    nif: '',
    tva: '',
    raisonSociale: '',
    structureJuridique: '',
    immatriculation: '',
    siege: '',
    dirigeants: '',
  });

  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [kypDocs, setKypDocs] = useState<{ [key: string]: File }>({});

  const [position, setPosition] = useState<L.LatLng | null>(new L.LatLng(6.365, 2.418));
  const [verificationMode, setVerificationMode] = useState<'video' | 'appel'>('video');

  const handleGetLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords;
        const newPos = new L.LatLng(latitude, longitude);
        setPosition(newPos);
        
        // Reverse geocoding to fill text fields
        fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`)
          .then(res => res.json())
          .then(data => {
            const address = data.display_name;
            const city = data.address.city || data.address.town || data.address.village || data.address.suburb || '';
            setFormData(prev => ({
              ...prev,
              adresse: address || prev.adresse,
              ville: city || prev.ville
            }));
          })
          .catch(err => console.error("Error geocoding:", err));
      });
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    const newFiles = [...imageFiles, ...files];
    setImageFiles(newFiles);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => setPreviews(prev => [...prev, reader.result as string]);
      reader.readAsDataURL(file);
    });
  };

  const handleKypDocChange = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setKypDocs(prev => ({ ...prev, [key]: file }));
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = new FormData();
      data.append('nom', formData.nom);
      data.append('description', formData.description);
      data.append('adresse', formData.adresse);
      data.append('ville', formData.ville);
      data.append('type', formData.type);
      data.append('nombre_chambres', String(formData.nombre_chambres));
      data.append('equipements', formData.equipements);
      data.append('iban', formData.iban);
      data.append('gerant_id', user.id);
      data.append('latitude', String(position?.lat || 6.365));
      data.append('longitude', String(position?.lng || 2.418));
      data.append('kyp_type', kypType);
      data.append('kyp_data', JSON.stringify(kypData));
      data.append('verification_mode', verificationMode);

      imageFiles.forEach(file => data.append('room_photos', file));
      Object.entries(kypDocs).forEach(([key, file]) => data.append(`kyp_${key}`, file as Blob));

      await hotelService.createHotel(data);
      navigate('/gerant/dashboard');
    } catch (error: any) {
      alert(`Erreur: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <header className="text-center mb-12 space-y-4">
        <h1 className="text-4xl font-black text-text-main tracking-tight uppercase italic">Configuration Expert</h1>
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black transition-all ${
                step >= i ? 'bg-primary text-white shadow-xl scale-110' : 'bg-gray-100 text-text-muted'
              }`}>
                {i}
              </div>
              {i < 3 && <div className={`w-12 h-1 bg-gray-100 mx-2 rounded-full ${step > i ? 'bg-primary' : ''}`} />}
            </div>
          ))}
        </div>
      </header>

      <div className="bg-white rounded-[3rem] border border-border-base shadow-2xl overflow-hidden min-h-[600px]">
        {step === 1 && (
          <div className="p-12 space-y-8">
              <div className="flex items-center gap-4 border-b border-border-base pb-6">
                <Building2 className="h-8 w-8 text-primary" />
                <h2 className="text-2xl font-black uppercase tracking-tight">Détails de l'établissement</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Nom de l'hôtel</label>
                  <input type="text" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-bold" placeholder="Palais Royal" />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Description</label>
                  <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none font-medium" placeholder="Description complète..." />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest px-1 flex justify-between items-center">
                    <span>Adresse complète</span>
                    <button 
                      type="button" 
                      onClick={handleGetLocation}
                      className="text-primary hover:text-indigo-700 transition-colors flex items-center gap-1 normal-case font-bold"
                    >
                      <MapPin className="h-3 w-3" />
                      Ma position
                    </button>
                  </label>
                  <input type="text" value={formData.adresse} onChange={e => setFormData({...formData, adresse: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none font-bold" placeholder="Rue de l'Aéroport, Cotonou" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Type</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none font-bold">
                    <option value="Hôtel">Hôtel</option>
                    <option value="Appart'Hôtel">Appart'Hôtel</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Nombre de chambres</label>
                  <input type="number" value={formData.nombre_chambres} onChange={e => setFormData({...formData, nombre_chambres: parseInt(e.target.value) || 0})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none font-bold" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Coordonnées bancaires (IBAN)</label>
                  <div className="relative">
                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted" />
                    <input type="text" value={formData.iban} onChange={e => setFormData({...formData, iban: e.target.value})} className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none font-bold" placeholder="BJ..." />
                  </div>
                </div>

                <div className="md:col-span-2 space-y-4">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Photos de l'établissement</label>
                  <div className="grid grid-cols-4 gap-4">
                    {previews.map((src, i) => (
                      <div key={i} className="relative h-24 rounded-xl overflow-hidden border border-border-base">
                        <img src={src} className="w-full h-full object-cover" />
                        <button onClick={() => {
                          setImageFiles(prev => prev.filter((_, idx) => idx !== i));
                          setPreviews(prev => prev.filter((_, idx) => idx !== i));
                        }} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-lg"><X className="h-3 w-3" /></button>
                      </div>
                    ))}
                    <label className="h-24 flex flex-col items-center justify-center border-2 border-dashed border-border-base rounded-xl cursor-pointer hover:bg-gray-50">
                      <Plus className="h-6 w-6 text-text-muted" />
                      <input type="file" multiple className="hidden" onChange={handleImageChange} />
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Localisation Google Maps (Optionnel)</label>
                  <div className="h-48 rounded-2xl overflow-hidden border border-border-base">
                    <MapContainer center={[6.365, 2.418]} zoom={13} style={{ height: '100%' }}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <LocationMarker position={position} setPosition={setPosition} onCityFound={(c) => setFormData(f => ({...f, ville: c}))} />
                    </MapContainer>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-8">
                <button onClick={() => setStep(2)} className="bg-primary text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200">
                  Étape Suivante <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="p-12 space-y-8">
              <div className="flex items-center gap-4 border-b border-border-base pb-6">
                <FileCheck className="h-8 w-8 text-primary" />
                <h2 className="text-2xl font-black uppercase tracking-tight">Connaître son partenaire (KYP)</h2>
              </div>

              <div className="flex gap-4 p-1 bg-gray-100 rounded-2xl">
                <button onClick={() => setKypType('particulier')} className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${kypType === 'particulier' ? 'bg-white shadow-sm text-primary' : 'text-text-muted'}`}>Individu / Particulier</button>
                <button onClick={() => setKypType('societe')} className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${kypType === 'societe' ? 'bg-white shadow-sm text-primary' : 'text-text-muted'}`}>Société / Entité Commerciale</button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {kypType === 'particulier' ? (
                  <>
                    <div className="space-y-1.5 md:col-span-2">
                       <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Nom complet</label>
                       <input type="text" value={kypData.fullName} onChange={e => setKypData({...kypData, fullName: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none" />
                    </div>
                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Date de naissance</label>
                       <input type="date" value={kypData.dob} onChange={e => setKypData({...kypData, dob: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none" />
                    </div>
                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Lieu de naissance</label>
                       <input type="text" value={kypData.pob} onChange={e => setKypData({...kypData, pob: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none" />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                       <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Adresse de résidence principale</label>
                       <input type="text" value={kypData.residence} onChange={e => setKypData({...kypData, residence: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none" />
                    </div>
                    <div className="space-y-4 md:col-span-2">
                      <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Documents requis</label>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-6 border-2 border-dashed border-border-base rounded-2xl text-center space-y-2">
                           <ShieldCheck className="h-6 w-6 text-primary mx-auto" />
                           <p className="text-[9px] font-bold uppercase">Pièce d'identité (Recto/Verso)</p>
                           <input type="file" className="text-[9px]" onChange={e => handleKypDocChange('id', e)} />
                        </div>
                        <div className="p-6 border-2 border-dashed border-border-base rounded-2xl text-center space-y-2">
                           <FileCheck className="h-6 w-6 text-primary mx-auto" />
                           <p className="text-[9px] font-bold uppercase">Justificatif domicile ({"<"}6 mois)</p>
                           <input type="file" className="text-[9px]" onChange={e => handleKypDocChange('residence', e)} />
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-1.5 md:col-span-2">
                       <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Raison Sociale</label>
                       <input type="text" value={kypData.raisonSociale} onChange={e => setKypData({...kypData, raisonSociale: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none" />
                    </div>
                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Structure Juridique</label>
                       <input type="text" value={kypData.structureJuridique} onChange={e => setKypData({...kypData, structureJuridique: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none" placeholder="Ex: SARL" />
                    </div>
                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Numéro d’immatriculation (IFU/Kbis)</label>
                       <input type="text" value={kypData.immatriculation} onChange={e => setKypData({...kypData, immatriculation: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none" />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                       <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Adresse du siège</label>
                       <input type="text" value={kypData.siege} onChange={e => setKypData({...kypData, siege: e.target.value})} className="w-full px-5 py-4 bg-gray-50 border border-border-base rounded-2xl outline-none" />
                    </div>
                    <div className="space-y-4 md:col-span-2">
                        <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Preuve d'existence</label>
                        <div className="p-8 border-2 border-dashed border-border-base rounded-2xl text-center space-y-3">
                           <Building2 className="h-10 w-10 text-primary mx-auto" />
                           <p className="text-[10px] font-bold uppercase">Extrait Kbis, Certificat d'immatriculation...</p>
                           <input type="file" className="block mx-auto text-[10px]" onChange={e => handleKypDocChange('business_proof', e)} />
                        </div>
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-between pt-8">
                <button onClick={() => setStep(1)} className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-text-main transition-colors">Retour</button>
                <button onClick={() => setStep(3)} className="bg-primary text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200">
                  Vérification Finale <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="p-12 space-y-10">
              <div className="flex items-center gap-4 border-b border-border-base pb-6">
                <ShieldCheck className="h-8 w-8 text-primary" />
                <h2 className="text-2xl font-black uppercase tracking-tight">Finalisation & Vérification</h2>
              </div>

              <div className="space-y-6">
                 <div className="p-8 bg-indigo-50 border border-indigo-100 rounded-3xl space-y-4">
                    <div className="flex items-center gap-3">
                       <Mail className="h-6 w-6 text-primary" />
                       <h3 className="font-black text-indigo-900 uppercase tracking-tight">Vérification de l'emplacement</h3>
                    </div>
                    <p className="text-sm text-indigo-700 font-medium leading-relaxed">Une invitation vous a été envoyée par courriel. Souhaitez-vous planifier le rendez-vous de vérification de 30mn par :</p>
                    
                    <div className="grid grid-cols-2 gap-4 pt-2">
                       <button onClick={() => setVerificationMode('video')} className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${verificationMode === 'video' ? 'bg-white border-primary text-primary' : 'bg-white/50 border-transparent text-indigo-400'}`}>
                          <Video className="h-6 w-6" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Vidéo en direct</span>
                       </button>
                       <button onClick={() => setVerificationMode('appel')} className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${verificationMode === 'appel' ? 'bg-white border-primary text-primary' : 'bg-white/50 border-transparent text-indigo-400'}`}>
                          <Phone className="h-6 w-6" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Appel Audio</span>
                       </button>
                    </div>
                 </div>

                 <div className="p-8 bg-amber-50 border border-amber-100 rounded-3xl space-y-4">
                    <div className="flex items-center gap-3">
                       <Clock className="h-6 w-6 text-amber-600" />
                       <h3 className="font-black text-amber-900 uppercase tracking-tight">Délai d'activation</h3>
                    </div>
                    <p className="text-sm text-amber-700 font-medium leading-relaxed">Une fois vos documents validés par nos experts (environ 1 à 2 heures), votre établissement sera automatiquement mis en ligne.</p>
                 </div>
              </div>

              <div className="flex justify-between pt-8">
                <button onClick={() => setStep(2)} className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-text-main transition-colors">Retour</button>
                <button onClick={handleSubmit} disabled={loading} className="bg-primary text-white px-12 py-5 rounded-[2rem] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-400 disabled:opacity-50">
                  {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : <CheckCircle2 className="h-6 w-6" />}
                  Soumettre mon dossier
                </button>
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default CreateHotel;
