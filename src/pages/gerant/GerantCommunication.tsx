import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  MessagesSquare,
  Loader2,
  Sparkles,
  Send,
  BrainCircuit,
  MessageCircle,
  Building2,
  Save,
  Activity
} from 'lucide-react';
import { api } from '../../services/api';
import { hotelService } from '../../services/hotelService';
import { Hotel as HotelType } from '../../types';
import { toast } from 'react-hot-toast';

const GerantCommunication: React.FC = () => {
  const { user } = useAuth();
  const [hotels, setHotels] = useState<HotelType[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<HotelType | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [aiInstructions, setAiInstructions] = useState('');
  const [loading, setLoading] = useState(true);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const managedHotels = await hotelService.getManagerHotels(user.id);
        setHotels(managedHotels);
        if (managedHotels.length > 0) {
          setSelectedHotel(managedHotels[0]);
          setAiInstructions(managedHotels[0].instructions_ia || '');
          fetchMessages(managedHotels[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const fetchMessages = async (hotelId: string) => {
    try {
      const data = await api.get(`/manager/messages/${hotelId}`);
      setMessages(data);
      if (data.length > 0 && !selectedChat) {
        setSelectedChat(data[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateAiConfig = async () => {
    if (!selectedHotel) return;
    setIsSavingConfig(true);
    try {
      await api.put(`/manager/hotels/${selectedHotel.id}/ai-config`, { instructions_ia: aiInstructions });
      toast.success("Consignes IA mises à jour");
    } catch (err) {
      toast.error("Échec de la mise à jour");
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleAiSuggest = async () => {
    if (!selectedChat || !selectedHotel) return;
    setIsAiGenerating(true);
    try {
      const { aiResponse } = await api.post('/manager/messages/ai-reply', {
        guestMessage: selectedChat.content,
        hotelId: selectedHotel.id
      });
      setReplyMessage(aiResponse);
    } catch (err) {
      toast.error("L'IA n'a pas pu générer de suggestion");
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedChat || !replyMessage.trim() || !user || !selectedHotel) return;
    try {
      await api.post('/manager/messages', {
        receiver_id: Number(selectedChat.sender_id),
        hotel_id: Number(selectedHotel.id),
        content: replyMessage.trim()
      });
      toast.success("Réponse envoyée");
      setReplyMessage('');
      fetchMessages(selectedHotel.id);
    } catch (err: any) {
      console.error('Send reply error:', err);
      toast.error(err.message || "Erreur lors de l'envoi");
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-xs font-black uppercase tracking-widest text-text-muted">Initialisation de l'assistant IA...</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <MessagesSquare className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Dashboard Gérant</div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Assistant Relation Client (IA)</h1>
          </div>
        </div>
        {hotels.length > 1 && (
           <select 
             value={selectedHotel?.id}
             onChange={(e) => {
               const h = hotels.find(h => h.id === e.target.value);
               if (h) {
                 setSelectedHotel(h);
                 setAiInstructions(h.instructions_ia || '');
                 fetchMessages(h.id);
               }
             }}
             className="px-4 py-2 bg-white border border-border-base rounded-xl text-xs font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-primary/10"
           >
              {hotels.map(h => <option key={h.id} value={h.id}>{h.nom}</option>)}
           </select>
        )}
      </header>

      <div className="grid lg:grid-cols-3 gap-8 h-[700px]">
         {/* Sidebar: Chats List */}
         <div className="bg-white rounded-2xl border border-border-base flex flex-col overflow-hidden shadow-sm">
            <div className="p-4 bg-gray-50/50 border-b border-border-base">
               <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Conversations actives</h3>
            </div>
            <div className="flex-grow overflow-y-auto divide-y divide-border-base">
               {messages.map((chat) => (
                 <button 
                   key={chat.id}
                   onClick={() => setSelectedChat(chat)}
                   className={`w-full p-5 text-left transition-all hover:bg-gray-50 flex gap-3 ${selectedChat?.id === chat.id ? 'bg-indigo-50/50 border-l-4 border-primary' : ''}`}
                 >
                    <div className="w-10 h-10 bg-indigo-100 text-primary flex items-center justify-center rounded-xl font-black text-xs uppercase shrink-0">
                       {chat.prenom?.[0] || '?'}{chat.nom?.[0] || ''}
                    </div>
                    <div className="flex flex-col min-w-0">
                       <span className="font-bold text-gray-900 text-sm truncate">{chat.prenom} {chat.nom}</span>
                       <span className="text-[10px] text-text-muted truncate mt-0.5">{chat.content}</span>
                    </div>
                 </button>
               ))}
               {messages.length === 0 && (
                 <div className="p-10 text-center text-text-muted italic text-xs">Aucun message reçu</div>
               )}
            </div>
         </div>

         {/* Chat Window */}
         <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="flex-grow bg-white rounded-2xl border border-border-base flex flex-col overflow-hidden shadow-sm">
               {selectedChat ? (
                 <>
                   <div className="p-4 bg-gray-50/50 border-b border-border-base flex justify-between items-center">
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 bg-indigo-100 text-primary flex items-center justify-center rounded-lg font-black text-[10px] uppercase">
                            {selectedChat.prenom[0]}
                         </div>
                         <span className="font-black text-gray-900 text-xs uppercase tracking-tight">{selectedChat.prenom} {selectedChat.nom}</span>
                      </div>
                      <div className="flex items-center gap-2">
                         <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
                         <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Client en ligne</span>
                      </div>
                   </div>
                   
                   <div className="flex-grow p-6 overflow-y-auto bg-slate-50/30 space-y-4">
                      {/* Original Client Message */}
                      <div className="flex justify-start">
                         <div className="max-w-[80%] bg-white p-4 rounded-2xl rounded-tl-none border border-border-base shadow-sm">
                            <p className="text-sm text-text-main leading-relaxed">{selectedChat.content}</p>
                            <span className="text-[8px] text-text-muted mt-2 block font-bold uppercase">Message reçu</span>
                         </div>
                      </div>
                   </div>

                   <div className="p-6 bg-white border-t border-border-base space-y-4">
                      <div className="flex gap-2">
                         <button 
                           onClick={handleAiSuggest}
                           disabled={isAiGenerating}
                           className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
                         >
                            {isAiGenerating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                            Suggestion IA
                         </button>
                      </div>
                      <div className="relative">
                         <textarea 
                           rows={3}
                           placeholder="Rédigez votre réponse ou utilisez la suggestion IA..."
                           value={replyMessage}
                           onChange={(e) => setReplyMessage(e.target.value)}
                           className="w-full p-4 bg-gray-50 border border-border-base rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                         />
                         <button 
                           onClick={handleSendMessage}
                           className="absolute right-3 bottom-3 p-3 bg-primary text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg active:scale-90"
                         >
                            <Send className="h-4 w-4" />
                         </button>
                      </div>
                   </div>
                 </>
               ) : (
                 <div className="flex-grow flex flex-col items-center justify-center p-20 text-center space-y-4">
                    <div className="p-6 bg-gray-50 rounded-2xl text-gray-200">
                       <MessageCircle className="h-10 w-10" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-text-muted">Sélectionnez une discussion</p>
                 </div>
               )}
            </div>

            {/* AI Settings Bloc */}
            <div className="bg-indigo-900 text-white rounded-2xl p-8 shadow-xl shadow-indigo-900/10 space-y-6">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                     <BrainCircuit className="h-6 w-6 text-indigo-300" />
                     <div className="space-y-0.5">
                        <h3 className="text-sm font-black uppercase tracking-widest">Configuration de l'IA</h3>
                        <p className="text-[10px] text-indigo-300 font-medium italic">Personnalisez le comportement de l'assistant pour cet hôtel.</p>
                     </div>
                  </div>
                  <button 
                    onClick={handleUpdateAiConfig}
                    className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all"
                  >
                     {isSavingConfig ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                  </button>
               </div>
               
               <textarea 
                 rows={2}
                 value={aiInstructions}
                 onChange={(e) => setAiInstructions(e.target.value)}
                 placeholder="Ex: 'Réponds toujours avec courtoisie. Mentionne que le check-in est à 14h. Propose un transfert aéroport...'"
                 className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-xs font-medium placeholder:text-white/20 focus:outline-none focus:bg-white/10 transition-all"
               />
            </div>
         </div>
      </div>
    </div>
  );
};

export default GerantCommunication;
