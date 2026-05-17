import { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Mail, 
  Phone, 
  Globe,
  ExternalLink,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  AlertCircle,
  ChevronDown,
  LayoutGrid,
  Table as TableIcon,
  Loader2,
  Zap,
  ChevronRight
} from 'lucide-react';
import { cn, formatDate } from '../../lib/utils';
import { Lead } from '../../types';
import { getFollowUpStatus } from '../../lib/followUpUtils';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc, updateDoc, orderBy } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';
import LeadDetailDrawer from '../../components/admin/LeadDetailDrawer';
import { motion, AnimatePresence } from 'motion/react';

export default function LeadManager() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [interestFilter, setInterestFilter] = useState('All');
  const [followUpFilter, setFollowUpFilter] = useState<'All' | 'Overdue' | 'Due Today' | 'No Contact'>('All');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [newLead, setNewLead] = useState<Partial<Lead>>({
    companyName: '',
    fullName: '',
    email: '',
    phone: '',
    city: '',
    leadSource: 'manual',
    serviceInterest: 'Growth Protocol',
    stage: 'New',
    status: 'active',
    notes: []
  });

  useEffect(() => {
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const leadData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Lead[];
      setLeads(leadData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.GET, 'leads');
    });
    return unsubscribe;
  }, []);

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const now = Date.now();
      await addDoc(collection(db, 'leads'), {
        ...newLead,
        fullName: newLead.fullName || 'Not Specified',
        companyName: newLead.companyName || 'Not Specified',
        email: newLead.email || '',
        phone: newLead.phone || '',
        city: newLead.city || '',
        leadSource: newLead.leadSource || 'manual',
        serviceInterest: newLead.serviceInterest || 'Growth Protocol',
        status: 'active',
        stage: 'New',
        notes: [],
        tags: [],
        followUpDate: now + (2 * 24 * 60 * 60 * 1000),
        createdAt: now,
        updatedAt: now
      });
      setIsAddModalOpen(false);
      setNewLead({
        companyName: '',
        fullName: '',
        email: '',
        phone: '',
        city: '',
        leadSource: 'manual',
        serviceInterest: 'Growth Protocol',
        stage: 'New',
        status: 'active',
        notes: []
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLead = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this lead?')) {
      await deleteDoc(doc(db, 'leads', id));
    }
  };

  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedIds.length} leads?`)) {
      setLoading(true);
      try {
        for (const id of selectedIds) {
          await deleteDoc(doc(db, 'leads', id));
        }
        setSelectedIds([]);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    }
  };

  const toggleSelect = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredLeads.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredLeads.map(l => l.id));
    }
  };

  const openLeadDetails = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDrawerOpen(true);
  };

  const filteredLeads = leads.filter(l => {
    const matchesSearch = (l.companyName || '').toLowerCase().includes(search.toLowerCase()) || 
                         (l.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
                         (l.email || '').toLowerCase().includes(search.toLowerCase());
    const matchesStage = stageFilter === 'All' || stageFilter === 'All Stages' || l.stage === stageFilter;
    const matchesInterest = interestFilter === 'All' || interestFilter === 'All Interests' || l.serviceInterest === interestFilter;
    
    let matchesFollowUp = true;
    if (followUpFilter === 'Overdue') {
      matchesFollowUp = getFollowUpStatus(l.followUpDate) === 'Overdue';
    } else if (followUpFilter === 'Due Today') {
      matchesFollowUp = getFollowUpStatus(l.followUpDate) === 'Due Today';
    } else if (followUpFilter === 'No Contact') {
      const lastContact = l.lastContactDate || l.createdAt;
      matchesFollowUp = lastContact < (Date.now() - (7 * 24 * 60 * 60 * 1000));
    }

    return matchesSearch && matchesStage && matchesInterest && matchesFollowUp;
  });

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'New': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'Contacted': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Qualified': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'Offer Sent': return 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20';
      case 'Won': return 'text-emerald-400 bg-emerald-400/20 border-emerald-400/30';
      case 'Lost': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-20 sm:pb-12">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 sm:gap-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[9px] sm:text-[10px] font-black uppercase tracking-widest mb-4">
             <AlertCircle size={10} />
             {leads.length} Active Intelligence Objects
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight italic">Revenue Pipeline</h1>
          <p className="text-slate-400 font-medium max-w-xl text-sm sm:text-base">Orchestrate your opportunities through the RDS conversion engine.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
           <div className="bg-slate-900 border border-white/5 p-1 rounded-xl flex gap-1 self-start sm:self-auto">
              <button onClick={() => setViewMode('table')} className={cn("p-2 rounded-lg transition-all", viewMode === 'table' ? "bg-white/10 text-white shadow-xl" : "text-slate-500 hover:text-slate-300")}><TableIcon size={18} /></button>
              <button onClick={() => setViewMode('grid')} className={cn("p-2 rounded-lg transition-all", viewMode === 'grid' ? "bg-white/10 text-white shadow-xl" : "text-slate-500 hover:text-slate-300")}><LayoutGrid size={18} /></button>
           </div>
           <button 
            onClick={() => setIsAddModalOpen(true)}
            className="w-full sm:w-auto px-6 py-3 rounded-xl accent-gradient text-white font-black flex items-center justify-center gap-2 shadow-[0_10px_40px_rgba(var(--accent-rgb),0.3)] hover:scale-105 active:scale-95 transition-all text-[10px] sm:text-xs uppercase tracking-widest"
          >
            <Plus className="w-5 h-4 sm:h-5" />
            Ingest Lead
          </button>
        </div>
      </div>

      {/* Quick Status Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
         {[
           { id: 'All', label: 'Total Volume', count: leads.length, icon: Users, color: 'text-slate-400' },
           { id: 'Overdue', label: 'Action Required', count: leads.filter(l => getFollowUpStatus(l.followUpDate) === 'Overdue').length, icon: AlertCircle, color: 'text-rose-500' },
           { id: 'Due Today', label: 'Due Today', count: leads.filter(l => getFollowUpStatus(l.followUpDate) === 'Due Today').length, icon: Clock, color: 'text-amber-500' },
           { id: 'No Contact', label: 'Idle Prospects', count: leads.filter(l => (l.lastContactDate || l.createdAt) < (Date.now() - (7 * 24 * 60 * 60 * 1000))).length, icon: Eye, color: 'text-slate-500' },
         ].map(item => (
           <button 
            key={item.id}
            onClick={() => setFollowUpFilter(item.id as any)}
            className={cn(
               "p-3.5 sm:p-4 rounded-2xl glass-card flex flex-col gap-1 text-left transition-all group",
               followUpFilter === item.id ? "bg-accent/10 border-accent/20 ring-1 ring-accent/20 shadow-lg shadow-accent/5" : "hover:bg-white/5"
            )}
           >
              <div className="flex justify-between items-center mb-1">
                 <item.icon size={14} className={cn("shrink-0", item.color)} />
                 <span className={cn("text-[11px] sm:text-xs font-black", followUpFilter === item.id ? "text-accent" : "text-slate-500")}>{item.count}</span>
              </div>
              <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-300 transition-colors truncate">{item.label}</p>
           </button>
         ))}
      </div>

      {/* Control Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5 group-focus-within:text-accent transition-colors" />
          <input 
            type="text" 
            placeholder="Search leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/50 border border-white/5 rounded-2xl pl-12 pr-4 py-4 text-slate-200 focus:outline-none focus:border-accent transition-all backdrop-blur-sm shadow-inner text-sm sm:text-base"
          />
        </div>
        <div className="lg:col-span-3">
           <div className="relative">
              <select 
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 text-slate-300 focus:outline-none focus:border-accent font-black text-[10px] uppercase tracking-widest appearance-none cursor-pointer"
              >
                <option>All Stages</option>
                <option>New</option>
                <option>Contacted</option>
                <option>Qualified</option>
                <option>Offer Sent</option>
                <option>Won</option>
                <option>Lost</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none w-4 h-4" />
           </div>
        </div>
        <div className="lg:col-span-3">
           <div className="relative">
              <select 
                value={interestFilter}
                onChange={(e) => setInterestFilter(e.target.value)}
                className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 text-slate-300 focus:outline-none focus:border-accent font-black text-[10px] uppercase tracking-widest appearance-none cursor-pointer"
              >
                <option value="All">All Interests</option>
                <option>Starter</option>
                <option>Growth</option>
                <option>Authority</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none w-4 h-4" />
           </div>
        </div>
      </div>

      {/* Bulk Actions Menu */}
      <AnimatePresence>
         {selectedIds.length > 0 && (
           <motion.div 
             initial={{ opacity: 0, y: -20 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: -20 }}
             className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 p-4 rounded-2xl bg-accent text-white shadow-2xl shadow-accent/20"
           >
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest sm:pl-2">
                 {selectedIds.length} Object(s) Selected
              </span>
              <div className="hidden sm:block h-6 w-px bg-white/20" />
              <div className="flex flex-wrap items-center justify-center gap-2">
                 <button className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all text-[9px] sm:text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    <Edit2 size={12} />
                    <span className="hidden sm:inline">Bulk Stage Update</span>
                    <span className="sm:hidden">Update Stages</span>
                 </button>
                 <button 
                  onClick={handleBulkDelete}
                  className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 hover:text-white transition-all text-[9px] sm:text-[10px] font-black uppercase tracking-widest flex items-center gap-2"
                 >
                    <Trash2 size={12} />
                    Deprovision
                 </button>
                 <button 
                  onClick={() => setSelectedIds([])}
                  className="px-4 py-2 rounded-xl text-white/60 hover:text-white text-[9px] sm:text-[10px] font-black uppercase tracking-widest"
                 >
                    Cancel
                 </button>
              </div>
           </motion.div>
         )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="glass-card overflow-hidden">
        {viewMode === 'table' ? (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left min-w-[1000px]">
              <thead>
                <tr className="bg-white/[0.02] text-slate-500 text-[9px] uppercase tracking-[0.2em] font-black border-b border-white/5">
                  <th className="px-8 py-6 w-10">
                     <button onClick={toggleSelectAll} className={cn("w-4 h-4 rounded border flex items-center justify-center transition-all", selectedIds.length === filteredLeads.length ? "bg-accent border-accent text-white" : "border-slate-800")}>
                        {selectedIds.length === filteredLeads.length && <CheckCircle2 size={10} />}
                     </button>
                  </th>
                  <th className="px-8 py-6">Intelligence Profile</th>
                  <th className="px-8 py-6">Protocol Status</th>
                  <th className="px-8 py-6">Acquisition</th>
                  <th className="px-8 py-6">Pipeline Station</th>
                  <th className="px-8 py-6 text-center">Interest</th>
                  <th className="px-8 py-6 text-center">Value Est.</th>
                  <th className="px-8 py-6">Sync Date</th>
                  <th className="px-8 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr><td colSpan={7} className="px-8 py-32 text-center text-slate-600 font-black animate-pulse">
                     <div className="flex flex-col items-center gap-4">
                        <Loader2 className="animate-spin text-accent" size={32} />
                        <span className="text-sm italic">Hydrating Pipeline Matrix...</span>
                     </div>
                  </td></tr>
                ) : filteredLeads.length === 0 ? (
                  <tr><td colSpan={7} className="px-8 py-32 text-center">
                     <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-3xl bg-slate-800 flex items-center justify-center text-slate-600 mb-2">
                           <Search size={32} />
                        </div>
                        <p className="text-slate-500 font-black text-sm uppercase tracking-widest italic">No Data Sequences Matched</p>
                     </div>
                  </td></tr>
                ) : filteredLeads.map((lead) => (
                  <tr 
                    key={lead.id} 
                    onClick={() => openLeadDetails(lead)}
                    className={cn(
                      "hover:bg-white/[0.02] transition-colors group cursor-pointer border-l-2",
                      selectedIds.includes(lead.id) ? "bg-accent/[0.03] border-accent" : "border-transparent"
                    )}
                  >
                    <td className="px-8 py-6" onClick={(e) => toggleSelect(e, lead.id)}>
                       <div className={cn("w-4 h-4 rounded border flex items-center justify-center transition-all", selectedIds.includes(lead.id) ? "bg-accent border-accent text-white" : "border-slate-800")}>
                        {selectedIds.includes(lead.id) && <CheckCircle2 size={10} />}
                       </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-500 font-black text-xs group-hover:bg-accent group-hover:text-white transition-all shadow-xl shadow-black/40">
                            {lead.companyName.charAt(0)}
                         </div>
                         <div>
                            <p className="font-black text-white text-sm tracking-tight mb-0.5">{lead.companyName}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase flex items-center gap-2">
                              {lead.fullName} 
                              <span className="w-4 h-[1px] bg-slate-800" />
                              <span className="text-[9px] text-slate-600 font-mono">{lead.email}</span>
                            </p>
                         </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex flex-col gap-1">
                          {(() => {
                             const status = getFollowUpStatus(lead.followUpDate);
                             const color = status === 'Overdue' ? 'text-rose-500 bg-rose-500/10 border-rose-500/20' : 
                                          status === 'Due Today' ? 'text-amber-500 bg-amber-500/10 border-amber-500/20' :
                                          'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
                             return (
                                <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border w-fit shadow-sm", color)}>
                                   {status}
                                </span>
                             );
                          })()}
                          <span className="text-[10px] text-slate-500 font-medium">
                             {lead.lastContactDate ? `Last: ${new Date(lead.lastContactDate).toLocaleDateString()}` : 'No Contact Yet'}
                          </span>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-black text-white uppercase tracking-widest">
                             {lead.marketing?.utm_source || lead.leadSource || 'Organic'}
                          </span>
                          <span className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">
                             {lead.marketing?.utm_medium ? `${lead.marketing.utm_medium} • ${lead.marketing.utm_campaign || 'N/A'}` : 'Website Ingest'}
                          </span>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <span className={cn(
                         "text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border shadow-sm inline-block",
                         getStageColor(lead.stage)
                       )}>
                         {lead.stage}
                       </span>
                    </td>
                    <td className="px-8 py-6 text-center">
                       <span className="text-[10px] text-slate-400 font-black bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg uppercase tracking-widest">{lead.serviceInterest}</span>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <div className="flex flex-col items-center">
                        <span className="text-sm font-black text-white">$ {lead.serviceInterest?.includes('Growth') ? '4,500' : '2,500'}</span>
                        <span className="text-[8px] font-black text-emerald-500 uppercase tracking-tighter">Projected LTV</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-[10px] text-slate-500 font-mono uppercase tracking-tighter">{formatDate(lead.createdAt)}</td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all scale-95 group-hover:scale-100">
                         <button className="p-2.5 bg-white/5 rounded-xl text-slate-500 hover:text-white hover:bg-white/10" title="Quick View"><Eye className="w-4 h-4" /></button>
                         <button onClick={(e) => handleDeleteLead(e, lead.id)} className="p-2.5 bg-white/5 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-rose-500/10" title="Deprovision Lead Account"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-4 sm:p-8">
             {filteredLeads.map(lead => (
                <div 
                  key={lead.id}
                  onClick={() => openLeadDetails(lead)}
                  className={cn(
                    "glass-card p-5 sm:p-6 pb-4 sm:pb-4 cursor-pointer group hover:bg-slate-900/40 transition-all flex flex-col gap-5 sm:gap-6 relative border-l-4",
                    selectedIds.includes(lead.id) ? "border-accent bg-accent/5" : "border-white/5"
                  )}
                >
                   <button 
                    onClick={(e) => toggleSelect(e, lead.id)}
                    className={cn(
                      "absolute top-4 right-4 w-5 h-5 rounded border flex items-center justify-center transition-all",
                      selectedIds.includes(lead.id) ? "bg-accent border-accent text-white opacity-100" : "border-slate-800 opacity-0 group-hover:opacity-100"
                    )}
                   >
                     {selectedIds.includes(lead.id) && <CheckCircle2 size={12} />}
                   </button>

                   <div className="flex items-start justify-between">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 font-black group-hover:bg-accent group-hover:text-white transition-all shadow-xl group-hover:scale-110">
                        {lead.companyName.charAt(0)}
                      </div>
                      <div className={cn("px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border mr-8 sm:mr-8", getStageColor(lead.stage))}>
                         {lead.stage}
                      </div>
                   </div>
                   
                   <div className="min-w-0">
                      <h4 className="text-lg sm:text-xl font-black text-white tracking-tight mb-1 group-hover:text-accent transition-colors truncate">{lead.companyName}</h4>
                      <div className="flex items-center gap-2">
                         <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate max-w-[120px]">{lead.fullName}</p>
                         <span className="w-1 h-1 rounded-full bg-slate-800 shrink-0" />
                         <span className="text-[9px] sm:text-[10px] text-slate-700 font-black uppercase truncate">{lead.city || 'Remote'}</span>
                      </div>
                   </div>

                   <div className="flex flex-col gap-3 pt-4 border-t border-white/5">
                      <div className="flex items-center gap-3">
                         <Mail className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                         <span className="text-[10px] text-slate-400 truncate font-mono">{lead.email}</span>
                      </div>
                      <div className="flex items-center gap-3">
                         <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                         <span className="text-[10px] font-black text-white uppercase tracking-widest truncate">{lead.serviceInterest}</span>
                      </div>
                   </div>

                   <div className="pt-2 flex justify-between items-center text-[9px] font-black text-slate-600 uppercase tracking-widest">
                      <span>{formatDate(lead.createdAt)}</span>
                      <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                   </div>
                </div>
             ))}
          </div>
        )}
      </div>

      {/* Lead Detail Drawer */}
      <LeadDetailDrawer 
        lead={selectedLead} 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
      />

      {/* Add Lead Modal Overlay */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" 
            onClick={() => setIsAddModalOpen(false)} 
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="glass-card w-full max-w-lg relative z-10 p-6 sm:p-10 shadow-3xl border border-white/10 ring-1 ring-white/5 overflow-y-auto max-h-[90vh] custom-scrollbar"
          >
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <Plus size={120} className="text-accent" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight italic">Ingest Lead</h2>
            <p className="text-slate-500 text-xs sm:text-sm font-medium mb-8">Manually index a new entity into the RDS ecosystem.</p>
            
            <form onSubmit={handleAddLead} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                 <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-[0.2em] font-black text-slate-600">Company Identity</label>
                  <input 
                    required
                    value={newLead.companyName}
                    onChange={(e) => setNewLead({...newLead, companyName: e.target.value})}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 text-white focus:outline-none focus:border-accent shadow-inner text-sm font-medium transition-all"
                    placeholder="e.g. Acme Roofing"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-[0.2em] font-black text-slate-600">Primary Contact</label>
                  <input 
                    required
                    value={newLead.fullName}
                    onChange={(e) => setNewLead({...newLead, fullName: e.target.value})}
                    className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 text-white focus:outline-none focus:border-accent shadow-inner text-sm font-medium transition-all"
                    placeholder="Full Name"
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-[9px] uppercase tracking-[0.2em] font-black text-slate-600">System Email</label>
                <input 
                  type="email"
                  required
                  value={newLead.email}
                  onChange={(e) => setNewLead({...newLead, email: e.target.value})}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 text-white focus:outline-none focus:border-accent shadow-inner text-sm font-medium font-mono transition-all"
                  placeholder="contact@company.com"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-[0.2em] font-black text-slate-600">Protocol Tier</label>
                  <div className="relative">
                     <select 
                        value={newLead.serviceInterest}
                        onChange={(e) => setNewLead({...newLead, serviceInterest: e.target.value})}
                        className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 text-white focus:outline-none focus:border-accent text-[10px] sm:text-sm font-black uppercase tracking-widest appearance-none cursor-pointer"
                     >
                        <option>Growth Protocol</option>
                        <option>Authority Branding</option>
                        <option>Omnichannel Distribution</option>
                        <option>Custom Infrastructure</option>
                     </select>
                     <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" size={16} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase tracking-[0.2em] font-black text-slate-600">Data Source</label>
                  <div className="relative">
                    <select 
                      value={newLead.leadSource}
                      onChange={(e) => setNewLead({...newLead, leadSource: e.target.value})}
                      className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 text-white focus:outline-none focus:border-accent shadow-inner text-[10px] sm:text-sm font-black uppercase tracking-widest transition-all appearance-none cursor-pointer"
                    >
                      <option value="manual">Manual Entry</option>
                      <option value="facebook">Facebook</option>
                      <option value="linkedin">LinkedIn</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" size={16} />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 mt-8 sm:mt-12">
                 <button 
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="w-full sm:flex-1 px-8 py-4 rounded-xl border border-white/10 text-slate-400 font-black uppercase tracking-widest text-[10px] hover:bg-white/5 transition-all"
                 >
                    Abort
                 </button>
                 <button 
                  type="submit"
                  className="w-full sm:flex-1 px-8 py-4 rounded-xl accent-gradient text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all"
                 >
                    Ingest Now
                 </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
