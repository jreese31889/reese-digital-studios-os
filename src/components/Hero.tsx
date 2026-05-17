import { ArrowRight, CheckCircle2, Zap, Sparkles, Star, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section id="hero" className="relative min-h-screen flex items-center pt-24 pb-20 md:pt-36 overflow-hidden bg-slate-950">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[150px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/5 rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-white/[0.03] rounded-full" />
        
        {/* Subtle Grid overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] brightness-75 contrast-150 pointer-events-none mix-blend-overlay"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
        <div className="flex flex-col items-center text-center max-w-5xl mx-auto">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/80 text-[10px] font-black uppercase tracking-[0.2em] mb-8 shadow-2xl backdrop-blur-md"
          >
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
            </span>
            Reese Digital Studios Intelligence OS
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-6xl md:text-8xl lg:text-9xl font-black text-white leading-[0.95] mb-10 tracking-tighter"
          >
            Build. Scale. <br />
            <span className="text-gradient">Automate.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl md:text-3xl text-slate-400 mb-14 max-w-3xl leading-snug font-medium"
          >
            Deploy high-performance AI systems that turn your service business into an autonomous growth engine.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto"
          >
            <Link 
              to="/booking"
              className="group relative h-16 px-12 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 overflow-hidden shadow-[0_0_40px_rgba(var(--accent-rgb),0.3)] bg-white text-black hover:scale-105 active:scale-95"
            >
              <span className="relative z-10">Start Your Build</span>
              <ArrowRight size={22} className="relative z-10 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              to="/services"
              className="h-16 px-12 rounded-2xl font-black text-lg transition-all border border-white/20 text-white hover:bg-white/5 flex items-center justify-center backdrop-blur-md hover:border-white/40 active:scale-95"
            >
              The System
            </Link>
          </motion.div>

          {/* Trust Assets */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="mt-28 w-full border-t border-white/5 pt-12 flex flex-col md:flex-row items-center justify-between gap-12 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all cursor-default"
          >
            <div className="flex flex-col items-center md:items-start gap-4">
               <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-accent" />
                  <span className="text-xs font-black text-white uppercase tracking-widest">Enterprise Security</span>
               </div>
               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">BANK-LEVEL ENCRYPTION FOR LOCAL SERVICE DATA</p>
            </div>
            
            <div className="flex items-center gap-12 overflow-hidden">
               {['York', 'Harrisburg', 'Lancaster', 'Reading'].map(city => (
                  <span key={city} className="text-sm font-black text-slate-500 uppercase tracking-[0.4em]">{city}</span>
               ))}
            </div>

            <div className="flex flex-col items-center md:items-end gap-2">
               <div className="flex gap-1 text-amber-500">
                  <Star className="w-4 h-4 fill-amber-500" />
                  <Star className="w-4 h-4 fill-amber-500" />
                  <Star className="w-4 h-4 fill-amber-500" />
                  <Star className="w-4 h-4 fill-amber-500" />
                  <Star className="w-4 h-4 fill-amber-500" />
               </div>
               <p className="text-[10px] text-slate-500 font-bold uppercase">98% Lead Quality Increase</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
