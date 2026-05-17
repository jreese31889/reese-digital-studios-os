import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Target, 
  Calendar, 
  ArrowUpRight,
  ChevronRight,
  Download,
  Filter,
  Zap,
  MousePointer2,
  DollarSign
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/utils';

const COLORS = ['#00a3ff', '#4f46e5', '#8b5cf6', '#ec4899'];

export default function ReportCenter() {
  const [timeRange, setTimeRange] = useState('30d');

  const revenueData = [
    { name: 'Jan', value: 4000 },
    { name: 'Feb', value: 3000 },
    { name: 'Mar', value: 5500 },
    { name: 'Apr', value: 4700 },
    { name: 'May', value: 6800 },
    { name: 'Jun', value: 8200 },
  ];

  const leadSourceData = [
    { name: 'SEO', value: 400 },
    { name: 'Ads', value: 300 },
    { name: 'Referral', value: 200 },
    { name: 'Social', value: 100 },
  ];

  const conversionData = [
    { name: 'Week 1', rate: 12 },
    { name: 'Week 2', rate: 15 },
    { name: 'Week 3', rate: 14 },
    { name: 'Week 4', rate: 18 },
  ];

  return (
    <div className="space-y-6 sm:space-y-10 pb-20 sm:pb-0">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2 italic">Intelligence Lab</h1>
          <p className="text-slate-400 font-medium text-sm sm:text-base">Quantifiable growth metrics across the entire RDS ecosystem.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
           <div className="bg-slate-900 border border-white/5 p-1 rounded-xl flex gap-1 flex-1 sm:flex-none">
              {['7d', '30d', '90d', 'All'].map(range => (
                <button 
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={cn(
                    "flex-1 sm:flex-none px-3 sm:px-4 py-1.5 rounded-lg text-[9px] sm:text-[10px] font-black uppercase transition-all",
                    timeRange === range ? "bg-accent text-white shadow-lg" : "text-slate-500 hover:text-white"
                  )}
                >
                  {range}
                </button>
              ))}
           </div>
           <button className="p-3 bg-white/5 border border-white/5 rounded-xl text-slate-400 hover:text-white transition-all shrink-0">
              <Download size={18} />
           </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
         {[
           { label: 'Conversion Rate', val: '18.4%', change: '+3.2%', icon: Target, color: 'text-emerald-500' },
           { label: 'Avg Lead Value', val: '$2.4k', change: '+$400', icon: DollarSign, color: 'text-accent' },
           { label: 'CAC (Blended)', val: '$42', change: '-$12', icon: MousePointer2, color: 'text-purple-500' },
           { label: 'ROAS', val: '4.2x', change: '+0.5', icon: TrendingUp, color: 'text-amber-500' },
         ].map(m => (
           <div key={m.label} className="glass-card p-4 sm:p-6 group hover:border-white/10 transition-all">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4">
                 <div className={cn("w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-800/50 flex items-center justify-center shrink-0", m.color)}>
                    <m.icon size={16} className="sm:size-[20px]" />
                 </div>
                 <div className="flex items-center gap-1 text-[8px] sm:text-[9px] font-black text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                    <ArrowUpRight size={10} /> {m.change}
                 </div>
              </div>
              <p className="text-[8px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 truncate">{m.label}</p>
              <h3 className="text-xl sm:text-2xl font-black text-white">{m.val}</h3>
           </div>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         <div className="lg:col-span-8 space-y-6 sm:space-y-8">
            <div className="glass-card p-5 sm:p-8">
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h3 className="text-lg font-black text-white italic">Revenue Absorption</h3>
                  <div className="flex items-center gap-4">
                     <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-accent" />
                        <span className="text-[10px] font-black text-slate-500 uppercase">Projections</span>
                     </div>
                  </div>
               </div>
               <div className="h-[250px] sm:h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.02)" />
                      <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px' }}
                        itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                      />
                      <Bar dataKey="value" fill="#00a3ff" radius={[4, 4, 0, 0]} barSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>

            <div className="glass-card p-5 sm:p-8">
               <div className="flex justify-between items-center mb-8">
                  <h3 className="text-lg font-black text-white italic">Conversion Velocity</h3>
               </div>
               <div className="h-[250px] sm:h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={conversionData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.02)" />
                      <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} unit="%" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px' }}
                        itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                      />
                      <Line type="monotone" dataKey="rate" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#0f172a' }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
               </div>
            </div>
         </div>

         <div className="lg:col-span-4 space-y-6 sm:space-y-8">
            <div className="glass-card p-6 sm:p-8 text-center">
               <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 sm:mb-10">Lead Source Attribution</h3>
               <div className="h-[200px] sm:h-[250px] relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={leadSourceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {leadSourceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                     <p className="text-xl sm:text-2xl font-black text-white tracking-tight">1,000</p>
                     <p className="text-[8px] font-black text-slate-600 uppercase">Leads</p>
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4 mt-6 sm:mt-8">
                  {leadSourceData.map((source, idx) => (
                    <div key={source.name} className="flex flex-col items-center gap-1">
                       <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                          <span className="text-[9px] sm:text-[10px] font-black text-white uppercase">{source.name}</span>
                       </div>
                       <span className="text-[9px] sm:text-[10px] font-bold text-slate-500">{source.value} items</span>
                    </div>
                  ))}
               </div>
            </div>

            <div className="p-6 sm:p-8 rounded-3xl bg-indigo-600 text-white relative overflow-hidden group">
               <Zap className="absolute -right-4 -bottom-4 w-24 h-24 sm:w-32 sm:h-32 text-white/10 group-hover:scale-110 transition-transform" />
               <div className="relative z-10">
                  <h4 className="text-lg sm:text-xl font-black mb-2 italic">Predictive Growth</h4>
                  <p className="text-[11px] sm:text-xs text-indigo-100 mb-6 leading-relaxed">Based on current velocity, you are pacing for <span className="font-black">$12k additional revenue</span> this quarter.</p>
                  <button className="w-full py-3 bg-white text-indigo-600 rounded-xl font-black text-[9px] sm:text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all shadow-xl">
                     Model Scenarios
                  </button>
               </div>
            </div>

            <div className="glass-card p-5 sm:p-6">
               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 italic text-center">Data Integrity Status</h4>
               <div className="space-y-3 sm:space-y-4">
                  {[
                    { label: 'Pixel Sync', val: 'Stable' },
                    { label: 'CRM Hydration', val: 'Optimal' },
                    { label: 'AI Model Drift', val: 'None' },
                  ].map(s => (
                    <div key={s.label} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-white/5">
                       <span className="text-[11px] sm:text-xs font-bold text-slate-400">{s.label}</span>
                       <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span className="text-[8px] sm:text-[9px] font-black text-white uppercase">{s.val}</span>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
