import { useState } from 'react';
import { Briefcase, Plus, Filter, Search, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function ProjectManager() {
  const [projects] = useState([
    { id: '1', client: 'Apex Roofing', name: 'AI OS Install', stage: 'Build', status: 'In Progress', progress: 65, due: 'May 20' },
    { id: '2', client: 'Valley Gutters', name: 'Website Redesign', stage: 'Strategy', status: 'Blocked', progress: 15, due: 'Jun 05' },
    { id: '3', client: 'Slate Masters', name: 'CRM Migration', stage: 'System Install', status: 'Complete', progress: 100, due: 'May 12' },
  ]);

  return (
    <div className="space-y-6 sm:space-y-8 pb-20 sm:pb-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight italic">Projects</h1>
          <p className="text-slate-400 font-medium text-sm sm:text-base">Manage client implementation and production schedules.</p>
        </div>
        <button className="w-full md:w-auto px-6 py-4 sm:py-3 rounded-xl accent-gradient text-white font-bold flex items-center justify-center gap-2 shadow-xl shadow-accent/20">
          <Plus size={20} />
          New Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((p) => (
          <div key={p.id} className="glass-card p-5 sm:p-6 flex flex-col group hover:border-accent/30 transition-all cursor-pointer">
            <div className="flex justify-between items-start mb-6">
               <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-slate-800 flex items-center justify-center text-accent">
                 <Briefcase size={24} />
               </div>
               <span className={cn(
                 "text-[8px] sm:text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded",
                 p.status === 'Complete' ? "bg-emerald-500/10 text-emerald-500" : 
                 p.status === 'Blocked' ? "bg-rose-500/10 text-rose-500" : "bg-accent/10 text-accent"
               )}>
                 {p.status}
               </span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-white mb-1 truncate">{p.name}</h3>
            <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-tight mb-6 truncate">{p.client}</p>

            <div className="flex-1 space-y-4 mb-8">
               <div className="flex justify-between items-end text-[10px] sm:text-xs mb-1">
                  <span className="text-slate-400 font-medium">{p.stage}</span>
                  <span className="text-white font-bold">{p.progress}%</span>
               </div>
               <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-accent transition-all duration-1000" style={{ width: `${p.progress}%` }} />
               </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-white/5">
                <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-slate-500 font-medium">
                  <Clock size={14} />
                  Due {p.due}
                </div>
                <button className="text-[10px] sm:text-xs font-bold text-accent hover:underline">Manage</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
