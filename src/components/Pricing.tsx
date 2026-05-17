import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Pricing() {
  const plans = [
    {
      id: 'starter',
      name: "Starter",
      setup: "$500",
      monthly: "$350",
      features: [
        "lead-focused roofing website",
        "CRM setup",
        "basic lead capture",
        "foundational automation"
      ],
      highlight: false
    },
    {
      id: 'growth',
      name: "Growth",
      setup: "$1,000",
      monthly: "$450",
      features: [
        "roofing website",
        "CRM",
        "AI chat",
        "SMS follow-up",
        "review automation",
        "stronger estimate booking flow"
      ],
      highlight: true,
      badge: "Most Popular"
    },
    {
      id: 'authority',
      name: "Authority",
      setup: "$1,500",
      monthly: "$550",
      features: [
        "full roofing growth system",
        "premium support",
        "advanced automation",
        "deeper optimization",
        "higher-touch management"
      ],
      highlight: false
    }
  ];

  return (
    <section id="pricing" className="py-24 bg-slate-950 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-4xl bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6 font-display tracking-tight">Simple, Transparent Pricing</h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">Invest in a system that pays for itself. No hidden fees, just growth.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
          {plans.map((plan, index) => (
            <div 
              key={index} 
              className={`relative flex flex-col p-10 rounded-[2.5rem] border transition-all duration-500 hover:translate-y-[-8px] ${
                plan.highlight 
                  ? 'bg-slate-900/80 backdrop-blur-xl border-blue-500 shadow-[0_20px_50px_rgba(37,99,235,0.15)] z-10' 
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.2em] shadow-xl">
                  {plan.badge}
                </div>
              )}

              <div className="mb-10">
                <h3 className="text-2xl font-bold text-white mb-4 font-display tracking-tight">{plan.name}</h3>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-5xl font-black text-white font-mono tracking-tighter">{plan.monthly}</span>
                  <span className="text-slate-500 font-bold">/mo</span>
                </div>
                <p className="text-slate-400 text-sm font-medium">
                  + {plan.setup} setup fee
                </p>
                <div className="mt-4 text-[10px] text-blue-400 font-black uppercase tracking-widest bg-blue-500/10 inline-block px-3 py-1.5 rounded-lg border border-blue-500/20">
                  Afterpay available for setup fee
                </div>
              </div>

              <div className="flex-grow space-y-5 mb-10">
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="text-blue-500" size={12} strokeWidth={4} />
                    </div>
                    <span className="text-slate-300 text-sm font-medium leading-tight">{feature}</span>
                  </div>
                ))}
              </div>

              <Link 
                to={`/booking?plan=${encodeURIComponent(plan.name)}`}
                className={`group relative block w-full py-5 rounded-2xl font-black text-center transition-all overflow-hidden mb-3 ${
                  plan.highlight 
                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/40' 
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Book Strategy Call
                </span>
                {plan.highlight && (
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </Link>

              <Link 
                to={`/checkout?plan=${plan.id}`}
                className="w-full py-4 rounded-2xl font-bold text-center transition-all border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white text-sm"
              >
                Buy Now & Skip Call
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-16 max-w-2xl mx-auto bg-white/5 border border-white/10 p-8 rounded-[2rem] text-center">
          <h4 className="text-white font-bold mb-4">Payment Terms</h4>
          <div className="space-y-2 text-slate-400 text-sm">
            <p>All setup fees are paid upfront before work begins.</p>
            <p>Clients can pay in full or use Afterpay if eligible.</p>
            <p>Monthly service begins after launch.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
