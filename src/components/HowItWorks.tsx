import { PhoneCall, Rocket, TrendingUp } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      icon: PhoneCall,
      title: "Strategy Call",
      description: "We learn about your roofing business, service area, goals, and current problems."
    },
    {
      icon: Rocket,
      title: "Build & Launch",
      description: "We build your website, CRM setup, follow-up system, and supporting automation."
    },
    {
      icon: TrendingUp,
      title: "Scale & Optimize",
      description: "We improve performance, tighten the system, and help you create a stronger customer journey."
    }
  ];

  return (
    <section className="py-24 bg-slate-900/50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 font-display tracking-tight leading-tight">
            Simple Process. <br />
            <span className="text-blue-500">Real Results.</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            We've streamlined our process to get your roofing growth system up and running as quickly as possible.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12 relative">
          {/* Connecting Line */}
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-blue-500/0 -translate-y-1/2 pointer-events-none" />

          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center relative z-10 group">
              <div className="w-20 h-20 rounded-full bg-blue-600/10 border border-blue-500/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-[0_0_30px_rgba(37,99,235,0.1)]">
                <step.icon className="text-blue-500" size={32} />
              </div>
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-slate-950 border border-blue-500/30 flex items-center justify-center text-blue-500 text-sm font-black font-mono">
                0{index + 1}
              </div>
              <h3 className="text-2xl font-bold text-white mb-4 font-display tracking-tight">{step.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed max-w-xs mx-auto">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
