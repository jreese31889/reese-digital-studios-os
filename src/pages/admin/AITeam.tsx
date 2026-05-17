import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSearchParams } from 'react-router-dom';
import { 
  Bot, 
  Send, 
  Sparkles, 
  ShieldCheck, 
  Code2, 
  Megaphone, 
  ChevronRight,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Layout,
  Loader2,
  Pin,
  History,
  Activity,
  Terminal,
  Zap,
  MoreVertical,
  Maximize2,
  Target,
  ArrowRight,
  TrendingUp,
  Briefcase
} from 'lucide-react';
import { cn } from '../../lib/utils';
import ReactMarkdown from 'react-markdown';
import { collection, addDoc, query, where, onSnapshot, orderBy, limit, updateDoc, doc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db, auth as firebaseAuth } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';
import { Lead } from '../../types';
import { getLeadFollowUpStats } from '../../lib/followUpUtils';

type Agent = {
  id: 'CEO' | 'LEAD_FINDER' | 'OUTREACH' | 'FOLLOW_UP';
  name: string;
  role: string;
  icon: any;
  color: string;
  desc: string;
  status: 'Idle' | 'Thinking' | 'Executing';
}

const agents: Agent[] = [
  { 
    id: 'CEO', 
    name: 'CEO Agent', 
    role: 'Strategic Control', 
    icon: Sparkles, 
    color: 'text-amber-500', 
    desc: 'Strategic operator. Prioritizes leads, determines next actions, and orchestrates the team.',
    status: 'Idle'
  },
  { 
    id: 'LEAD_FINDER', 
    name: 'Lead Finder', 
    role: 'Prospecting', 
    icon: Target, 
    color: 'text-accent', 
    desc: 'Builds structured pipelines. Finds roofing companies and local service businesses.',
    status: 'Idle'
  },
  { 
    id: 'OUTREACH', 
    name: 'Outreach Agent', 
    role: 'Messaging', 
    icon: Megaphone, 
    color: 'text-emerald-500', 
    desc: 'Writes high-converting cold emails, DMs and follow-ups. Focuses on missed lead recovery.',
    status: 'Idle'
  },
  { 
    id: 'FOLLOW_UP', 
    name: 'Follow-Up Agent', 
    role: 'Consistency', 
    icon: Clock, 
    color: 'text-blue-500', 
    desc: 'Ensures no lead is lost. Generates persistence sequences and suggests timing.',
    status: 'Idle'
  },
];

