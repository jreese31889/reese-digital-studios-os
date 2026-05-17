import { motion } from 'motion/react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Process() {
  const steps = [
    {
      number: "01",
      title: "Strategy Call",
      description: "We analyze your current lead flow, identify bottlenecks, and map out your custom automation plan.",
      icon: "📞"
    },
    {
      number: "02",
      title: "Build & Launch",
      description: "Our team builds your high-converting website, sets up your CRM, and activates your AI follow-up systems.",
      icon: "🚀"
    },
    {
      number: "03",
      title: "Scale & Optimize",
      description: "We monitor performance, optimize for conversions, and help you handle the influx of new qualified leads.",
      icon: "📈"
    }
  ];

  return (
    <section className="py-24 bg-slate-900 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <span className="text-blue-500 font-semibold tracking-wider uppercase text-sm mb-4 block">
            How It Works
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 font-display">
            Your Path to <span className="text-blue-500">Automated Growth</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            We've simplified the process so you can focus on running your business while we handle the digital heavy lifting.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-gradient-to-r from-blue-500/0 via-blue-500/30 to-blue-500/0 z-0"></div>

          {steps.map((step, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="relative z-10 bg-slate-950 border border-slate-800 rounded-3xl p-8 hover:border-blue-500/30 transition-colors group text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-3xl mb-6 mx-auto shadow-lg shadow-blue-900/10 group-hover:scale-110 transition-transform relative">
                {step.icon}
                <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center border-4 border-slate-950">
                  {step.number}
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-4 font-display">{step.title}</h3>
              <p className="text-slate-400 leading-relaxed mb-6">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link 
            to="/booking"
            className="inline-flex items-center gap-2 bg-white text-slate-950 px-8 py-4 rounded-full font-bold text-lg hover:bg-blue-50 transition-colors shadow-lg shadow-white/10"
          >
            Start Your Journey <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    </section>
  );
}
