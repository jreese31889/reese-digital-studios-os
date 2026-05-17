import { PhoneOff, Globe, Database, MessageSquareOff, StarOff, Clock } from 'lucide-react';

export default function Problem() {
  const painPoints = [
    {
      icon: Clock,
      title: "Slow Response Times",
      description: "Leads go cold in minutes. If you don't respond fast, your competitors will."
    },
    {
      icon: PhoneOff,
      title: "Missed Calls",
      description: "Every missed call is a missed estimate. You can't afford to leave money on the table."
    },
    {
      icon: Globe,
      title: "Outdated Websites",
      description: "A weak website kills trust. Homeowners want to see a professional, modern presence."
    },
    {
      icon: Database,
      title: "Disorganized Leads",
      description: "Sticky notes and spreadsheets don't scale. You need a centralized CRM system."
    },
    {
      icon: MessageSquareOff,
      title: "Manual Follow-Up",
      description: "Chasing leads manually is exhausting and inconsistent. Automation does the heavy lifting."
    },
    {
      icon: StarOff,
      title: "Low Review Volume",
      description: "Without a steady stream of 5-star reviews, you're losing the trust battle locally."
    }
  ];

  return (
    <section className="py-24 bg-slate-900/50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 font-display tracking-tight leading-tight">
              Speed to Lead Is <br />
              <span className="text-blue-500">Everything</span> in Roofing.
            </h2>
            <div className="space-y-6 text-slate-400 text-lg leading-relaxed">
              <p>
                Most roofing companies do not lose jobs because they do bad work. They lose jobs because their follow-up is too slow, their website is too weak, or their lead process is disorganized.
              </p>
              <p>
                When a homeowner needs a roof repair, roof replacement, or storm damage inspection, the first company that responds usually has the advantage.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {painPoints.map((point, index) => (
              <div 
                key={index} 
                className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <point.icon className="text-blue-500" size={24} />
                </div>
                <h3 className="text-white font-bold mb-2">{point.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{point.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
