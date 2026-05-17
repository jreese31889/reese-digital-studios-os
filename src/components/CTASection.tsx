import { Zap } from 'lucide-react';
import LeadForm from './public/LeadForm';

export default function CTASection() {
  return (
    <section className="py-32 bg-slate-950 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-accent/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-black uppercase tracking-[0.3em] mb-10 italic">
              <Zap size={14} className="animate-pulse" />
              Final Scaling Protocol
            </div>
            
            <h2 className="text-6xl md:text-8xl font-black text-white mb-10 tracking-tighter leading-[0.9] italic">
              Stop Losing <br />
              <span className="text-white drop-shadow-[0_0_40px_rgba(var(--accent-rgb),0.4)]">Market Share.</span>
            </h2>
            
            <p className="text-slate-400 text-xl md:text-2xl mb-12 leading-relaxed font-medium">
              Every hour your lead sits uncontacted is revenue leaking out of your business. Deploy the RDS system and capture every opportunity automatically.
            </p>

            <div className="grid sm:grid-cols-2 gap-8 pt-8 border-t border-white/5">
               <div className="space-y-4">
                  <h4 className="text-white font-black uppercase tracking-[0.1em] text-sm italic">Production Ready</h4>
                  <p className="text-slate-500 text-xs font-bold leading-relaxed">Full system deployment in 14 days or less. Real results, zero fluff.</p>
               </div>
               <div className="space-y-4">
                  <h4 className="text-white font-black uppercase tracking-[0.1em] text-sm italic">Always Active</h4>
                  <p className="text-slate-500 text-xs font-bold leading-relaxed">Your business never sleeps. Our AI agents handle the middle of the night leads.</p>
               </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-accent to-blue-500 rounded-[3rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <LeadForm 
              source="homepage" 
              className="relative"
              title="Scale Your Revenue"
              subtitle="Initialize the growth protocol for your local service business today."
            />
          </div>
        </div>
      </div>
    </section>
  );
}
