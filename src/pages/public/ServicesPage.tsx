import PublicLayout from '../../components/layout/PublicLayout';
import { motion } from 'motion/react';
import { 
  Bot, 
  Code2, 
  Search, 
  MessageSquare, 
  Zap, 
  BarChart, 
  Layout, 
  Clock, 
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Star,
  Target
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ServicesPage() {
  const services = [
    { 
      name: 'AI Chat Automation', 
      icon: Bot, 
      desc: 'Qualify homeowners 24/7 with an AI sales agent that never sleeps.',
      benefit: 'Book appraisals without human intervention.',
      outcome: 'Stop losing leads to late-night competitors.'
    },
    { 
      name: 'CRM Systems', 
      icon: Layout, 
      desc: 'A unified operating system built specifically for roofing workflows.',
      benefit: 'Total visibility into your sales pipeline.',
      outcome: 'Organized teams close 40% more jobs.'
    },
    { 
      name: 'AI Lead Capture', 
      icon: Target, 
      desc: 'Intelligent forms that identify high-intent homeowners.',
      benefit: 'Prioritize your sales team on the best jobs.',
      outcome: 'Higher quality leads, less wasted time.'
    },
    { 
      name: 'AI Follow-Up', 
      icon: Zap, 
      desc: 'Instant speed-to-lead with automated SMS and Email.',
      benefit: 'Respond to every inquiry in under 30 seconds.',
      outcome: '80% of sales are made in the first 5 mins.'
    },
    { 
      name: 'Website Systems', 
      icon: Code2, 
      desc: 'Conversion-focused digital storefronts for roofing companies.',
      benefit: 'Optimized for mobile and local SEO.',
      outcome: 'A website that actually pays for itself.'
    },
    { 
      name: 'Booking Systems', 
      icon: Smartphone, 
      desc: 'Seamless demo and appraisal scheduling automation.',
      benefit: 'Direct calendar integration for field teams.',
      outcome: 'Eliminate scheduling back-and-forth forever.'
    },
    { 
      name: 'Review Systems', 
      icon: Star, 
      desc: 'Automatic review collection after every completed roof.',
      benefit: 'Build a fortress of 5-star Google social proof.',
      outcome: 'Higher local search rankings and trust.'
    },
    { 
      name: 'Reporting Dashboards', 
      icon: BarChart, 
      desc: 'Live tracking of your ROI, lead costs, and revenue.',
      benefit: 'Data-driven decisions for your business.',
      outcome: 'Know exactly where every marketing dollar goes.'
    },
  ];

  return (
    <PublicLayout>
      <div className="py-20 sm:py-32 px-4 sm:px-6 max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto mb-16 sm:mb-24 px-4"
        >
          <h1 className="text-4xl sm:text-7xl font-black mb-6 sm:mb-8 leading-tight italic">Specialized AI for <br/> <span className="text-accent">Roofing Scale.</span></h1>
          <p className="text-base sm:text-xl text-slate-400 font-medium leading-relaxed">
            We don't build generic marketing. We build the operating system that automates the survival and growth of your roofing enterprise.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {services.map((s, i) => (
            <motion.div 
              key={s.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              viewport={{ once: true }}
              className="glass-card p-6 sm:p-10 group relative overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-start">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0 group-hover:bg-accent group-hover:text-white transition-all duration-500 border border-white/5">
                  <s.icon size={28} className="text-accent group-hover:text-white transition-colors sm:size-8" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-2xl sm:text-3xl font-black mb-3 sm:mb-4 group-hover:text-accent transition-colors italic truncate">{s.name}</h3>
                  <p className="text-sm sm:text-base text-slate-400 font-medium leading-relaxed mb-8">{s.desc}</p>
                  
                  <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/5">
                    <div>
                      <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Benefit</span>
                      <p className="text-[11px] sm:text-sm font-bold text-white leading-tight">{s.benefit}</p>
                    </div>
                    <div>
                      <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-2">Outcome</span>
                      <p className="text-[11px] sm:text-sm font-bold text-emerald-500 leading-tight">{s.outcome}</p>
                    </div>
                  </div>
                  
                  <Link 
                    to="/booking"
                    className="mt-8 inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-widest text-accent hover:text-white transition-colors group/link"
                  >
                    Learn more <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <section className="py-20 sm:py-32 px-4 sm:px-6 border-t border-white/5">
         <div className="max-w-4xl mx-auto glass-card p-10 sm:p-20 text-center relative overflow-hidden bg-accent/5">
            <ShieldCheck size={40} className="sm:size-[48px] text-accent mx-auto mb-6" />
            <h2 className="text-3xl sm:text-4xl font-black mb-6 italic">Ready to Automate?</h2>
            <p className="text-slate-400 font-medium mb-10 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">Schedule a personalized demo to see how these systems fit into your specific workflow and territory.</p>
            <Link to="/booking" className="premium-button-primary !px-12 w-full sm:w-auto py-4 sm:py-5 uppercase tracking-widest text-xs">Book Your Demo</Link>
         </div>
      </section>
    </PublicLayout>
  );
}

