import { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { Lead, LeadStage } from '../../types';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Plus, 
  LayoutGrid, 
  List, 
  ChevronRight,
  TrendingUp,
  DollarSign,
  Users,
  Target,
  ArrowRight,
  Clock,
  Sparkles,
  Zap,
  Kanban
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';
import LeadDetailDrawer from '../../components/admin/LeadDetailDrawer';

const STAGES: LeadStage[] = [
  'New',
  'Contacted',
  'Follow-Up',
  'Qualified',
  'Offer Sent',
  'Won'
];

const STAGE_CONFIG: Record<string, { color: string; icon: any }> = {
  'New': { color: 'from-blue-500/20 to-blue-600/5', icon: Target },
  'Contacted': { color: 'from-amber-500/20 to-amber-600/5', icon: Zap },
  'Follow-Up': { color: 'from-purple-500/20 to-purple-600/5', icon: Clock },
  'Qualified': { color: 'from-emerald-500/20 to-emerald-600/5', icon: Target },
  'Offer Sent': { color: 'from-indigo-500/20 to-indigo-600/5', icon: Send },
  'Won': { color: 'from-emerald-400/30 to-emerald-500/10', icon: Sparkles }
};

import { Send } from 'lucide-react';

export default function PipelineBoard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'board' | 'list'>('board');
  const [search, setSearch] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'leads'), orderBy('updatedAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() } as Lead));
      setLeads(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.GET, 'leads');
    });

    return () => unsub();
  }, []);

  const moveLead = async (leadId: string, newStage: LeadStage) => {
    try {
      await updateDoc(doc(db, 'leads', leadId), {
        stage: newStage,
        updatedAt: Date.now()
      });
    } catch (error) {
      console.error("Error moving lead:", error);
    }
  };

  const filteredLeads = leads.filter(l => 
    l.companyName.toLowerCase().includes(search.toLowerCase()) ||
    l.fullName.toLowerCase().includes(search.toLowerCase()) ||
    l.id.toLowerCase().includes(search.toLowerCase())
  );

  const getLeadsInStage = (stage: LeadStage) => filteredLeads.filter(l => l.stage === stage);

  const calculateLeadValue = (lead: Lead) => {
     switch(lead.serviceInterest) {
        case 'Starter': return 1500;
        case 'Growth Protocol': return 3500;
        case 'Authority Branding': return 7500;
        default: return 2500;
     }
  };

  const totalValue = leads.reduce((acc, lead) => {
    if (lead.stage === 'Lost') return acc;
    return acc + calculateLeadValue(lead);
  }, 0);

  const openDrawer = (lead: Lead) => {
     setSelectedLead(lead);
     setIsDrawerOpen(true);
  };

  return (
    <div className="space-y-6 sm:space-y-8 h-full flex flex-col pb-20 sm:pb-12">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-accent/20 rounded-lg text-accent shrink-0">
               <Kanban size={20} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight italic">Commerce Pipeline</h1>
          </div>
          <p className="text-slate-400 font-medium text-sm sm:text-base">Synchronize deals across the global conversion matrix.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
           <div className="flex items-center justify-between sm:justify-start gap-6 sm:gap-10 px-6 sm:px-8 py-4 bg-slate-900 border border-white/5 rounded-2xl sm:rounded-3xl shadow-3xl">
              <div className="flex flex-col">
                 <span className="text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Active Objects</span>
                 <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                    <span className="text-base sm:text-lg font-black text-white">{leads.length}</span>
                 </div>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="flex flex-col">
                 <span className="text-[9px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Pipeline Volume</span>
                 <div className="flex items-center gap-2">
                    <DollarSign size={16} className="text-emerald-500" />
                    <span className="text-base sm:text-lg font-black text-white">{totalValue.toLocaleString()}</span>
                 </div>
              </div>
           </div>
           <button className="h-14 px-8 rounded-2xl accent-gradient text-white font-black text-[10px] sm:text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-accent/20 flex items-center justify-center gap-2">
             <Plus size={20} />
             Incept Deal
           </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 sm:gap-6 bg-slate-900/40 p-3 rounded-2xl border border-white/5 backdrop-blur-md">
        <div className="relative w-full sm:max-w-md lg:max-w-2xl">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search deals..."
            className="w-full bg-slate-950 border border-white/5 rounded-xl py-3 sm:py-3.5 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-accent transition-all shadow-inner"
          />
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 items-center flex-1 sm:flex-none">
            <button 
              onClick={() => setView('board')}
              className={cn(
                "flex-1 sm:flex-none px-4 py-2 rounded-lg transition-all text-[9px] sm:text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2",
                view === 'board' ? "bg-white/10 text-white shadow-xl" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <LayoutGrid size={16} />
              <span className="sm:inline">Board</span>
            </button>
            <button 
              onClick={() => setView('list')}
              className={cn(
                "flex-1 sm:flex-none px-4 py-2 rounded-lg transition-all text-[9px] sm:text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2",
                view === 'list' ? "bg-white/10 text-white shadow-xl" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <List size={16} />
              <span className="sm:inline">List</span>
            </button>
          </div>
          <button className="p-3.5 bg-slate-950 border border-white/5 rounded-xl text-slate-500 hover:text-white transition-all shadow-inner">
            <Filter size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto pb-8 custom-scrollbar">
        <div className="flex gap-4 sm:gap-8 h-full min-w-max px-2">
          {STAGES.map((stage) => {
            const stageLeads = getLeadsInStage(stage);
            const stageValue = stageLeads.reduce((acc, l) => acc + calculateLeadValue(l), 0);
            const config = STAGE_CONFIG[stage] || { color: 'from-slate-500/10 to-slate-600/5', icon: Target };

            return (
              <div key={stage} className="w-[280px] sm:w-[340px] flex flex-col group">
                <div className="flex items-center justify-between mb-4 sm:mb-6 px-3">
                  <div className="flex items-center gap-2 sm:gap-3">
                     <div className={cn("w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full", stage === 'Won' ? 'bg-emerald-500' : 'bg-slate-700')} />
                     <h3 className="text-[10px] sm:text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">{stage}</h3>
                     <span className="text-[9px] sm:text-[10px] bg-white/5 text-slate-500 px-2 py-0.5 rounded-full font-black border border-white/5">{stageLeads.length}</span>
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-black text-slate-700 tracking-tighter italic">${stageValue.toLocaleString()}</span>
                </div>

                <div className={cn(
                   "flex-1 bg-slate-950/40 border border-white/5 rounded-2xl sm:rounded-3xl p-3 sm:p-4 space-y-4 min-h-[500px] sm:min-h-[600px] hover:border-white/10 transition-all",
                   "bg-gradient-to-b", config.color
                )}>
                  {stageLeads.length === 0 && (
                     <div className="py-12 text-center opacity-10 group-hover:opacity-30 transition-opacity">
                        <config.icon size={48} className="mx-auto mb-4 text-slate-500" />
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-600">Null Pointer</p>
                     </div>
                  )}

                  <AnimatePresence>
                    {stageLeads.map((lead) => (
                      <motion.div
                        layoutId={lead.id}
                        key={lead.id}
                        onClick={() => openDrawer(lead)}
                        className="glass-card p-4 sm:p-6 cursor-pointer hover:border-accent/40 transition-all active:scale-[0.98] group/card relative shadow-xl hover:shadow-accent/5"
                      >
                        <div className="flex justify-between items-start mb-4 sm:mb-6">
                           <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-900 flex items-center justify-center text-slate-500 font-black text-sm group-hover/card:bg-accent group-hover/card:text-white transition-all shrink-0">
                              {lead.companyName.charAt(0)}
                           </div>
                           <span className="text-[8px] sm:text-[9px] font-black text-slate-600 uppercase tracking-tighter">{formatDate(lead.createdAt)}</span>
                        </div>

                        <div className="min-w-0">
                          <h4 className="text-base sm:text-lg font-black text-white group-hover/card:text-accent transition-colors mb-1 tracking-tight truncate">{lead.companyName}</h4>
                          <div className="flex items-center gap-2 sm:gap-3">
                             <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest truncate">{lead.fullName}</p>
                             <span className="w-1 h-1 rounded-full bg-slate-800 shrink-0" />
                             <span className="text-[8px] sm:text-[9px] font-bold text-slate-600 uppercase italic truncate">{lead.city || 'Remote'}</span>
                          </div>
                        </div>

                        <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-white/5 flex items-center justify-between">
                           <div className="flex items-center gap-2">
                              <DollarSign size={12} className="text-emerald-500 shrink-0" />
                              <span className="text-xs sm:text-sm font-black text-white">${calculateLeadValue(lead).toLocaleString()}</span>
                           </div>
                           <div className={cn(
                             "px-2 py-0.5 sm:px-3 sm:py-1 rounded-lg text-[7px] sm:text-[8px] font-black uppercase tracking-widest border border-white/10 bg-white/5 text-slate-400 truncate max-w-[80px] sm:max-w-none"
                           )}>
                              {lead.serviceInterest}
                           </div>
                        </div>

                        {/* Quick Transfer Overlay on card corner */}
                        <div className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 opacity-0 group-hover/card:opacity-100 transition-all scale-75 group-hover/card:scale-100">
                           <div className="flex flex-col gap-1">
                              <div className="p-2 bg-accent rounded-xl text-white shadow-xl">
                                 <ArrowRight size={14} />
                              </div>
                           </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  <button className="w-full py-3 sm:py-4 rounded-xl sm:rounded-2xl border border-dashed border-white/10 text-slate-700 hover:border-accent/20 hover:text-accent hover:bg-accent/5 transition-all text-[9px] sm:text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 group/add">
                    <Plus size={16} className="group-hover/add:rotate-90 transition-transform" />
                    Hydrate Opportunity
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <LeadDetailDrawer 
        lead={selectedLead} 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
      />
    </div>
  );
}

function formatDate(timestamp: number) {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
