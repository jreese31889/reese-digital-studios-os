import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, TrendingUp, DollarSign, Users, Target, ArrowRight, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

export default function ROICalculator() {
  const [leads, setLeads] = useState(50);
  const [closeRate, setCloseRate] = useState(15);
  const [avgValue, setAvgValue] = useState(5000);
  const [lift, setLift] = useState(25);

  const results = useMemo(() => {
    const currentJobs = leads * (closeRate / 100);
    const currentRevenue = currentJobs * avgValue;
    
    const newLeads = leads * (1 + lift / 100);
    const newCloseRate = closeRate * (1 + (lift / 2) / 100); // Automation improves close rate too
    const newJobs = newLeads * (newCloseRate / 100);
    const newRevenue = newJobs * avgValue;
    
    const monthlyIncrease = newRevenue - currentRevenue;
    const yearlyIncrease = monthlyIncrease * 12;

    return {
      currentRevenue,
      newRevenue,
      monthlyIncrease,
      yearlyIncrease,
      currentJobs: Math.round(currentJobs),
      newJobs: Math.round(newJobs)
    };
  }, [leads, closeRate, avgValue, lift]);

  const chartData = [
    { name: 'Current', revenue: results.currentRevenue },
    { name: 'With Reese Digital', revenue: results.newRevenue }
  ];

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  return (
    <section id="roi-calculator" className="py-24 bg-slate-950 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-indigo-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-800 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <Calculator size={12} className="fill-blue-400 text-blue-400" />
            Growth Engine
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6 font-display tracking-tight">
            Calculate Your <span className="text-blue-500">Automation ROI</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            See exactly how much revenue you're leaving on the table and how our systems can help you capture it.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Inputs */}
          <div className="lg:col-span-5 space-y-8 bg-slate-900/50 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-sm">
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <Users size={14} className="text-blue-500" />
                    Monthly Leads
                  </label>
                  <span className="text-white font-bold text-lg">{leads}</span>
                </div>
                <input 
                  type="range" min="10" max="500" step="10"
                  value={leads} onChange={(e) => setLeads(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <Target size={14} className="text-blue-500" />
                    Close Rate (%)
                  </label>
                  <span className="text-white font-bold text-lg">{closeRate}%</span>
                </div>
                <input 
                  type="range" min="5" max="50" step="1"
                  value={closeRate} onChange={(e) => setCloseRate(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <DollarSign size={14} className="text-blue-500" />
                    Avg. Job Value
                  </label>
                  <span className="text-white font-bold text-lg">{formatCurrency(avgValue)}</span>
                </div>
                <input 
                  type="range" min="500" max="50000" step="500"
                  value={avgValue} onChange={(e) => setAvgValue(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <TrendingUp size={14} className="text-blue-500" />
                    Automation Lift (%)
                  </label>
                  <span className="text-blue-400 font-bold text-lg">+{lift}%</span>
                </div>
                <input 
                  type="range" min="10" max="100" step="5"
                  value={lift} onChange={(e) => setLift(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-white/5">
              <div className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-3xl">
                <div className="flex items-center gap-3 mb-2">
                  <Zap size={20} className="text-blue-400 fill-blue-400" />
                  <span className="text-blue-100 font-bold">The Impact</span>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">
                  By automating follow-ups and optimizing lead capture, you're projected to increase your monthly revenue by <span className="text-white font-bold">{formatCurrency(results.monthlyIncrease)}</span>.
                </p>
              </div>
            </div>
          </div>

          {/* Results Visual */}
          <div className="lg:col-span-7 space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="bg-slate-900 border border-white/10 p-8 rounded-[2.5rem] shadow-xl"
              >
                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Potential Monthly Increase</p>
                <h3 className="text-4xl font-extrabold text-blue-500 font-display">{formatCurrency(results.monthlyIncrease)}</h3>
                <div className="mt-4 flex items-center gap-2 text-green-400 text-sm font-bold">
                  <TrendingUp size={16} />
                  +{lift}% Growth
                </div>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-slate-900 border border-white/10 p-8 rounded-[2.5rem] shadow-xl"
              >
                <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Potential Yearly Increase</p>
                <h3 className="text-4xl font-extrabold text-white font-display">{formatCurrency(results.yearlyIncrease)}</h3>
                <div className="mt-4 flex items-center gap-2 text-slate-400 text-sm">
                  Based on current lead volume
                </div>
              </motion.div>
            </div>

            <div className="bg-slate-900 border border-white/10 p-8 rounded-[2.5rem] shadow-xl h-[400px]">
              <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-8">Revenue Comparison</p>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#64748b" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => `$${val/1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                    formatter={(val: number) => [formatCurrency(val), 'Monthly Revenue']}
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  />
                  <Bar dataKey="revenue" radius={[10, 10, 0, 0]} barSize={60}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#1e293b' : '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex justify-center">
              <Link 
                to="/booking"
                className="group flex items-center gap-3 bg-white text-slate-950 font-black px-10 py-5 rounded-2xl hover:bg-blue-500 hover:text-white transition-all shadow-xl shadow-blue-900/20"
              >
                Capture This Growth
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
