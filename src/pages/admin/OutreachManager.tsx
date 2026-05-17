import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit, addDoc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { Outreach, Lead } from '../../types';
import { 
  Send, 
  MessageSquare, 
  Phone, 
  Facebook, 
  Instagram, 
  Mail,
  Plus,
  Clock,
  LayoutDashboard,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  User,
  ChevronDown
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';
import { motion, AnimatePresence } from 'motion/react';
import { logActivity, ActivityType } from '../../lib/activityUtils';

export default function OutreachManager() {
  const [activities, setActivities] = useState<Outreach[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'Email' | 'SMS' | 'Social'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLog, setNewLog] = useState<Partial<Outreach>>({
    type: 'Email',
    status: 'Sent',
    notes: '',
    leadId: ''
  });

  useEffect(() => {
    // Current outreach logs
    const q = query(collection(db, 'outreach'), orderBy('date', 'desc'), limit(50));
    const unsubOutreach = onSnapshot(q, (snap) => {
      setActivities(snap.docs.map(d => ({ id: d.id, ...d.data() } as Outreach)));
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.GET, 'outreach');
    });

    // Leads for quick lookup
    const unsubLeads = onSnapshot(collection(db, 'leads'), (snap) => {
      setLeads(snap.docs.map(d => ({ id: d.id, ...d.data() } as Lead)));
      setLoading(false);
    });

    return () => {
      unsubOutreach();
      unsubLeads();
    };
  }, []);

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLog.leadId) return;
    try {
      await addDoc(collection(db, 'outreach'), {
        ...newLog,
        date: Date.now(),
        createdAt: Date.now()
      });
      await logActivity(
        ActivityType.OUTREACH,
        'Outreach Logged',
        `${newLog.type} communication sent to ${getLeadName(newLog.leadId!)}`,
        newLog.leadId
      );
      setIsModalOpen(false);
      setNewLog({ type: 'Email', status: 'Sent', notes: '', leadId: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const getLeadName = (id: string) => leads.find(l => l.id === id)?.companyName || 'Unknown Identity';

  const stats = [
    { label: 'Outreach Today', value: activities.filter(a => new Date(a.date).toDateString() === new Date().toDateString()).length, icon: Send, color: 'text-accent' },
    { label: 'Responses', value: activities.filter(a => a.status === 'Replied').length, icon: MessageSquare, color: 'text-emerald-500' },
    { label: 'Connect Rate', value: '14.2%', icon: TrendingUp, color: 'text-purple-500' },
    { label: 'Followup Queue', value: leads.filter(l => l.stage === 'Follow-Up').length, icon: Clock, color: 'text-amber-500' },
  ];

  return (
    <div className="space-y-6 sm:space-y-10 pb-20 sm:pb-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2 italic">Outreach Control</h1>
          <p className="text-slate-400 font-medium max-w-xl text-sm sm:text-base">Track communication velocity and response rates across the RDS infrastructure.</p>
        </div>
        <div className="flex gap-4">
           <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full md:w-auto px-6 sm:px-8 py-4 rounded-xl sm:rounded-2xl accent-gradient text-white font-black text-[10px] sm:text-xs uppercase tracking-widest shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3"
           >
              <Plus size={20} />
              Index Outreach
           </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((s) => (
          <div key={s.label} className="glass-card p-4 sm:p-6 group hover:border-white/10 transition-all">
            <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform shadow-xl shadow-black/40", s.color)}>
              <s.icon size={20} className="sm:size-[24px]" />
            </div>
            <p className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{s.label}</p>
            <h3 className="text-xl sm:text-3xl font-black text-white">{s.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4 sm:space-y-6 order-2 lg:order-1">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-900/40 p-3 rounded-2xl border border-white/5 backdrop-blur-md gap-4">
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight italic sm:pl-2">Transmission Log</h2>
              <div className="flex gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar">
                 <div className="bg-slate-950 p-1 rounded-xl border border-white/5 flex gap-1 w-full sm:w-auto">
                    {['all', 'Email', 'SMS', 'Call'].map(t => (
                      <button 
                        key={t}
                        onClick={() => setFilter(t as any)}
                        className={cn(
                          "flex-1 sm:flex-none px-3 sm:px-4 py-1.5 rounded-lg text-[9px] sm:text-[10px] font-black uppercase transition-all whitespace-nowrap",
                          filter === t ? "bg-white/10 text-white shadow-xl" : "text-slate-500 hover:text-white"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                 </div>
              </div>
           </div>

           <div className="space-y-4">
              {activities.filter(a => filter === 'all' || a.type === filter).map((a) => (
                <div key={a.id} className="p-5 sm:p-8 glass-card group hover:bg-white/[0.02] transition-all flex flex-col sm:flex-row items-start gap-4 sm:gap-8">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-slate-950 border border-white/5 flex items-center justify-center text-slate-500 group-hover:text-accent group-hover:border-accent/20 transition-all shrink-0 shadow-2xl">
                    {a.type === 'Email' && <Mail size={24} />}
                    {a.type === 'SMS' && <MessageSquare size={24} />}
                    {a.type === 'Call' && <Phone size={24} />}
                    {(a.type === 'Facebook' || a.type === 'Instagram') && <Facebook size={24} />}
                  </div>
                  
                  <div className="flex-1 w-full">
                    <div className="flex items-start justify-between mb-4">
                       <div className="min-w-0">
                          <h4 className="text-base sm:text-lg font-black text-white mb-1 italic tracking-tight truncate">{getLeadName(a.leadId)}</h4>
                          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                             <span className="text-[9px] sm:text-[10px] font-black text-slate-600 uppercase tracking-widest">{a.type} TRANSMISSION</span>
                             <span className="hidden sm:block w-1 h-1 rounded-full bg-slate-800" />
                             <span className="text-[9px] sm:text-[10px] font-mono text-slate-500 whitespace-nowrap">{new Date(a.date).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                       </div>
                       <span className={cn(
                          "text-[8px] sm:text-[9px] font-black uppercase tracking-widest px-2 sm:px-3 py-1 rounded-full border shadow-sm shrink-0",
                          a.status === 'Replied' ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/5" : "text-slate-500 border-slate-500/20 bg-slate-500/5"
                       )}>
                          {a.status}
                       </span>
                    </div>
                    {a.notes && (
                      <div className="p-3 sm:p-4 bg-slate-950 rounded-xl sm:rounded-2xl border border-white/5 shadow-inner">
                         <p className="text-[11px] sm:text-xs text-slate-400 font-medium leading-relaxed italic">"{a.notes}"</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {activities.length === 0 && !loading && (
                <div className="text-center py-20 sm:py-32 glass-card">
                  <Send className="mx-auto text-slate-800 mb-6 w-12 h-12 sm:w-16 sm:h-16" />
                  <p className="text-slate-600 font-black text-[10px] sm:text-sm uppercase tracking-widest italic opacity-40 px-4">No Transmissions Recorded</p>
                </div>
              )}
           </div>
        </div>

        <div className="lg:col-span-4 space-y-6 sm:space-y-8 order-1 lg:order-2">
           <div className="glass-card p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6 sm:mb-8">
                 <Clock className="text-amber-500" size={18} />
                 <h3 className="text-[9px] sm:text-[10px] font-black text-white uppercase tracking-widest">Follow-up Projections</h3>
              </div>
              <div className="space-y-4">
                 {leads.filter(l => l.stage === 'Follow-Up').slice(0, 5).map(lead => (
                   <div key={lead.id} className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-white/5 hover:border-white/10 transition-all cursor-pointer group shadow-inner">
                      <div className="flex justify-between items-start mb-3">
                         <h4 className="text-xs font-black text-white group-hover:text-accent transition-colors italic truncate pr-4">{lead.companyName}</h4>
                         <span className="text-[7px] sm:text-[8px] font-black text-amber-500 px-1.5 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20 uppercase tracking-widest shrink-0">Due</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-600 shrink-0">
                           <User size={14} />
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase truncate">{lead.fullName}</span>
                      </div>
                   </div>
                 ))}
                 {leads.filter(l => l.stage === 'Follow-Up').length === 0 && (
                   <div className="text-center py-6 sm:py-10 opacity-30">
                      <CheckCircle2 className="mx-auto text-emerald-500 mb-3" size={32} />
                      <p className="text-slate-500 italic text-[9px] sm:text-[10px] font-black uppercase tracking-widest">Queue Optimal</p>
                   </div>
                 )}
              </div>
           </div>

           <div className="p-6 sm:p-8 rounded-3xl bg-indigo-600 text-white relative overflow-hidden group">
              <TrendingUp className="absolute -right-4 -bottom-4 w-24 h-24 sm:w-32 sm:h-32 text-indigo-400 opacity-20 group-hover:scale-110 transition-transform" />
              <div className="relative z-10">
                 <h4 className="text-lg sm:text-xl font-black mb-2 italic">Velocity Optimization</h4>
                 <p className="text-[10px] sm:text-xs text-indigo-100 font-medium leading-relaxed mb-6">Current response average: <span className="text-white font-black">12m</span>. Throughput increased by <span className="text-white font-black">18%</span> this period.</p>
                 <button className="w-full py-3 bg-white text-indigo-600 rounded-xl font-black text-[9px] sm:text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all shadow-xl">
                    View Matrix
                 </button>
              </div>
           </div>
        </div>
      </div>

      {/* Outreach Log Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" 
               onClick={() => setIsModalOpen(false)} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="glass-card w-full max-w-lg relative z-10 p-6 sm:p-10 shadow-3xl border border-white/10 ring-1 ring-white/5 overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-10 opacity-5 sm:opacity-10 pointer-events-none hidden sm:block">
                 <Send size={120} className="text-accent" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight italic">Index Transmission</h2>
              <p className="text-slate-500 text-xs sm:text-sm font-medium mb-6 sm:mb-10">Log outreach activity for synchronization across the RDS matrix.</p>
              
              <form onSubmit={handleAddLog} className="space-y-4 sm:space-y-6">
                <div className="space-y-2">
                   <label className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] italic">Target Intelligence Object</label>
                   <div className="relative">
                      <select 
                        required
                        value={newLog.leadId}
                        onChange={(e) => setNewLog({...newLog, leadId: e.target.value})}
                        className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 sm:px-6 py-4 text-white focus:outline-none focus:border-accent appearance-none cursor-pointer font-black text-[10px] sm:text-[11px] uppercase tracking-widest shadow-inner placeholder:text-slate-700 text-sm"
                      >
                         <option value="">Select Opportunity</option>
                         {leads.map(l => (
                           <option key={l.id} value={l.id}>{l.companyName} ({l.fullName})</option>
                         ))}
                      </select>
                      <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" size={18} />
                   </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                   <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] italic">Transmission Protocol</label>
                      <select 
                        value={newLog.type}
                        onChange={(e) => setNewLog({...newLog, type: e.target.value as any})}
                        className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 sm:px-6 py-4 text-white focus:outline-none focus:border-accent appearance-none cursor-pointer font-black text-[10px] sm:text-[11px] uppercase tracking-widest"
                      >
                         <option value="Email">Email</option>
                         <option value="SMS">SMS</option>
                         <option value="Call">Call</option>
                         <option value="Social">Social</option>
                      </select>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] italic">Connection Status</label>
                      <select 
                        value={newLog.status}
                        onChange={(e) => setNewLog({...newLog, status: e.target.value as any})}
                        className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 sm:px-6 py-4 text-white focus:outline-none focus:border-accent appearance-none cursor-pointer font-black text-[10px] sm:text-[11px] uppercase tracking-widest"
                      >
                         <option value="Sent">Sent</option>
                         <option value="Replied">Replied</option>
                         <option value="No Response">No Response</option>
                         <option value="Bounced">Bounced</option>
                      </select>
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] italic">Transmission Intelligence</label>
                   <textarea 
                     value={newLog.notes}
                     onChange={(e) => setNewLog({...newLog, notes: e.target.value})}
                     placeholder="Capture contextual details about this transmission..."
                     className="w-full bg-slate-900 border border-white/5 rounded-xl p-4 sm:p-6 text-sm text-slate-200 focus:outline-none focus:border-accent min-h-[100px] sm:min-h-[120px] transition-all shadow-inner placeholder:text-slate-700"
                   />
                </div>

                <div className="flex items-center gap-4 pt-6 sm:pt-10">
                   <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-4 sm:px-8 py-4 rounded-xl border border-white/10 text-slate-400 font-black uppercase tracking-widest text-[9px] sm:text-[10px] hover:bg-white/5 transition-all text-center"
                   >
                      Abort
                   </button>
                   <button 
                    type="submit"
                    className="flex-1 px-4 sm:px-8 py-4 rounded-xl accent-gradient text-white font-black uppercase tracking-widest text-[9px] sm:text-[10px] shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all text-center"
                   >
                      Commit Log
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
