import PublicLayout from '../../components/layout/PublicLayout';
import { motion } from 'motion/react';
import { Layout, Bot, Code2, Workflow, ArrowRight, Target, Zap, ShieldCheck, Search, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ResultsPage() {
  const processSteps = [
    { title: 'Intelligent Capture', desc: 'Homeowner lands on your site via ads or search. Our proprietary AI engage instantly.' },
    { title: 'Qualification Bot', desc: 'The agent asks for roof age, damage type, and photos. No human time wasted.' },
    { title: 'Proprietary Sync', desc: 'The lead is verified and pushed to your CRM. Your field team is notified in < 2 seconds.' },
    { title: 'Persistent Nurture', desc: 'AI follow-up sequences handle objections and keep homeowners warm until the estimate.' }
  ];

  return (
    <PublicLayout>
      <div className="py-20 sm:py-32 px-4 sm:px-6 max-w-7xl mx-auto space-y-20 sm:space-y-32">
        <section className="text-center max-w-3xl mx-auto">
           <motion.div
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/20 bg-accent/5 mb-6 sm:mb-8"
           >
             <Search size={14} className="text-accent" />
             <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-accent">Internal Blueprint</span>
           </motion.div>
           <h1 className="text-4xl sm:text-7xl font-black mb-6 sm:mb-10 leading-tight italic">System <br/> <span className="text-accent">Blueprints.</span></h1>
           <p className="text-base sm:text-xl text-slate-400 font-medium leading-relaxed px-4">
             We don't rely on vanity metrics. We rely on superior engineering. 
             Explore the high-fidelity architecture that handles high-volume roofing leads from capture to close.
           </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-16 items-start">
           <div className="space-y-10 sm:space-y-12 order-2 lg:order-1">
              <div className="space-y-4 text-center lg:text-left">
                 <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight italic">01 // The Conversion Workflow</h2>
                 <p className="text-sm sm:text-base text-slate-500 font-medium px-4 lg:px-0">A standardized, automated path for every incoming homeowner lead.</p>
              </div>

              <div className="space-y-8 sm:space-y-10">
                 {processSteps.map((s, i) => (
                   <motion.div 
                    key={s.title}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex flex-col sm:flex-row gap-6 sm:gap-8 relative group items-center sm:items-start text-center sm:text-left"
                   >
                      {i < processSteps.length - 1 && <div className="absolute left-1/2 sm:left-[23px] top-[60px] sm:top-[60px] bottom-[-40px] w-px bg-white/5 group-hover:bg-accent/40 transition-all hidden sm:block" />}
                      <div className="w-12 h-12 rounded-2xl bg-accent/5 border border-white/10 flex items-center justify-center shrink-0 font-black text-xs text-slate-500 group-hover:text-accent group-hover:border-accent transition-all bg-slate-900">
                         {i + 1}
                      </div>
                      <div className="px-4 sm:px-0">
                         <h4 className="text-lg sm:text-xl font-bold text-white mb-2 italic uppercase tracking-tight">{s.title}</h4>
                         <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">{s.desc}</p>
                      </div>
                   </motion.div>
                 ))}
              </div>
           </div>
           
           <div className="glass-card p-1 items-center justify-center relative overflow-hidden group border-white/5 order-1 lg:order-2 lg:sticky lg:top-32">
              <div className="bg-slate-900/50 p-8 sm:p-12 rounded-[inherit]">
                 <div className="space-y-6 sm:space-y-8">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                          <Target size={20} className="text-green-500" />
                       </div>
                       <div className="h-2 w-1/2 bg-white/10 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ x: '-100%' }}
                            animate={{ x: '100%' }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="h-full w-1/2 bg-green-500/40"
                          />
                       </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <div className="glass-card p-4 sm:p-6 border-white/5 bg-white/5">
                          <Database size={20} className="text-accent mb-4 sm:size-6" />
                          <div className="h-1.5 w-1/2 bg-white/10 rounded mb-2" />
                          <div className="h-1.5 w-full bg-white/5 rounded" />
                       </div>
                       <div className="glass-card p-4 sm:p-6 border-white/5 bg-white/5">
                          <Zap size={20} className="text-yellow-500 mb-4 sm:size-6" />
                          <div className="h-1.5 w-2/3 bg-white/10 rounded mb-2" />
                          <div className="h-1.5 w-full bg-white/5 rounded" />
                       </div>
                    </div>

                    <div className="glass-card p-6 sm:p-8 border-accent/20 bg-accent/5">
                       <div className="flex justify-between items-center mb-6">
                          <div className="flex gap-2">
                             <div className="w-3 h-3 rounded-full bg-red-500/50" />
                             <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                             <div className="w-3 h-3 rounded-full bg-green-500/50" />
                          </div>
                          <span className="text-[9px] sm:text-[10px] font-black uppercase text-accent tracking-widest whitespace-nowrap">Active System</span>
                       </div>
                       <div className="space-y-3">
                          <div className="h-2 sm:h-3 w-full bg-white/10 rounded" />
                          <div className="h-2 sm:h-3 w-4/5 bg-white/10 rounded" />
                          <div className="h-2 sm:h-3 w-full bg-accent/30 rounded" />
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </section>

        <section className="text-center space-y-12 sm:space-y-16">
            <h2 className="text-3xl sm:text-6xl font-black tracking-tight leading-tight italic">Enterprise Stack. <br className="sm:hidden" /> <span className="text-slate-500 font-medium">Custom Delivery.</span></h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
               {[
                 { icon: Layout, title: 'Growth Hubs', desc: 'Real-time visibility into your sales velocity and accurate lead costs.' },
                 { icon: Bot, title: 'Qualified AI Agents', desc: 'Internal agents trained on your specific voice and roofing guidelines.' },
                 { icon: Database, title: 'Robust Data Ops', desc: 'Future-proof systems built on enterprise-grade infrastructure.' }
               ].map((i, idx) => (
                 <motion.div 
                   key={i.title}
                   initial={{ opacity: 0, y: 20 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   transition={{ delay: idx * 0.1 }}
                   className="glass-card p-10 flex flex-col items-center group hover:border-accent/30 transition-all text-center"
                 >
                    <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-8 border border-white/5 group-hover:scale-110 transition-transform group-hover:bg-accent group-hover:text-white">
                       <i.icon size={28} className="text-accent group-hover:text-white" />
                    </div>
                    <h4 className="text-lg sm:text-2xl font-black text-white mb-4 italic uppercase tracking-tight">{i.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed px-2">{i.desc}</p>
                 </motion.div>
               ))}
            </div>
        </section>

        <section className="py-12 sm:py-24">
           <div className="glass-card p-10 sm:p-20 relative overflow-hidden bg-accent/5 border-white/5 text-center px-6">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-accent/10 rounded-full blur-[80px]" />
              <ShieldCheck size={40} className="sm:size-[48px] text-accent mx-auto mb-8 relative z-10" />
              <h2 className="text-3xl sm:text-4xl font-black mb-6 italic relative z-10">Ready to see the full architecture?</h2>
              <p className="text-sm sm:text-base text-slate-400 font-medium max-w-xl mx-auto mb-12 leading-relaxed relative z-10">
                We'll walk you through our system blueprints and show you exactly how we can automate your growth during a 15-minute demo call.
              </p>
              <Link to="/booking" className="premium-button bg-accent text-white font-black uppercase tracking-widest text-[10px] sm:text-xs px-10 sm:px-12 py-5 inline-flex items-center gap-3 relative z-10 shadow-2xl shadow-accent/20 hover:bg-accent-dark transition-all">
                Book System Demo <ArrowRight size={16} />
              </Link>
           </div>
        </section>
      </div>
    </PublicLayout>
  );
}

