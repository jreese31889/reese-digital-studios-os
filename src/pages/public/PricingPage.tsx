import PublicLayout from '../../components/layout/PublicLayout';
import { motion } from 'motion/react';
import { Check, ArrowRight, ShieldCheck, Zap, Sparkles, Building2, Rocket, Crown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export default function PricingPage() {
  const plans = [
    {
      name: 'Starter',
      icon: Rocket,
      setup: 500,
      monthly: 499,
      desc: 'Essential AI infrastructure for emerging roofing crews.',
      features: [
        'AI Lead Capture Form',
        'Basic CRM Implementation',
        'Google Review Automation',
        'Consolidated Inbox (SMS/FB/G)',
        'Local SEO Core Setup'
      ],
      cta: 'Get Started'
    },
    {
      name: 'Growth',
      icon: Crown,
      setup: 1500,
      monthly: 1299,
      popular: true,
      desc: 'The complete AI operating system for high-volume teams.',
      features: [
        'Everything in Starter',
        'AI Chat Sales Agent (24/7)',
        'Automated Appraisal Booking',
        'Instant Follow-Up Sequences',
        'Live Growth Dashboard',
        'Advanced CRM Pipeline Ops'
      ],
      cta: 'Book Demo'
    },
    {
      name: 'Premium',
      icon: Building2,
      setup: 'Custom',
      monthly: 'Custom',
      desc: 'Enterprise systems for multi-location roofing giants.',
      features: [
        'Everything in Growth',
        'Full Multi-Location Support',
        'Custom Dedicated AI Training',
        'Advanced API Integrations',
        'Premium Onboarding Support',
        'Quarterly Growth Strategy'
      ],
      cta: 'Book Strategy Call'
    }
  ];

  return (
    <PublicLayout>
      <div className="py-20 sm:py-32 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16 sm:mb-24 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/20 bg-accent/5 mb-6 sm:mb-8"
          >
            <Sparkles size={14} className="text-accent" />
            <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-accent">Transparent Performance Pricing</span>
          </motion.div>
          <h1 className="text-4xl sm:text-7xl font-black mb-6 sm:mb-8 italic leading-tight">Invest in Your <br/> <span className="text-accent">Growth Engine.</span></h1>
          <p className="text-base sm:text-xl text-slate-400 font-medium leading-relaxed px-4">
            Scalable systems designed to pay for themselves by capturing more jobs with less manual labor.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch mb-20 sm:mb-24">
          {plans.map((p, i) => (
            <motion.div 
              key={p.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "glass-card p-8 sm:p-10 relative flex flex-col transition-all duration-500",
                p.popular ? "border-accent ring-1 ring-accent/30 shadow-[0_30px_60px_rgba(0,163,255,0.15)] md:scale-105 z-10" : "hover:border-white/20"
              )}
            >
              {p.popular && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-accent text-white px-6 py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-widest shadow-xl whitespace-nowrap">
                  Most Popular
                </div>
              )}

              <div className="mb-8 sm:mb-10 text-center sm:text-left">
                 <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6 mx-auto sm:mx-0">
                    <p.icon className="text-accent" size={24} />
                 </div>
                 <h3 className="text-2xl sm:text-3xl font-black text-white mb-2 italic">{p.name}</h3>
                 <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed min-h-[40px]">{p.desc}</p>
              </div>

              <div className="mb-8 sm:mb-10 text-center sm:text-left">
                 <div className="flex items-baseline justify-center sm:justify-start gap-2 mb-4">
                    <span className="text-4xl sm:text-5xl font-black text-white">{typeof p.monthly === 'number' ? `$${p.monthly}` : p.monthly}</span>
                    {typeof p.monthly === 'number' && <span className="text-slate-500 font-black text-xs sm:text-sm uppercase tracking-widest">/mo</span>}
                 </div>
                 <div className="flex items-center justify-center sm:justify-start gap-2 p-3 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500">Setup Fee</span>
                    <span className="text-xs sm:text-sm font-black text-accent">{typeof p.setup === 'number' ? `$${p.setup}` : p.setup}</span>
                 </div>
              </div>

              <div className="space-y-4 mb-10 sm:mb-12 flex-1">
                 {p.features.map(f => (
                   <div key={f} className="flex gap-3 text-xs sm:text-sm text-slate-400 font-bold leading-tight">
                      <Check size={18} className="text-accent shrink-0" />
                      {f}
                   </div>
                 ))}
              </div>

              <Link 
                to="/booking"
                className={cn(
                  "w-full py-4 sm:py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-xs transition-all flex items-center justify-center gap-2",
                  p.popular ? "bg-accent text-white shadow-[0_10px_30px_rgba(0,163,255,0.3)] hover:bg-accent-dark" : "bg-white/5 border border-white/10 text-white hover:bg-white/10"
                )}
              >
                {p.cta}
                <ArrowRight size={14} />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Trust Messaging */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto">
           <motion.div 
             initial={{ opacity: 0, x: -20 }}
             whileInView={{ opacity: 1, x: 0 }}
             className="glass-card p-8 sm:p-10 bg-emerald-500/5 border-emerald-500/10 flex flex-col sm:flex-row gap-6 sm:gap-8 items-center sm:items-start text-center sm:text-left"
           >
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="text-emerald-500" size={28} />
              </div>
              <div>
                 <h4 className="text-lg sm:text-xl font-black mb-3 italic">Transparent Billing</h4>
                 <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                   Setup fees are paid upfront to secure implementation. Your monthly fee only begins **after** your custom system is live.
                 </p>
              </div>
           </motion.div>
           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             whileInView={{ opacity: 1, x: 0 }}
             className="glass-card p-8 sm:p-10 bg-accent/5 border-accent/10 flex flex-col sm:flex-row gap-6 sm:gap-8 items-center sm:items-start text-center sm:text-left"
           >
              <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                <Zap className="text-accent" size={28} />
              </div>
              <div>
                 <h4 className="text-lg sm:text-xl font-black mb-3 italic">Afterpay Available</h4>
                 <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                   Launch your growth system without the upfront weight. Split implementation fees into 4 interest-free payments using Afterpay.
                 </p>
              </div>
           </motion.div>
        </div>
      </div>
    </PublicLayout>
  );
}

