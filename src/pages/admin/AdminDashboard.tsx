import { 
  Users, 
  Calendar, 
  Target, 
  CreditCard, 
  TrendingUp,
  Bot,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  ChevronRight,
  Zap,
  ArrowUpRight,
  MoreVertical,
  ArrowDownRight,
  Plus,
  Send,
  Building2,
  CheckSquare,
  DollarSign,
  Briefcase,
  History
} from 'lucide-react';
import { 
  BarChart, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { cn } from '../../lib/utils';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';
import { Link, useNavigate } from 'react-router-dom';
import { getLeadFollowUpStats } from '../../lib/followUpUtils';
import { calculateLeadScore, estimateLeadValue, getLeadScoreCategory } from '../../lib/leadScoring';
import { Lead } from '../../types';
import ReactMarkdown from 'react-markdown';

const StatCard = ({ title, value, subtext, trend, icon: Icon, loading, color = "accent" }: any) => (
  <div className="glass-card p-6 relative overflow-hidden group hover:border-white/10">
    <div className="flex justify-between items-start mb-4">
      <div className={cn(
        "w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center transition-all duration-500",
        `group-hover:bg-${color}/10 group-hover:text-${color}`
      )}>
        <Icon className="w-5 h-5 text-slate-400" />
      </div>
      {trend && (
        <div className={cn(
          "flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-full",
          trend.type === 'up' ? "text-emerald-500 bg-emerald-500/10" : "text-rose-500 bg-rose-500/10"
        )}>
          {trend.type === 'up' ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
          {trend.value}
        </div>
      )}
    </div>
    <div>
      <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">{title}</p>
      {loading ? (
        <div className="h-8 w-24 bg-white/5 animate-pulse rounded" />
      ) : (
        <h3 className="text-2xl font-black text-white tracking-tight">{value}</h3>
      )}
      {subtext && <p className="text-[10px] text-slate-500 font-medium mt-1">{subtext}</p>}
    </div>
  </div>
);

const DailyBriefingWidget = ({ leads, followUpStats }: { leads: Lead[], followUpStats: any }) => {
  const [briefing, setBriefing] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generateBriefing = async () => {
    setLoading(true);
    try {
      const enrichedLeads = leads.map(l => ({
         ...l,
         score: calculateLeadScore(l),
         estimatedValue: estimateLeadValue(l)
      })).sort((a, b) => b.score - a.score);

      const response = await fetch('/api/admin/agents/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: 'CEO',
          context: {
            stats: followUpStats,
            leads: enrichedLeads.slice(0, 10),
            totalPipeline: enrichedLeads.reduce((acc, l) => acc + (l.stage !== 'Won' && l.stage !== 'Lost' ? l.estimatedValue : 0), 0)
          }
        })
      });
      const data = await response.json();
      setBriefing(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-4 sm:p-6 border-b border-white/5 flex flex-col sm:flex-row items-center sm:justify-between gap-4 bg-accent/5">
        <div className="flex items-center gap-3 w-full sm:w-auto">
           <Bot className="w-5 h-5 text-accent shrink-0" />
           <div>
              <h3 className="font-black text-white uppercase text-xs tracking-widest italic">AI Executive Briefing</h3>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Autonomous CRM Intelligence</p>
           </div>
        </div>
        <button 
          onClick={generateBriefing}
          disabled={loading}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-accent text-white text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-50 shadow-lg shadow-accent/20"
        >
          {loading ? <Loader2 className="w-3 h-3 animate-spin mx-auto" /> : 'Refresh Plan'}
        </button>
      </div>
      
      <div className="p-5 sm:p-8">
        {briefing ? (
          <div className="space-y-6">
             <div className="text-slate-300 font-medium leading-relaxed prose prose-invert prose-sm max-w-none px-1">
                <ReactMarkdown>{briefing.summary}</ReactMarkdown>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                <div>
                   <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Top Priorities</h5>
                   <div className="space-y-3">
                      {briefing.structuredOutput?.topPriorities?.map((p: any, i: number) => (
                         <div key={i} className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5 group hover:border-accent/30 transition-all">
                            <div className="min-w-0 pr-4">
                               <span className="text-xs font-bold text-white block truncate">{p.name}</span>
                               <span className="text-[9px] text-slate-500 font-medium line-clamp-1">{p.action}</span>
                            </div>
                            <div className="text-right shrink-0">
                               <span className="text-[10px] font-black text-accent block">Score: {p.score}</span>
                               <span className="text-[9px] text-emerald-500 font-bold">${(p.value/1000).toFixed(1)}k</span>
                            </div>
                         </div>
                      ))}
                   </div>
                </div>
                <div>
                   <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Operational Tasks</h5>
                   <div className="space-y-3">
                      {briefing.structuredOutput?.tacticalPlan?.map((task: string, i: number) => (
                         <div key={i} className="flex items-start gap-4">
                            <div className="w-4 h-4 rounded border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                               <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                            </div>
                            <span className="text-[11px] text-slate-400 font-medium leading-relaxed">{task}</span>
                         </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center opacity-50">
             <History className="w-10 h-10 text-slate-800 mb-4" />
             <h4 className="text-white font-bold text-sm mb-1">Briefing Ready</h4>
             <p className="text-slate-500 text-xs max-w-[200px]">Strategic protocol is standing by to analyze current pipeline state.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState({
    leads: 0,
    bookings: 0,
    clients: 0,
    revenue: 0,
    tasks: 0,
    outreach: 0
  });
  const [recentLeads, setRecentLeads] = useState<any[]>([]);
  const [activeTasks, setActiveTasks] = useState<any[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [followUpStats, setFollowUpStats] = useState({
    dueToday: 0,
    overdue: 0,
    noContact7Days: 0,
    priority: 0
  });

  useEffect(() => {
    // Lead Management Listeners
    const leadsUnsub = onSnapshot(collection(db, 'leads'), (snap) => {
      const leadDocs = snap.docs.map(d => {
         const data = d.data() as Lead;
         return { 
          ...data,
          id: d.id, 
          leadScore: calculateLeadScore(data),
          leadValue: estimateLeadValue(data)
         };
      }) as Lead[];
      
      setLeads(leadDocs);
      setStats(prev => ({ ...prev, leads: snap.size }));
      setRecentLeads(leadDocs.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5));
      setFollowUpStats(getLeadFollowUpStats(leadDocs));
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.LIST, 'leads');
    });

    const bookingsUnsub = onSnapshot(collection(db, 'bookings'), (snap) => {
      setStats(prev => ({ ...prev, bookings: snap.size }));
      setUpcomingBookings(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter((b: any) => b.status === 'Scheduled').sort((a: any, b: any) => a.dateTime - b.dateTime).slice(0, 5));
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.LIST, 'bookings');
    });

    const tasksUnsub = onSnapshot(query(collection(db, 'tasks'), limit(5)), (snap) => {
      setStats(prev => ({ ...prev, tasks: snap.size }));
      setActiveTasks(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter((t: any) => t.status !== 'Completed'));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.LIST, 'tasks');
    });

    return () => {
      leadsUnsub();
      bookingsUnsub();
      tasksUnsub();
    };
  }, []);

  const totalPipelineValue = leads.reduce((acc, lead) => {
     if (lead.stage === 'Won' || lead.stage === 'Lost') return acc;
     return acc + (lead.leadValue || estimateLeadValue(lead));
  }, 0);

  const hotLeadsCount = leads.filter(l => calculateLeadScore(l) >= 80).length;

  return (
    <div className="space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2 italic">CEO Command Center</h1>
          <p className="text-slate-400 font-medium text-sm sm:text-base">Strategic execution layer for Juwan Reese. Data-driven growth protocol.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
           <button 
             onClick={() => navigate('/admin/ai-team?trigger=true&agentId=CEO')}
             className="flex-1 lg:flex-none px-5 py-2.5 rounded-xl bg-accent/10 border border-accent/20 text-accent font-black text-[10px] uppercase tracking-widest hover:bg-accent/20 transition-all flex items-center justify-center gap-2"
           >
              <Bot className="w-4 h-4" />
              Strategic Mode
           </button>
           <button className="flex-1 lg:flex-none px-5 py-2.5 rounded-xl accent-gradient text-white font-black text-[10px] uppercase tracking-widest shadow-lg shadow-accent/20 hover:scale-105 transition-all flex items-center justify-center gap-2">
             <Plus className="w-4 h-4" />
             New Ingestion
           </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard 
          title="Total Pipeline" 
          value={`$${(totalPipelineValue / 1000).toFixed(1)}k`} 
          subtext="Unweighted Opportunity Value"
          trend={{ value: "+14.2%", type: "up" }}
          icon={DollarSign} 
          loading={loading} 
          color="emerald"
        />
        <StatCard 
          title="Hot Opportunities" 
          value={hotLeadsCount} 
          subtext="Lead Score > 80"
          trend={{ value: "High Intent", type: "up" }}
          icon={Target} 
          loading={loading} 
          color="accent"
        />
        <StatCard 
          title="Daily Actions" 
          value={followUpStats.dueToday + activeTasks.length} 
          subtext="Pending Protocol Checks"
          trend={{ value: "Priority", type: "down" }}
          icon={Zap} 
          loading={loading} 
          color="amber"
        />
        <StatCard 
          title="Growth Velocity" 
          value="94%" 
          subtext="Outreach Response Rate"
          trend={{ value: "+2.1%", type: "up" }}
          icon={TrendingUp} 
          loading={loading} 
          color="emerald"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
           {/* Briefing Widget */}
           <DailyBriefingWidget leads={leads} followUpStats={followUpStats} />

           {/* Opportunity Detection Feed */}
           <div className="glass-card overflow-hidden">
             <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <h3 className="font-black text-white uppercase text-xs tracking-widest italic">Opportunity Detection Feed</h3>
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Real-time Analysis</span>
             </div>
             <div className="divide-y divide-white/5">
                {leads.filter(l => l.stage !== 'Won' && l.stage !== 'Lost').sort((a, b) => (b.leadScore || 0) - (a.leadScore || 0)).slice(0, 5).map(lead => {
                   const score = lead.leadScore;
                   const status = getLeadScoreCategory(score);
                   return (
                      <div key={lead.id} className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
                         <div className="flex items-center gap-4">
                            <div className={cn(
                               "w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black border",
                               status === 'Hot' ? "text-amber-500 bg-amber-500/10 border-amber-500/20" :
                               status === 'Warm' ? "text-blue-500 bg-blue-500/10 border-blue-500/20" :
                               "text-slate-500 bg-slate-800 border-white/5"
                            )}>
                               {score}
                            </div>
                            <div>
                               <h4 className="text-sm font-bold text-white group-hover:text-accent transition-colors">{lead.companyName}</h4>
                               <p className="text-[10px] text-slate-500 font-medium">{lead.stage} • ${((lead.leadValue || estimateLeadValue(lead))/1000).toFixed(1)}k value</p>
                            </div>
                         </div>
                         <button 
                           onClick={() => navigate(`/admin/ai-team?trigger=true&agentId=OUTREACH&leadId=${lead.id}`)}
                           className="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-[9px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                         >
                            Deploy Outreach
                         </button>
                      </div>
                   );
                })}
             </div>
           </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
           {/* Risk Monitor */}
           <div className="glass-card p-6 border-rose-500/20">
              <div className="flex items-center gap-3 mb-6">
                 <AlertCircle className="w-5 h-5 text-rose-500" />
                 <h3 className="font-black text-rose-500 uppercase text-xs tracking-widest italic">Risk Monitor</h3>
              </div>
              <div className="space-y-4">
                 <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/10">
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Overdue Follow-ups</p>
                    <p className="text-xl font-black text-white">{followUpStats.overdue}</p>
                 </div>
                 <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5">
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Neglected Leads (7d+)</p>
                    <p className="text-xl font-black text-white">{followUpStats.noContact7Days}</p>
                 </div>
              </div>
           </div>

           {/* Quick Stats */}
           <div className="glass-card p-6">
              <h3 className="font-black text-white uppercase text-xs tracking-widest mb-6 italic">Pipeline Health</h3>
              <div className="space-y-6">
                 <div>
                    <div className="flex justify-between items-end mb-2">
                       <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Efficiency</span>
                       <span className="text-xs font-bold text-white">88%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                       <div className="h-full bg-accent w-[88%]" />
                    </div>
                 </div>
                 <div>
                    <div className="flex justify-between items-end mb-2">
                       <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Consistency</span>
                       <span className="text-xs font-bold text-white">92%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                       <div className="h-full bg-emerald-500 w-[92%]" />
                    </div>
                 </div>
              </div>
           </div>

           <div className="glass-card p-6 bg-accent/5 border-accent/20">
              <h3 className="font-black text-white uppercase text-xs tracking-widest mb-6 italic">Next Demo Calls</h3>
              <div className="space-y-4">
                 {upcomingBookings.slice(0, 3).map(booking => (
                    <div key={booking.id} className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-lg bg-slate-900 border border-white/5 flex flex-col items-center justify-center shrink-0">
                          <span className="text-[7px] font-black text-slate-500 uppercase leading-none">{new Date(booking.dateTime).toLocaleDateString([], { month: 'short' })}</span>
                          <span className="text-xs font-black text-white leading-none mt-0.5">{new Date(booking.dateTime).getDate()}</span>
                       </div>
                       <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-white truncate">{booking.businessName}</p>
                          <p className="text-[9px] text-slate-500 font-medium">{new Date(booking.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                       </div>
                    </div>
                 ))}
                 {upcomingBookings.length === 0 && (
                    <p className="text-center text-[10px] text-slate-600 italic py-2">No demos scheduled</p>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