const AgentResponseDisplay = ({ agentId, data, onAction }: { agentId: string, data: any, onAction?: (type: string, payload: any) => void }) => {
   if (!data) return null;

   const renderStructuredContent = () => {
      const output = data.structuredOutput;
      if (!output) return null;

      switch (agentId) {
         case 'CEO':
            return (
               <div className="space-y-8">
                  <div className="p-4 rounded-2xl bg-accent/5 border border-accent/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                     <div>
                        <h5 className="text-[10px] font-black text-accent uppercase tracking-widest mb-1">Situation Summary</h5>
                        <p className="text-xs text-white font-medium">{output.situationSummary}</p>
                     </div>
                     <div className="sm:text-right">
                        <h5 className="text-[10px] font-black text-accent uppercase tracking-widest mb-1">Pipeline Opp.</h5>
                        <p className="text-xl font-black text-white">{output.revenueOpportunity}</p>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                     <div>
                        <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Top Execution Priorities</h5>
                        <div className="grid gap-3">
                           {output.topPriorities?.map((l: any, i: number) => (
                              <div key={i} className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between group/lead hover:border-accent/30 transition-all cursor-pointer">
                                 <div className="min-w-0 pr-4">
                                    <div className="flex items-center gap-2 mb-1">
                                       <span className="text-xs font-bold text-white block truncate">{l.name}</span>
                                       <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 uppercase shrink-0">{l.score}</span>
                                    </div>
                                    <span className="text-[9px] text-slate-500 font-medium truncate block">{l.action}</span>
                                 </div>
                                 <div className="text-right shrink-0">
                                    <span className="text-[10px] font-bold text-emerald-500 block">${(l.value/1000).toFixed(1)}k</span>
                                    <ArrowRight size={12} className="text-slate-700 group-hover/lead:text-accent ml-auto mt-1 transition-colors" />
                                 </div>
                              </div>
                           ))}
                        </div>
                     </div>
                     <div>
                        <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Tactical Deployments</h5>
                        <div className="space-y-4">
                           {Object.entries(output.assignments || {}).map(([key, val]: [string, any]) => (
                              <div key={key} className="p-4 rounded-xl bg-white/5 border border-white/5">
                                 <h6 className="text-[9px] font-black uppercase text-accent mb-2.5 tracking-widest">{key.replace(/([A-Z])/g, ' $1')}</h6>
                                 <div className="space-y-2.5">
                                    {(Array.isArray(val) ? val : [val]).map((v: string, idx: number) => (
                                       <div key={idx} className="flex items-start gap-2.5">
                                          <div className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                                          <span className="text-[10px] text-slate-300 font-medium leading-relaxed">{v}</span>
                                       </div>
                                    ))}
                                 </div>
                              </div>
                           ))}
                        </div>
                     </div>
                  </div>

                  <div>
                     <h5 className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-4">Risk & Bottleneck Assessment</h5>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {output.risks?.map((r: string, i: number) => (
                           <div key={i} className="flex items-start gap-3.5 p-4 rounded-xl bg-rose-500/5 border border-rose-500/10">
                              <AlertCircle size={14} className="text-rose-500 shrink-0 mt-0.5" />
                              <span className="text-[10px] text-slate-300 font-medium leading-relaxed">{r}</span>
                           </div>
                        ))}
                     </div>
                  </div>

                  <div className="bg-slate-950 border border-white/5 p-5 sm:p-8 rounded-2xl">
                     <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-5">Daily Strategic Protocol</h5>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                        {output.tacticalPlan?.map((step: string, i: number) => (
                           <div key={i} className="flex items-center gap-4 group">
                              <div className="w-6 h-6 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-[10px] font-black text-accent shrink-0">
                                 {i + 1}
                              </div>
                              <span className="text-[11px] text-slate-400 font-medium group-hover:text-white transition-colors leading-tight">{step}</span>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
            );
         case 'LEAD_FINDER':
            return (
               <div className="space-y-4">
                  <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Prospecting Targets</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {output.suggestedLeads?.map((l: any, i: number) => (
                        <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-accent/30 transition-all">
                           <div className="flex justify-between items-start mb-2">
                              <span className="text-xs font-black text-white">{l.companyName}</span>
                              <span className={cn(
                                 "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                                 l.reachoutPriority === 'High' ? "text-rose-500 bg-rose-500/10" : "text-slate-500 bg-slate-800"
                              )}>{l.reachoutPriority}</span>
                           </div>
                           <div className="space-y-1 mb-3">
                              <span className="text-[10px] text-slate-400 block">{l.city} • {l.industry}</span>
                              <span className="text-[9px] text-accent font-medium truncate block lowercase italic underline">{l.website}</span>
                           </div>
                           <p className="text-[10px] text-slate-500 leading-relaxed italic line-clamp-2">"{l.notes}"</p>
                           <button 
                             onClick={() => onAction?.('STAGE_LEAD', l)}
                             className="mt-4 w-full py-2 bg-accent text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all"
                           >
                             Stage for Outreach
                           </button>
                        </div>
                     ))}
                  </div>
               </div>
            );
         case 'OUTREACH':
            return (
               <div className="space-y-6">
                  <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                     {output.subjectLine && (
                        <div>
                           <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Subject Header</h5>
                           <p className="text-sm text-white font-bold">{output.subjectLine}</p>
                        </div>
                     )}
                     <div>
                        <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Communication Payload</h5>
                        <div className="text-xs text-slate-300 font-medium leading-relaxed whitespace-pre-wrap rounded-xl bg-slate-950 p-4 border border-white/5">
                           {output.mainMessage}
                        </div>
                     </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div>
                           <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Social Version</h5>
                           <p className="text-[10px] text-slate-400 italic line-clamp-2">"{output.shortVersion}"</p>
                        </div>
                        <div>
                           <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Protocol Strategy</h5>
                           <p className="text-[10px] text-accent font-black uppercase">{output.cta || 'Awaiting response'}</p>
                        </div>
                     </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-3">
                     <button className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">
                        Edit Message
                     </button>
                     <button 
                       onClick={() => onAction?.('SEND_OUTREACH', output)}
                       className="flex-1 sm:flex-none px-6 py-2 rounded-xl bg-accent text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-accent/20 hover:scale-105 transition-all flex items-center justify-center gap-2"
                     >
                        <Send size={14} />
                        Deploy Outreach
                     </button>
                  </div>
               </div>
            );
         case 'FOLLOW_UP':
            return (
               <div className="space-y-6">
                  <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/5 space-y-6">
                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                           <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Strategy Window</h5>
                           <div className="text-xs font-bold text-white">{output.timing}</div>
                        </div>
                        <div className={cn(
                           "w-full sm:w-auto px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest text-center",
                           output.riskLevel === 'Hot' ? "text-amber-500 bg-amber-500/10 border-amber-500/20" : 
                           "text-slate-500 bg-slate-800 border-white/5"
                        )}>{output.riskLevel} Persistence Active</div>
                     </div>
                     <div>
                        <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Persistence Script</h5>
                        <div className="p-4 bg-slate-950 border border-white/5 rounded-2xl text-xs font-medium text-slate-300 leading-relaxed whitespace-pre-wrap">{output.message}</div>
                     </div>
                  </div>
                  <div className="flex justify-end gap-3">
                     <button 
                       onClick={() => onAction?.('SEND_OUTREACH', { subjectLine: 'Following up', mainMessage: output.message })}
                       className="w-full sm:w-auto px-6 py-2 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-600/20 hover:scale-105 transition-all flex items-center justify-center gap-2"
                     >
                        <Clock size={14} />
                        Deploy Follow-Up
                     </button>
                  </div>
               </div>
            );
         default:
            return null;
      }
   };

   return (
      <div className="space-y-8 mt-6">
         <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed font-medium">
            <ReactMarkdown>{data.summary}</ReactMarkdown>
         </div>

         <div className="p-8 bg-slate-900/60 rounded-3xl border border-white/5 shadow-inner">
            {renderStructuredContent()}
         </div>

         <div className="grid md:grid-cols-2 gap-4 border-t border-white/5 pt-6">
            <div className="p-4 rounded-2xl bg-accent/5 border border-accent/20">
               <h6 className="text-[9px] font-black text-accent uppercase tracking-widest mb-1.5 flex items-center gap-2">
                  <ArrowRight size={10} /> CRM Intelligence Suggestion
               </h6>
               <p className="text-[10px] text-slate-300 font-medium leading-relaxed">{data.crmUpdateSuggestion}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
               <h6 className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                  <Clock size={10} /> Protocol Schedule
               </h6>
               <p className="text-[10px] text-slate-400 font-medium leading-relaxed">{data.followUpSuggestion}</p>
            </div>
         </div>
      </div>
   );
};

