import PublicLayout from '../../components/layout/PublicLayout';
import { motion } from 'motion/react';
import { Sparkles, Heart, Quote, ShieldCheck, Target, Zap } from 'lucide-react';

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="py-20 sm:py-32 px-4 sm:px-6 max-w-7xl mx-auto space-y-24 sm:space-y-40">
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 sm:gap-20 items-center">
           <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-center lg:text-left"
           >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/20 bg-accent/5 mb-6 sm:mb-8">
                 <Target className="w-4 h-4 text-accent" />
                 <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-accent">The Mission</span>
              </div>
              <h1 className="text-4xl sm:text-7xl font-black mb-8 sm:mb-10 leading-[1.05] italic">Founder Led. <br className="hidden sm:block" /> <span className="text-accent font-medium">Systems Built.</span></h1>
              <div className="space-y-6 sm:space-y-8 text-base sm:text-xl text-slate-400 leading-relaxed font-medium px-4 sm:px-0">
                <p>
                  Juwan Reese founded Reese Digital Studios with a singular vision: to bring enterprise-grade AI automation to the roofing industry.
                </p>
                <p>
                  Based in York City, Pennsylvania, we are a family-first agency. We build these systems to deliver high-performance growth for our clients.
                </p>
              </div>
           </motion.div>
           <div className="relative px-4 sm:px-0">
              <div className="aspect-[4/5] rounded-[2.5rem] sm:rounded-[4rem] bg-slate-900 overflow-hidden border border-white/5 relative group">
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                 <div className="absolute inset-0 flex items-center justify-center italic text-slate-800 font-serif text-2xl sm:text-3xl">
                    [Founder Portrait]
                 </div>
                 <div className="absolute bottom-10 left-10 right-10 sm:bottom-12 sm:left-12 sm:right-12">
                   <p className="text-xl sm:text-2xl font-black text-white italic tracking-tight mb-2">Juwan Reese</p>
                   <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-accent">Founder & Head of Systems</p>
                 </div>
              </div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="absolute -bottom-8 -left-8 sm:-bottom-12 sm:-left-12 glass-card p-8 sm:p-10 max-w-xs hidden md:block border-accent/20 bg-slate-950/80 backdrop-blur-xl"
              >
                 <Quote className="w-8 h-8 text-accent mb-6" />
                 <p className="font-black text-white text-base sm:text-lg italic leading-snug">"We don't build projects. We build the architecture for the long term."</p>
              </motion.div>
           </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
           {[
             { icon: Heart, title: 'Family First', desc: 'Every decision we make is driven by the desire to build security for our families and yours.' },
             { icon: ShieldCheck, title: 'York Rooted', desc: 'Proudly operating out of Pennsylvania, serving contractors across the nation.' },
             { icon: Zap, title: 'System Obsessed', desc: 'We believe that perfect systems create perfect freedom for business owners.' }
           ].map((i, idx) => (
             <motion.div 
               key={idx}
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               transition={{ delay: idx * 0.1 }}
               className="glass-card p-10 sm:p-12 text-center group hover:border-accent/30 transition-all"
             >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center mx-auto mb-8 group-hover:bg-accent group-hover:text-white transition-all">
                   <i.icon size={28} className="text-slate-400 group-hover:text-white" />
                </div>
                <h4 className="text-xl sm:text-2xl font-black text-white mb-4 italic uppercase tracking-tight">{i.title}</h4>
                <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed px-2">{i.desc}</p>
             </motion.div>
           ))}
        </section>

        <section className="glass-card p-10 sm:p-24 text-center bg-accent/5 border-white/5 overflow-hidden relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] sm:w-[1000px] h-[300px] bg-accent/10 blur-[80px] sm:blur-[120px] rounded-full" />
            <h2 className="text-3xl sm:text-6xl font-black mb-8 tracking-tight relative z-10 italic">Purpose-Driven Growth.</h2>
            <p className="text-base sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium relative z-10 px-4">
              Reese Digital Studios remains a mission-led enterprise. 
              We serve our community by empowering the roofing businesses that keep America covered.
            </p>
        </section>
      </div>
    </PublicLayout>
  );
}

