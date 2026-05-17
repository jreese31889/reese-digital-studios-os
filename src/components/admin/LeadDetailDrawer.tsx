import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Clock, 
  User, 
  Building2, 
  FileText, 
  History,
  Send,
  Plus,
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  Globe,
  Sparkles,
  Loader2,
  Bot,
  ExternalLink,
  Target,
  Rocket
} from 'lucide-react';
import { Lead, Activity } from '../../types';
import { cn, formatDate } from '../../lib/utils';
import { useState, useEffect } from 'react';
import { doc, updateDoc, collection, query, where, orderBy, onSnapshot, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { markLeadAsContacted, rescheduleFollowUp } from '../../lib/leadService';
import { getFollowUpStatus } from '../../lib/followUpUtils';
import { logActivity, ActivityType } from '../../lib/activityUtils';

import { useNavigate } from 'react-router-dom';

interface LeadDetailDrawerProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function LeadDetailDrawer({ lead, isOpen, onClose }: LeadDetailDrawerProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'notes'>('details');
  const [noteText, setNoteText] = useState('');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (lead?.id && isOpen) {
      const q = query(
        collection(db, 'activities'), 
        where('relatedId', '==', lead.id),
        orderBy('timestamp', 'desc')
      );
      
      const unsubscribe = onSnapshot(q, (snap) => {
        setActivities(snap.docs.map(d => ({ id: d.id, ...d.data() } as Activity)));
      }, (err) => {
        console.error("Error fetching lead activities:", err);
      });
      
      return unsubscribe;
    }
  }, [lead?.id, isOpen]);

  if (!lead) return null;

  const handleUpdateStatus = async (status: Lead['stage']) => {
    if (status === lead.stage) return;
    try {
      await updateDoc(doc(db, 'leads', lead.id), { 
        stage: status,
        updatedAt: Date.now() 
      });
      await logActivity(
        ActivityType.STAGE_CHANGED,
        'Stage Updated',
        `Lead moved from ${lead.stage} to ${status}`,
        lead.id
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    setLoading(true);
    try {
      await logActivity(
        ActivityType.NOTE_ADDED,
        'Note Added',
        noteText,
        lead.id
      );
      setNoteText('');
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleMarkContacted = async () => {
    setLoading(true);
    try {
      await markLeadAsContacted(lead.id, lead.followUpCount || 0);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleConvertToClient = async () => {
    setLoading(true);
    try {
      const now = Date.now();
      // 1. Create client
      await addDoc(collection(db, 'clients'), {
        companyName: lead.companyName,
        contactName: lead.fullName,
        email: lead.email,
        phone: lead.phone || '',
        plan: lead.serviceInterest || 'Growth Protocol',
        status: 'Active',
        onboardingStatus: 'Pending',
        onboardingProgress: {
          branding: false,
          services: false,
          data: false,
          kickoff: false
        },
        createdAt: now,
        updatedAt: now
      });

      // 2. Update lead status/notes
      await updateDoc(doc(db, 'leads', lead.id), {
        status: 'archived',
        stage: 'Won',
        updatedAt: now
      });

      // 3. Log activity
      await logActivity(
        ActivityType.WON,
        'Converted to Client',
        `${lead.companyName} has graduated to client status. Fulfillment sequence initialized.`,
        lead.id
      );

      navigate('/admin/onboarding');
      onClose();
    } catch (err) {
      console.error("Error converting lead to client:", err);
    }
    setLoading(false);
  };

  const handleReschedule = async (dateStr: string) => {
    const newDate = new Date(dateStr).getTime();
    if (isNaN(newDate)) return;
    setLoading(true);
    try {
      await rescheduleFollowUp(lead.id, newDate);
      setShowDatePicker(false);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'New': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'Contacted': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Qualified': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'Offer Sent': return 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20';
      case 'Won': return 'text-emerald-400 bg-emerald-400/20 border-emerald-400/30';
      case 'Lost': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
    }
  };

  const activityIcons: any = {
    [ActivityType.LEAD_CREATED]: User,
    [ActivityType.STAGE_CHANGED]: History,
    [ActivityType.NOTE_ADDED]: FileText,
    [ActivityType.OUTREACH]: Send,
    [ActivityType.BOOKING]: Calendar,
    [ActivityType.WON]: Sparkles,
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[110]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full sm:max-w-xl bg-slate-900 border-l border-white/5 shadow-2xl z-[120] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 sm:p-8 border-b border-white/5 bg-slate-900/50 backdrop-blur-xl flex items-center justify-between relative z-10 shrink-0">
               <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shadow-xl shrink-0">
                     <Building2 size={24} className="sm:size-[28px]" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xl sm:text-2xl font-black text-white leading-tight italic tracking-tight truncate">{lead.fullName || lead.companyName}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border", getStatusColor(lead.stage))}>
                        {lead.stage}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap">ID: {lead.id.substring(0, 8)}</span>
                    </div>
                  </div>
               </div>
               <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all">
                  <X size={24} />
               </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar space-y-8 sm:space-y-10 bg-slate-900/30">
               
               {/* Quick Actions Bar */}
               <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={handleMarkContacted}
                    disabled={loading}
                    className="flex-1 h-12 bg-accent text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-accent/20 disabled:opacity-50"
                  >
                     {loading ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                     <span className="text-[10px] sm:text-xs uppercase tracking-widest font-black">Mark Contacted</span>
                  </button>
                  {lead.stage === 'Won' && (
                    <button 
                      onClick={handleConvertToClient}
                      disabled={loading}
                      className="flex-1 h-12 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                    >
                       <Rocket size={18} />
                       <span className="text-[10px] sm:text-xs uppercase tracking-widest font-black">Initiate Onboarding</span>
                    </button>
                  )}
                  <div className="flex flex-1 gap-3">
                    <button 
                      onClick={() => setShowDatePicker(!showDatePicker)}
                      className="flex-1 h-12 bg-white/5 border border-white/10 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all relative"
                    >
                       <Calendar size={18} />
                       <span className="text-[10px] sm:text-xs uppercase tracking-widest font-black">Reschedule</span>
                       
                       {showDatePicker && (
                         <div className="absolute top-full left-0 right-0 mt-2 p-4 bg-slate-950 border border-white/10 rounded-2xl z-[200] shadow-2xl" onClick={e => e.stopPropagation()}>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Protocol Recalibration</p>
                            <input 
                              type="date" 
                              className="w-full bg-slate-900 border border-white/5 p-3 rounded-xl text-white text-sm mb-3 focus:outline-none focus:border-accent"
                              onChange={(e) => handleReschedule(e.target.value)}
                            />
                            <button onClick={() => setShowDatePicker(false)} className="w-full py-2 text-[9px] font-black uppercase text-slate-500 hover:text-white">Cancel</button>
                         </div>
                       )}
                    </button>
                    <button className="w-12 h-12 bg-white/5 border border-white/10 text-white rounded-xl flex items-center justify-center hover:bg-white/10 transition-all shrink-0">
                       <Plus size={20} />
                    </button>
                  </div>
               </div>

               {/* Follow-up Indicator */}
               <div className={cn(
                 "p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0",
                 getFollowUpStatus(lead.followUpDate) === 'Overdue' ? "bg-rose-500/5 border-rose-500/20" : "bg-slate-950 border-white/5"
               )}>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                     <Clock className={cn("w-4 h-4 shrink-0", getFollowUpStatus(lead.followUpDate) === 'Overdue' ? "text-rose-500" : "text-slate-500")} />
                     <div className="min-w-0">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Protocol Window</p>
                        <p className={cn("text-xs font-bold truncate", getFollowUpStatus(lead.followUpDate) === 'Overdue' ? "text-rose-500" : "text-white")}>
                           {getFollowUpStatus(lead.followUpDate)} • {new Date(lead.followUpDate).toLocaleDateString()}
                        </p>
                     </div>
                  </div>
                  <div className="text-left sm:text-right w-full sm:w-auto pl-7 sm:pl-0">
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Contact Count</p>
                     <p className="text-xs font-bold text-white">{lead.followUpCount || 0} Attempts</p>
                  </div>
               </div>

               {/* Tabs */}
               <div className="flex border-b border-white/5 overflow-x-auto no-scrollbar shrink-0">
                  {[
                    { id: 'details', label: 'Overview', icon: User },
                    { id: 'timeline', label: 'Activity', icon: History },
                    { id: 'notes', label: 'Notes', icon: FileText }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={cn(
                        "flex items-center gap-2 px-4 sm:px-6 py-4 border-b-2 transition-all relative whitespace-nowrap",
                        activeTab === tab.id 
                          ? "border-accent text-white font-black" 
                          : "border-transparent text-slate-500 hover:text-slate-300"
                      )}
                    >
                      <tab.icon size={14} className={cn(activeTab === tab.id ? "text-accent" : "text-slate-600")} />
                      <span className="text-[10px] uppercase tracking-widest">{tab.label}</span>
                      {activeTab === tab.id && (
                        <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
                      )}
                    </button>
                  ))}
               </div>

               <AnimatePresence mode="wait">
                  {activeTab === 'details' && (
                    <motion.div 
                      key="details"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6 sm:space-y-8"
                    >
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
                          <div className="space-y-1.5">
                             <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Identity</label>
                             <div className="flex items-center gap-3 p-4 bg-slate-950 border border-white/5 rounded-2xl">
                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500">
                                   <User size={16} />
                                </div>
                                <span className="text-white font-bold text-sm tracking-tight truncate">{lead.fullName}</span>
                             </div>
                          </div>
                          <div className="space-y-1.5">
                             <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Data Source</label>
                             <div className="flex items-center gap-3 p-4 bg-slate-950 border border-white/5 rounded-2xl">
                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500">
                                   <Globe size={16} />
                                </div>
                                <span className="text-white font-bold text-[10px] uppercase tracking-widest truncate">{lead.leadSource}</span>
                             </div>
                          </div>
                       </div>

                       <div className="space-y-4 sm:space-y-6">
                           <div className="flex items-center gap-4 sm:gap-5 p-3 sm:p-4 rounded-2xl hover:bg-white/[0.02] transition-colors group">
                              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent shrink-0">
                                <Mail size={18} />
                              </div>
                              <div className="flex-1 min-w-0">
                                 <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Email System</p>
                                 <p className="text-white font-bold tracking-tight truncate text-sm sm:text-base">{lead.email}</p>
                              </div>
                              <ExternalLink size={14} className="text-slate-700 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer shrink-0" />
                           </div>
                           <div className="flex items-center gap-4 sm:gap-5 p-3 sm:p-4 rounded-2xl hover:bg-white/[0.02] transition-colors group">
                              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                                <Phone size={18} />
                              </div>
                              <div className="flex-1 min-w-0">
                                 <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Voice Protocol</p>
                                 <p className="text-white font-bold tracking-tight truncate text-sm sm:text-base">{lead.phone || 'UNREGISTERED'}</p>
                              </div>
                           </div>
                           <div className="flex items-center gap-4 sm:gap-5 p-3 sm:p-4 rounded-2xl hover:bg-white/[0.02] transition-colors group">
                              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 shrink-0">
                                <MapPin size={18} />
                              </div>
                              <div className="flex-1 min-w-0">
                                 <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Operational Area</p>
                                 <p className="text-white font-bold tracking-tight truncate text-sm sm:text-base">{lead.city || 'DISTRIBUTED'}</p>
                              </div>
                           </div>
                       </div>

                       <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/60 border border-white/5 space-y-4 relative overflow-hidden">
                          <Bot className="absolute -right-4 -bottom-4 w-24 h-24 text-white/[0.02] -rotate-12" />
                          <h4 className="text-[10px] font-black text-accent uppercase tracking-widest flex items-center gap-2 italic">
                             <Sparkles className="w-3 h-3" />
                             Context Analysis
                          </h4>
                          <p className="text-sm text-slate-400 leading-relaxed font-medium relative z-10">
                             Opportunity ingested from {lead.leadSource}. Protocol tier mapped to <span className="text-white font-black">{lead.serviceInterest}</span>.
                             Status remains <span className="text-white font-black">{lead.stage}</span> pending further outreach.
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-white/5 relative z-10">
                            <button 
                              onClick={() => navigate(`/admin/ai-team?trigger=true&agentId=OUTREACH&leadId=${lead.id}`)}
                              className="px-4 py-3 rounded-xl bg-accent text-white text-[9px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-accent/20"
                            >
                               Draft Outreach
                            </button>
                            <button 
                              onClick={() => navigate(`/admin/ai-team?trigger=true&agentId=FOLLOW_UP&leadId=${lead.id}`)}
                              className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-[9px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                            >
                               Plan Follow-Up
                            </button>
                          </div>
                       </div>
                    </motion.div>
                  )}

                  {activeTab === 'timeline' && (
                    <motion.div 
                      key="timeline"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-6 sm:space-y-8"
                    >
                       {activities.map((item, idx) => {
                         const Icon = activityIcons[item.type as keyof typeof activityIcons] || History;
                         return (
                          <div key={item.id} className="flex gap-4 sm:gap-6 relative">
                             {idx < activities.length - 1 && <div className="absolute left-[19px] top-10 bottom-[-32px] w-px bg-white/5" />}
                             <div className={cn(
                               "w-10 h-10 rounded-xl border border-white/5 flex items-center justify-center shrink-0 relative z-10 shadow-xl",
                               idx === 0 ? "bg-accent border-accent/20 text-white" : "bg-slate-950 text-slate-500"
                             )}>
                                <Icon size={16} />
                             </div>
                             <div className="flex-1 pt-1 min-w-0">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                                   <h4 className="text-xs font-black text-white italic tracking-tight">{item.title}</h4>
                                   <span className="text-[9px] font-mono text-slate-600 uppercase tracking-tighter">
                                     {new Date(item.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}
                                   </span>
                                </div>
                                <p className="text-xs text-slate-500 leading-relaxed font-medium">{item.description}</p>
                             </div>
                          </div>
                         );
                       })}

                       {activities.length === 0 && (
                          <div className="text-center py-20 px-4">
                             <History className="mx-auto text-slate-800 mb-4" size={48} />
                             <p className="text-slate-600 italic text-sm">No activity records found.</p>
                          </div>
                       )}
                    </motion.div>
                  )}

                  {activeTab === 'notes' && (
                    <motion.div 
                      key="notes"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-6"
                    >
                       <div className="space-y-4">
                          <textarea 
                             value={noteText}
                             onChange={(e) => setNoteText(e.target.value)}
                             placeholder="Capture internal intelligence..."
                             className="w-full bg-slate-950 border border-white/5 rounded-2xl p-4 sm:p-6 text-sm text-slate-200 focus:outline-none focus:border-accent min-h-[140px] sm:min-h-[160px] transition-all shadow-inner placeholder:text-slate-700"
                          />
                          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                             <p className="text-[10px] text-slate-600 font-bold italic order-2 sm:order-1">Internal RDS Use Only</p>
                             <button 
                               onClick={handleAddNote}
                               disabled={loading || !noteText.trim()}
                               className={cn(
                                 "w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all order-1 sm:order-2",
                                 loading && "opacity-50 cursor-not-allowed"
                               )}
                             >
                                {loading ? <Loader2 className="animate-spin" size={14} /> : <Plus size={14} />}
                                Save Note
                             </button>
                          </div>
                       </div>

                       <div className="space-y-4 pt-6 border-t border-white/5">
                          {activities.filter(a => a.type === ActivityType.NOTE_ADDED).map(note => (
                            <div key={note.id} className="p-5 sm:p-6 rounded-2xl bg-white/[0.02] border border-white/5 relative group hover:bg-white/[0.04] transition-all">
                               <p className="text-sm text-slate-300 mb-4 leading-relaxed font-medium">{note.description}</p>
                               <div className="flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-2 min-w-0">
                                     <div className="w-6 h-6 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500 text-[8px] font-black shrink-0">RDS</div>
                                     <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest truncate">Administrative Agent</span>
                                  </div>
                                  <span className="text-[9px] font-mono text-slate-600 uppercase whitespace-nowrap">
                                    {new Date(note.timestamp).toLocaleDateString()}
                                  </span>
                                </div>
                            </div>
                          ))}
                       </div>
                    </motion.div>
                  )}
               </AnimatePresence>
            </div>

            {/* Sticky Progression Controller */}
            <div className="p-6 sm:p-8 border-t border-white/5 bg-slate-900/80 backdrop-blur-md shrink-0">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] italic">Pipeline Progression</span>
                  <span className="text-[10px] font-black text-accent bg-accent/10 px-2 py-0.5 rounded-lg border border-accent/20 uppercase tracking-widest w-fit">
                    CURRENT: {lead.stage}
                  </span>
               </div>
               <div className="flex gap-1.5 p-1.5 bg-slate-950 rounded-2xl border border-white/5 overflow-x-auto no-scrollbar">
                  {['New', 'Qualified', 'Offer Sent', 'Won', 'Lost'].map(stage => (
                    <button 
                       key={stage}
                       onClick={() => handleUpdateStatus(stage as any)}
                       className={cn(
                          "px-3 sm:px-4 py-3 text-[9px] font-black uppercase tracking-tight rounded-xl transition-all whitespace-nowrap",
                          lead.stage === stage 
                            ? "bg-accent text-white shadow-lg shadow-accent/20 scale-105" 
                            : "text-slate-600 hover:text-slate-300 hover:bg-white/5"
                       )}
                    >
                       {stage}
                    </button>
                  ))}
               </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