export default function AITeam() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [selectedAgent, setSelectedAgent] = useState<Agent>(agents[0]);
  const [activeTab, setActiveTab] = useState<'workspace' | 'pinned' | 'logs'>('workspace');
  const [requestType, setRequestType] = useState('Business Planning');
  const [priority, setPriority] = useState('medium');
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);
  const [pinnedRequests, setPinnedRequests] = useState<any[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'leads'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLeads(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Lead[]);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'ai_chats'),
      where('userId', '==', user.uid),
      orderBy('updatedAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as any[];
      setRequests(chatData);
      setPinnedRequests(chatData.filter(c => c.isPinned));
    }, (error) => {
      handleFirestoreError(firebaseAuth, error, OperationType.GET, 'ai_chats');
    });

    return () => unsubscribe();
  }, [user]);

  const executeAgent = async (agentId: Agent['id'], customPrompt: string) => {
    if (!user) return;
    
    setIsProcessing(true);
    try {
      // Auto-switch to the target agent UI
      const targetAgent = agents.find(a => a.id === agentId);
      if (targetAgent) setSelectedAgent(targetAgent);

      const stats = getLeadFollowUpStats(leads);
      const context = {
        stats,
        requestPrompt: customPrompt,
        recentLeads: leads.sort((a, b) => b.createdAt - a.createdAt).slice(0, 10),
        activeLeadsCount: leads.filter(l => l.status === 'active').length,
        systemContext: {
          agencyName: "Reese Digital Studios",
          founderName: "Juwan Reese",
          niche: "Roofing Companies & Local Service Businesses",
          timestamp: Date.now()
        }
      };

      const response = await fetch('/api/admin/agents/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: agentId,
          context
        })
      });

      if (!response.ok) throw new Error('Failed to execute agent protocol');
      const data = await response.json();

      await addDoc(collection(db, 'ai_chats'), {
        userId: user.uid,
        title: customPrompt.substring(0, 40),
        agent: agentId,
        requestType,
        priority,
        messages: [
          { role: 'user', content: customPrompt, timestamp: Date.now() }
        ],
        agentResponse: data,
        response: data.summary,
        status: 'Completed',
        isPinned: false,
        updatedAt: Date.now()
      });

    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    const trigger = searchParams.get('trigger');
    const agentId = searchParams.get('agentId') as Agent['id'];
    const leadId = searchParams.get('leadId');

    if (trigger === 'true' && agentId && leads.length > 0) {
      const agent = agents.find(a => a.id === agentId);
      if (agent) {
        setSelectedAgent(agent);
        const lead = leads.find(l => l.id === leadId);
        const leadContext = lead ? ` for lead ${lead.fullName} (${lead.companyName})` : '';
        const prompt = agentId === 'OUTREACH' 
          ? `Draft a cold outreach message${leadContext}.` 
          : agentId === 'FOLLOW_UP' 
          ? `Plan a follow-up sequence${leadContext}.` 
          : `Execute strategic analysis${leadContext}.`;
        
        executeAgent(agentId, prompt);
      }
    }
  }, [searchParams, leads.length > 0]);

  const detectIntent = (text: string): Agent['id'] | null => {
    const input = text.toLowerCase();
    if (input.includes('find') || input.includes('prospect') || input.includes('search') || input.includes('roofing')) return 'LEAD_FINDER';
    if (input.includes('email') || input.includes('message') || input.includes('write') || input.includes('outreach')) return 'OUTREACH';
    if (input.includes('follow up') || input.includes('reminder') || input.includes('stale') || input.includes('sequence')) return 'FOLLOW_UP';
    if (input.includes('ceo') || input.includes('strategy') || input.includes('summary') || input.includes('briefing') || input.includes('plan')) return 'CEO';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !user) return;
    
    const userPrompt = prompt;
    setPrompt('');
    
    // Intent Routing
    const detectedAgentId = detectIntent(userPrompt);
    const targetAgentId = detectedAgentId || selectedAgent.id;
    
    await executeAgent(targetAgentId, userPrompt);
  };

  const handleSendOutreach = async (agentResponse: any) => {
    if (!user) return;
    const leadId = searchParams.get('leadId');
    if (!leadId) {
       alert("No lead selected for outreach.");
       return;
    }

    setIsProcessing(true);
    try {
       const response = await fetch('/api/admin/outreach/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
             leadId,
             subject: agentResponse.subjectLine,
             body: agentResponse.mainMessage,
             agentType: 'OUTREACH'
          })
       });

       const data = await response.json();
       if (data.success) {
          alert("Outreach deployed successfully!");
          // Mark as executed
          const lastChat = requests[0];
          if (lastChat) {
             await updateDoc(doc(db, 'ai_chats', lastChat.id), {
                executed: true,
                updatedAt: Date.now()
             });
          }
       } else {
          alert("Failed to deploy: " + data.error);
       }
    } catch (err) {
       console.error(err);
       alert("Deployment error.");
    } finally {
       setIsProcessing(false);
    }
  };

  const handleExecuteProtocol = async (req: any) => {
    if (!user) return;
    setIsProcessing(true);
    try {
      // Logic to perform specific CRM actions based on the agent type and response
      if (req.agent === 'OUTREACH') {
         // Create a draft log
         await addDoc(collection(db, 'activities'), {
            type: 'Email Sent',
            title: 'Outreach Protocol Executed',
            description: `Drafted: ${req.agentResponse.subjectLine || 'New message'}`,
            timestamp: Date.now(),
            createdAt: serverTimestamp()
         });
      } else if (req.agent === 'CEO') {
         // Log strategic shift
         await addDoc(collection(db, 'activities'), {
            type: 'Stage Changed',
            title: 'Strategic Protocol Adjustment',
            description: `CEO Agent deployed new tactical priorities.`,
            timestamp: Date.now(),
            createdAt: serverTimestamp()
         });
      }
      
      // Update the chat request to show it's been executed
      await updateDoc(doc(db, 'ai_chats', req.id), {
         executed: true,
         updatedAt: Date.now()
      });

    } catch (error) {
      console.error("Protocol Execution Error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStageLead = async (leadData: any) => {
     if (!user) return;
     setIsProcessing(true);
     try {
        const now = Date.now();
        await addDoc(collection(db, 'leads'), {
           fullName: leadData.companyName,
           companyName: leadData.companyName,
           email: 'staged@pending.com',
           phone: 'Pending research',
           city: leadData.city || 'Remote',
           serviceInterest: 'Audit Requested',
           message: leadData.notes,
           leadSource: 'Lead Finder AI',
           stage: 'New',
           status: 'active',
           createdAt: now,
           updatedAt: now,
           followUpDate: now + (2 * 24 * 60 * 60 * 1000),
           followUpCount: 0
        });
        
        await addDoc(collection(db, 'activities'), {
           type: 'Lead Created',
           title: 'Ghost Lead Ingested',
           description: `Lead Finder found and staged ${leadData.companyName}.`,
           timestamp: now,
           createdAt: serverTimestamp()
        });

     } catch (error) {
        console.error("Lead Staging Error:", error);
     } finally {
        setIsProcessing(false);
     }
  };

  const togglePin = async (id: string, currentStatus: boolean) => {
    await updateDoc(doc(db, 'ai_chats', id), { isPinned: !currentStatus });
  };

  const agentsWithStatus = agents.map(a => ({
    ...a,
    status: isProcessing && a.id === selectedAgent.id ? 'Thinking' : 'Idle'
  } as Agent));

  return (
    <div className="flex flex-col min-h-[calc(100vh-140px)] gap-6 pb-20 lg:pb-0">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">AI Team Workspace</h1>
          <p className="text-slate-400 font-medium text-xs sm:text-sm">Coordinate your executive agents to scale operations.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
           {selectedAgent.id === 'CEO' && (
              <button 
                onClick={() => {
                  executeAgent('CEO', "Generate a daily executive briefing based on all current lead data and CRM status.");
                }}
                disabled={isProcessing}
                className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-accent text-white flex items-center justify-center gap-2 shadow-lg shadow-accent/20 hover:scale-105 transition-all text-[10px] font-black uppercase tracking-widest disabled:opacity-50"
              >
                <Zap className="w-3 h-3" />
                Daily Ops Briefing
              </button>
           )}
           <div className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none">Neural Link Active</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0">
        
        {/* Sidebar: Agents & Feed */}
        <div className="lg:col-span-3 flex flex-col gap-8 min-h-0">
          {/* Agent Section */}
          <div className="space-y-4">
             <div className="flex items-center justify-between px-1">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Executive Agents</h3>
                <Activity className="w-3 h-3 text-slate-700" />
             </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
               {agentsWithStatus.map((agent) => (
                 <button
                   key={agent.id}
                   onClick={() => setSelectedAgent(agent)}
                   className={cn(
                     "w-full text-left p-3.5 rounded-2xl transition-all border group relative overflow-hidden",
                     selectedAgent.id === agent.id 
                       ? "bg-accent/10 border-accent/30 shadow-lg shadow-accent/5 ring-1 ring-accent/20" 
                       : "bg-slate-900/40 border-white/5 hover:bg-slate-900 hover:border-white/10"
                   )}
                 >
                   {agent.status !== 'Idle' && (
                     <div className="absolute top-0 left-0 w-full h-[2px] bg-accent animate-[loading_2s_infinite]" />
                   )}
                   <div className="flex items-center gap-3">
                     <div className={cn(
                       "w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0", 
                       selectedAgent.id === agent.id ? "bg-accent text-white" : "bg-slate-800 text-slate-500 group-hover:text-slate-300"
                     )}>
                       <agent.icon className="w-5 h-5" />
                     </div>
                     <div className="flex-1 min-w-0">
                       <div className="flex items-center justify-between gap-2">
                         <h4 className="font-bold text-white text-xs truncate">{agent.name}</h4>
                         <span className={cn(
                           "text-[8px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded shrink-0",
                           agent.status === 'Idle' ? "text-slate-600 bg-slate-800" : "text-amber-500 bg-amber-500/10"
                         )}>{agent.status}</span>
                       </div>
                       <p className="text-[10px] text-slate-500 font-medium truncate">{agent.role}</p>
                     </div>
                   </div>
                 </button>
               ))}
             </div>
          </div>

          {/* History Section - Hidden or collapsed on mobile if needed, but here we stack it */}
          <div className="hidden lg:flex flex-1 flex-col gap-3 min-h-0">
             <div className="flex items-center justify-between px-1">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Intelligence Feed</h3>
                <History className="w-3 h-3 text-slate-700" />
             </div>
             <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {requests.map((req) => (
                   <button 
                     key={req.id}
                     onClick={() => {
                        // In a real app we'd set current request
                     }}
                     className="w-full p-3 rounded-xl bg-slate-900/40 border border-white/5 hover:border-white/10 transition-all text-left group"
                   >
                      <div className="flex items-start justify-between mb-1 gap-2">
                         <p className="text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors leading-tight line-clamp-2">{req.title}</p>
                         {req.executed ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                         ) : (
                            req.isPinned && <Pin className="w-3 h-3 text-accent shrink-0 fill-accent" />
                         )}
                      </div>
                      <div className="flex items-center gap-2">
                         <span className="text-[8px] font-mono text-slate-600 uppercase">{new Date(req.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                         <div className="w-1 h-1 rounded-full bg-slate-800" />
                         <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{req.agent}</span>
                      </div>
                   </button>
                ))}
             </div>
          </div>
        </div>

        {/* Workspace Central Container */}
        <div className="lg:col-span-9 flex flex-col min-h-0 gap-6">
           {/* Tab Bar */}
           <div className="flex items-center gap-4 sm:gap-8 border-b border-white/5 px-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'workspace', label: 'Command', fullLabel: 'Command Workspace', icon: Terminal },
                { id: 'pinned', label: 'Knowledge', fullLabel: 'Knowledge Base', icon: Pin },
                { id: 'logs', label: 'Logs', fullLabel: 'Execution Logs', icon: History }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={cn(
                    "flex items-center gap-2 py-4 border-b-2 transition-all whitespace-nowrap",
                    activeTab === t.id 
                      ? "border-accent text-white font-bold" 
                      : "border-transparent text-slate-500 hover:text-slate-300"
                  )}
                >
                  <t.icon className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] sm:text-xs uppercase tracking-widest leading-none">
                    <span className="hidden sm:inline">{t.fullLabel}</span>
                    <span className="sm:hidden">{t.label}</span>
                  </span>
                </button>
              ))}
           </div>

           <div className="flex-1 flex flex-col glass-card overflow-hidden min-h-[500px] lg:min-h-0">
              <AnimatePresence mode="wait">
                 {activeTab === 'workspace' && (
                    <motion.div 
                      key="workspace"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex-1 flex flex-col min-h-0"
                    >
                       <div className="flex-1 overflow-y-auto p-4 sm:p-10 space-y-8 sm:space-y-12 custom-scrollbar">
                         {isProcessing && (
                            <div className="flex items-start gap-4 sm:gap-6 animate-pulse">
                               <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 border border-white/5">
                                  <selectedAgent.icon className={cn("w-6 h-6 text-accent animate-spin")} />
                               </div>
                               <div className="flex-1 space-y-3">
                                  <div className="h-4 bg-white/5 rounded w-1/4" />
                                  <div className="h-24 bg-white/5 rounded-2xl w-full" />
                               </div>
                            </div>
                         )}

                         {requests.length > 0 ? (
                           <div className="space-y-12 sm:space-y-16">
                              {requests.map((req, idx) => (
                                <div key={req.id} className="group">
                                   <div className="flex items-start gap-4 sm:gap-6">
                                      <div className={cn(
                                        "w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 border transition-all",
                                        idx === 0 ? "bg-accent/10 border-accent/20 shadow-lg shadow-accent/5" : "bg-slate-800 border-white/5"
                                      )}>
                                         {(() => {
                                           const AgentIcon = agents.find(a => a.id === req.agent)?.icon || Bot;
                                           return <AgentIcon className={cn("w-5 h-5 sm:w-6 sm:h-6", idx === 0 ? "text-accent" : "text-slate-500")} />;
                                         })()}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                         <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                                            <div className="flex items-center gap-3">
                                               <h4 className="font-black text-white text-xs sm:text-sm uppercase tracking-tight">System Output</h4>
                                               <span className="text-[8px] sm:text-[9px] font-mono text-slate-600 uppercase">{new Date(req.updatedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                               <button onClick={() => togglePin(req.id, req.isPinned)} title="Pin to Knowledge Base" className={cn(
                                                 "p-2 rounded-lg hover:bg-white/5 text-slate-500 transition-all",
                                                 req.isPinned && "text-accent bg-accent/5 opacity-100"
                                               )}>
                                                  <Pin className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", req.isPinned && "fill-accent")} />
                                               </button>
                                               <button title="Fullscreen" className="p-2 rounded-lg hover:bg-white/5 text-slate-500"><Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /></button>
                                            </div>
                                         </div>
                                         <div className="bg-slate-900/40 border border-white/5 p-4 sm:p-8 rounded-2xl sm:rounded-3xl relative overflow-hidden backdrop-blur-sm group-hover:border-white/10 transition-colors">
                                            <AgentResponseDisplay 
                                               agentId={req.agent} 
                                               data={req.agentResponse} 
                                               onAction={(type, payload) => {
                                                  if (type === 'STAGE_LEAD') handleStageLead(payload);
                                                  if (type === 'SEND_OUTREACH') handleSendOutreach(payload);
                                               }}
                                            />
                                            
                                            <div className="mt-8 pt-6 border-t border-white/5 flex flex-wrap gap-3">
                                               <button 
                                                  onClick={() => handleExecuteProtocol(req)}
                                                  disabled={req.executed || isProcessing}
                                                  className={cn(
                                                     "flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 border",
                                                     req.executed 
                                                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500 cursor-default" 
                                                      : "bg-accent/10 border-accent/20 text-accent hover:bg-accent/20"
                                                  )}
                                               >
                                                  {req.executed ? (
                                                     <>
                                                        <CheckCircle2 className="w-3 h-3" />
                                                        Protocol Executed
                                                     </>
                                                  ) : (
                                                     <>
                                                        <Zap className="w-3 h-3" />
                                                        Execute Protocol
                                                     </>
                                                  )}
                                               </button>
                                               <button className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-white hover:bg-white/10 transition-all text-center">
                                                  Refine Deployment
                                               </button>
                                            </div>
                                         </div>
                                      </div>
                                   </div>
                                </div>
                              ))}
                           </div>
                         ) : !isProcessing && (
                            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 p-10">
                               <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-slate-900 flex items-center justify-center relative shadow-2xl">
                                  <Terminal className="w-8 h-8 sm:w-10 sm:h-10 text-slate-700" />
                                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent animate-pulse" />
                               </div>
                               <div className="max-w-xs sm:max-w-sm">
                                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2 tracking-tight">System Ready. Awaiting Input.</h3>
                                  <p className="text-slate-500 text-xs sm:text-sm font-medium">The RDS Intelligence network is standing by for {selectedAgent.name} orchestration.</p>
                               </div>
                            </div>
                         )}
                       </div>

                       {/* Input Area */}
                       <div className="p-4 sm:p-8 bg-slate-950 border-t border-white/5 relative z-10">
                          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-4">
                             <div className="flex flex-wrap gap-2 overflow-x-auto no-scrollbar sm:overflow-visible pb-1 sm:pb-0">
                                {[
                                  { id: 'bp', label: 'Strategy', fullLabel: 'Business Planning', val: 'Business Planning' },
                                  { id: 'oc', label: 'Campaign', fullLabel: 'Outreach Campaign', val: 'Outreach Campaign' },
                                  { id: 'ec', label: 'Copy', fullLabel: 'Email Copy', val: 'Email Copy' },
                                  { id: 'lp', label: 'LP Copy', fullLabel: 'Landing Page Copy', val: 'Landing Page Copy' }
                                ].map(chip => (
                                  <button 
                                    key={chip.id}
                                    type="button"
                                    onClick={() => setRequestType(chip.val)}
                                    className={cn(
                                      "whitespace-nowrap px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all",
                                      requestType === chip.val ? "bg-accent border-accent text-white" : "bg-white/5 border-white/10 text-slate-500 hover:border-white/20"
                                    )}
                                  >
                                    <span className="hidden sm:inline">{chip.fullLabel}</span>
                                    <span className="sm:hidden">{chip.label}</span>
                                  </button>
                                ))}
                             </div>
                             
                             <div className="relative group">
                                <div className="absolute inset-0 bg-accent/5 blur-xl rounded-3xl group-focus-within:bg-accent/10 transition-all opacity-0 group-focus-within:opacity-100" />
                                <textarea 
                                  value={prompt}
                                  onChange={(e) => setPrompt(e.target.value)}
                                  placeholder={`Enter command for ${selectedAgent.name}...`}
                                  className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 sm:px-6 sm:py-5 pr-14 sm:pr-16 text-slate-200 focus:outline-none focus:border-accent min-h-[100px] sm:min-h-[120px] resize-none relative z-10 shadow-2xl transition-all text-sm sm:text-base"
                                />
                                <button 
                                  type="submit"
                                  disabled={isProcessing}
                                  className={cn(
                                    "absolute right-3 bottom-3 sm:right-4 sm:bottom-4 w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all z-20",
                                    isProcessing ? "bg-slate-700 cursor-not-allowed" : "accent-gradient text-white hover:scale-110 active:scale-95 shadow-xl shadow-accent/40"
                                  )}
                                >
                                  {isProcessing ? <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" /> : <Send className="w-5 h-5 sm:w-6 sm:h-6" />}
                                </button>
                             </div>
                             
                             <div className="flex flex-col sm:flex-row justify-between items-center px-1 sm:px-2 gap-4">
                                <div className="flex gap-4 items-center w-full sm:w-auto overflow-x-auto no-scrollbar py-1">
                                   <div className="flex items-center gap-1.5 shrink-0">
                                      <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">GEMINI PRO 1.5</span>
                                   </div>
                                   <div className="flex items-center gap-1.5 font-bold text-[10px] text-slate-600 shrink-0">
                                      <ShieldCheck className="w-3 h-3" />
                                      SECURE LAYER
                                   </div>
                                </div>
                                <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
                                   <select
                                      value={priority}
                                      onChange={(e) => setPriority(e.target.value as any)}
                                      className="bg-transparent border-none text-[10px] font-black text-slate-500 uppercase tracking-widest focus:ring-0 cursor-pointer pr-8"
                                   >
                                      <option value="low">Low Priority</option>
                                      <option value="medium">Med Priority</option>
                                      <option value="high">High Priority</option>
                                   </select>
                                </div>
                             </div>
                          </form>
                       </div>
                    </motion.div>
                 )}

                 {activeTab === 'pinned' && (
                    <motion.div 
                      key="pinned"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex-1 p-10 overflow-y-auto custom-scrollbar"
                    >
                       <div className="grid md:grid-cols-2 gap-6">
                          {pinnedRequests.map(pinned => (
                             <div key={pinned.id} className="glass-card p-6 flex flex-col gap-4 group">
                                <div className="flex items-center justify-between">
                                   <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-accent">
                                         {(() => {
                                           const AgentIcon = agents.find(a => a.id === pinned.agent)?.icon || Bot;
                                           return <AgentIcon className="w-4 h-4" />;
                                         })()}
                                      </div>
                                      <h4 className="text-sm font-bold text-white truncate max-w-[150px]">{pinned.title}</h4>
                                   </div>
                                   <button onClick={() => togglePin(pinned.id, true)} className="text-accent">
                                      <Pin className="w-4 h-4 fill-accent" />
                                   </button>
                                </div>
                                <div className="text-xs text-slate-400 line-clamp-4 leading-relaxed bg-white/5 p-4 rounded-xl prose prose-invert prose-xs">
                                   <ReactMarkdown>{pinned.response}</ReactMarkdown>
                                </div>
                                <button className="mt-auto w-full py-2 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all">
                                   Open Intelligence Card
                                </button>
                             </div>
                          ))}
                          {pinnedRequests.length === 0 && (
                            <div className="col-span-2 py-20 flex flex-col items-center justify-center gap-4 text-center">
                               <Pin className="w-12 h-12 text-slate-800" />
                               <div>
                                  <h4 className="text-white font-bold">No pinned insights yet.</h4>
                                  <p className="text-slate-500 text-sm">Pin important AI outputs to build your business knowledge base.</p>
                               </div>
                            </div>
                          )}
                       </div>
                    </motion.div>
                 )}
              </AnimatePresence>
           </div>
        </div>

      </div>
      
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}
