import { Globe, Database, MessageSquare, Mail, Star, TrendingUp, Cpu, BarChart3, Shield } from 'lucide-react';
import { motion } from 'motion/react';

export default function ServicesPreview() {
  const services = [
    {
      icon: Cpu,
      title: "Core Intelligence Engines",
      description: "Custom-trained AI agents that handle your business strategy, lead triage, and execution workflows autonomously."
    },
    {
      icon: Database,
      title: "Self-Optimizing CRM",
      description: "An intelligent database that doesn't just store leads—it scores them and predicts lifetime value using machine learning."
    },
    {
      icon: MessageSquare,
      title: "Visionary Communications",
      description: "Multi-modal AI that communicates via voice, SMS, and chat to qualify prospects with human-level nuance."
    },
    {
      icon: BarChart3,
      title: "Autonomous Outreach",
      description: "Scale your revenue without scaling your team. Our systems execute cold outbound and follow-up at enterprise volume."
    },
    {
      icon: Shield,
      title: "Enterprise Infrastructure",
      description: "Bank-level encryption and private data silos ensure your business intelligence remains your competitive advantage."
    },
    {
      icon: globe,
      title: "High-Response Platforms",
      description: "Performance-tuned landing pages and web apps built for one thing: converting high-intent traffic into revenue."
    }
  ];

  // Fix typo in icon name if needed, but 'globe' should be 'Globe'
  const servicesFixed = services.map(s => ({
    ...s,
    icon: s.title === "High-Response Platforms" ? Globe : s.icon
  }));

  return (
    <section id="services" className="py-32 bg-slate-950 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-accent/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col items-center text-center mb-24">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/50 text-[10px] font-black uppercase tracking-[0.2em] mb-8"
          >
            The RDS OS Infrastructure
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black text-white mb-8 tracking-tighter"
          >
            Capabilities Built for <br />
            <span className="text-gradient">Hyper-Scale.</span>
          </motion.h2>
          <p className="text-slate-400 text-xl max-w-3xl mx-auto leading-relaxed font-medium">
            We don't just build websites. We deploy end-to-end intelligence systems that capture, nurture, and close revenue with zero manual intervention.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {servicesFixed.map((service, index) => (
            <motion.div 
              key={index} 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="p-12 rounded-[3.5rem] bg-slate-900/30 backdrop-blur-xl border border-white/5 hover:border-accent/40 transition-all group relative overflow-hidden flex flex-col h-full"
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-accent/10 transition-colors" />
              
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-10 group-hover:bg-accent group-hover:text-white transition-all shadow-xl group-hover:scale-110">
                <service.icon className="group-hover:text-white transition-colors" size={32} />
              </div>
              <h3 className="text-2xl font-black text-white mb-5 tracking-tight group-hover:text-accent transition-colors">{service.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed font-medium group-hover:text-slate-300 transition-colors flex-1">{service.description}</p>
              
              <div className="mt-10 pt-8 border-t border-white/5 opacity-0 group-hover:opacity-100 transition-opacity">
                 <div className="flex items-center gap-2 text-[10px] font-black text-accent uppercase tracking-widest">
                    <span>Explore Module</span>
                    <ArrowRight className="w-4 h-4" />
                 </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { ArrowRight, Globe as globe } from 'lucide-react';
