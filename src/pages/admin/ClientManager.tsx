import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../../lib/firebase';
import { Client } from '../../types';
import { 
  Building2, 
  Search, 
  Filter, 
  Plus, 
  ExternalLink, 
  BadgeCheck,
  CreditCard,
  Rocket,
  MoreVertical,
  Calendar
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';

export default function ClientManager() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    plan: 'Growth Protocol',
    status: 'Active' as const,
    onboardingStatus: 'Pending' as const,
    notes: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'clients'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setClients(snap.docs.map(d => ({ id: d.id, ...d.data() } as Client)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.GET, 'clients');
    });

    return () => unsub();
  }, []);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const now = Date.now();
      await addDoc(collection(db, 'clients'), {
        ...newClient,
        onboardingProgress: {
          branding: false,
          services: false,
          data: false,
          kickoff: false
        },
        createdAt: now,
        updatedAt: now
      });
      setIsAddModalOpen(false);
      setNewClient({
        companyName: '',
        contactName: '',
        email: '',
        phone: '',
        plan: 'Growth Protocol',
        status: 'Active',
        onboardingStatus: 'Pending',
        notes: ''
      });
    } catch (err) {
      console.error("Error adding client:", err);
    }
  };

  const filteredClients = clients.filter(c => 
    (c.companyName || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.contactName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 sm:space-y-10 pb-20 sm:pb-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2 italic">Client Portfolio</h1>
          <p className="text-slate-400 font-medium text-sm sm:text-base">Monitor your high-value partnerships and implementation health.</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="w-full md:w-auto px-6 py-4 sm:py-3 rounded-2xl bg-accent text-white font-bold text-sm shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Plus size={18} /> New Client
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 sm:p-4 bg-slate-900/50 rounded-2xl border border-white/5">
        <div className="relative flex-1 sm:max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients..."
            className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-accent transition-all"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button className="flex-1 sm:flex-none px-4 py-2 bg-white/5 border border-white/5 rounded-xl text-slate-300 font-bold text-[10px] sm:text-xs hover:bg-white/10 transition-all flex items-center justify-center gap-2">
              <Filter size={14} /> Filter
            </button>
            <div className="hidden sm:block w-px h-8 bg-white/5 mx-2" />
          </div>
          <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 w-full sm:w-auto">
             <button className="flex-1 sm:flex-none px-3 py-2 sm:py-1 bg-accent rounded-lg text-white text-[9px] sm:text-[10px] font-black uppercase">All</button>
             <button className="flex-1 sm:flex-none px-3 py-2 sm:py-1 text-slate-500 text-[9px] sm:text-[10px] font-black uppercase hover:text-white transition-colors">Active</button>
             <button className="flex-1 sm:flex-none px-3 py-2 sm:py-1 text-slate-500 text-[9px] sm:text-[10px] font-black uppercase hover:text-white transition-colors">Boarding</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.map((client) => (
          <div key={client.id} className="glass-card p-5 sm:p-6 group hover:border-accent/30 transition-all cursor-pointer relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical size={16} className="text-slate-600" />
             </div>

             <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 group-hover:bg-accent/10 group-hover:text-accent transition-all duration-500 border border-white/5 shrink-0">
                   <Building2 size={24} />
                </div>
                <div className="min-w-0">
                   <h3 className="text-base sm:text-lg font-black text-white group-hover:text-accent transition-colors truncate">{client.companyName}</h3>
                   <div className="flex items-center gap-2">
                      <BadgeCheck size={12} className="text-emerald-500" />
                      <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500">{client.status}</span>
                   </div>
                </div>
             </div>

             <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                   <div className="flex items-center gap-2 text-slate-400">
                      <Rocket size={14} />
                      <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest">Onboarding</span>
                   </div>
                   <span className={cn(
                     "text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full",
                     client.onboardingStatus === 'Completed' ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                   )}>{client.onboardingStatus}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                   <div className="flex items-center gap-2 text-slate-400">
                      <CreditCard size={14} />
                      <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest">Plan</span>
                   </div>
                   <span className="text-[9px] sm:text-[10px] font-bold text-white truncate max-w-[100px]">{client.plan}</span>
                </div>
             </div>

             <div className="flex items-center justify-between pt-5 sm:pt-6 border-t border-white/5">
                <div className="flex items-center gap-2 text-slate-500">
                   <Calendar size={14} />
                   <span className="text-[9px] sm:text-[10px] font-bold italic">Since {new Date(client.createdAt).toLocaleDateString()}</span>
                </div>
                <button className="p-2 bg-accent/10 text-accent rounded-lg border border-accent/20 sm:opacity-0 group-hover:opacity-100 transition-all hover:bg-accent hover:text-white">
                   <ExternalLink size={14} />
                </button>
             </div>
          </div>
        ))}

        {filteredClients.length === 0 && !loading && (
          <div className="col-span-full py-24 sm:py-32 glass-card text-center">
             <Building2 size={40} className="sm:size-12 mx-auto text-slate-800 mb-6" />
             <h3 className="text-xl font-black text-white mb-2 italic">No clients found</h3>
             <p className="text-slate-500 font-medium text-sm sm:text-base px-4">Once a lead is 'Won', they will appear here as a partner.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" 
              onClick={() => setIsAddModalOpen(false)} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-card w-full max-w-lg relative z-10 p-8 sm:p-10"
            >
              <h2 className="text-2xl font-black text-white italic mb-2 tracking-tight">Onboard Client</h2>
              <p className="text-slate-500 text-xs font-medium mb-8 uppercase tracking-widest">Protocol Fulfillment Activation</p>
              
              <form onSubmit={handleAddClient} className="space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                       <label className="text-[9px] uppercase font-black text-slate-500 tracking-widest pl-1">Company</label>
                       <input 
                         required
                         value={newClient.companyName}
                         onChange={(e) => setNewClient({...newClient, companyName: e.target.value})}
                         className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent transition-all"
                         placeholder="e.g. Skyline Exteriors"
                       />
                    </div>
                    <div className="space-y-1.5">
                       <label className="text-[9px] uppercase font-black text-slate-500 tracking-widest pl-1">Contact</label>
                       <input 
                         required
                         value={newClient.contactName}
                         onChange={(e) => setNewClient({...newClient, contactName: e.target.value})}
                         className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent transition-all"
                         placeholder="John Smith"
                       />
                    </div>
                 </div>

                 <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-black text-slate-500 tracking-widest pl-1">Email Address</label>
                    <input 
                      type="email"
                      required
                      value={newClient.email}
                      onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                      className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent transition-all"
                      placeholder="john@skyline.com"
                    />
                 </div>

                 <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-black text-slate-500 tracking-widest pl-1">Selected Plan</label>
                    <select 
                      value={newClient.plan}
                      onChange={(e) => setNewClient({...newClient, plan: e.target.value})}
                      className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 text-white text-[10px] font-black uppercase tracking-widest focus:outline-none focus:border-accent transition-all"
                    >
                      <option>Growth Protocol</option>
                      <option>Starter Stack</option>
                      <option>Authority Build</option>
                      <option>Custom Enterprise</option>
                    </select>
                 </div>

                 <div className="flex gap-4 mt-8 pt-4">
                    <button 
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="flex-1 py-4 px-6 rounded-xl border border-white/5 text-slate-500 font-black uppercase tracking-widest text-[9px] hover:bg-white/5 transition-all"
                    >
                      Discard
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-4 px-6 rounded-xl bg-accent text-white font-black uppercase tracking-widest text-[9px] shadow-xl shadow-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      Activate Protocol
                    </button>
                 </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
