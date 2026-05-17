import { Star } from 'lucide-react';

export default function CaseStudies() {
  const cases = [
    {
      company: "Susquehanna Shield Roofing",
      result: "Increased booked inspections by 38% in 60 days.",
      quote: "The automated follow-up system Reese Digital built for us paid for itself in the first week. We stopped missing calls and started closing more deals.",
      stars: 5
    },
    {
      company: "York HVAC Pros",
      result: "Recovered $12k in lost leads in one month.",
      quote: "I didn't realize how many leads we were losing until we turned on the AI chat. It answers customers at 2 AM and books them for the morning.",
      stars: 5
    },
    {
      company: "Elite Plumbing Services",
      result: "Doubled Google Reviews in 3 months.",
      quote: "Professional, fast, and they actually understand the home service industry. The review automation alone is worth the monthly fee.",
      stars: 5
    }
  ];

  return (
    <section id="case-studies" className="py-24 bg-slate-900">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Real Results for Local Pros</h2>
          <p className="text-slate-400">Don't just take our word for it.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {cases.map((item, index) => (
            <div key={index} className="bg-slate-950 p-8 rounded-2xl border border-slate-800">
              <div className="flex gap-1 mb-4">
                {[...Array(item.stars)].map((_, i) => (
                  <Star key={i} className="fill-yellow-500 text-yellow-500" size={16} />
                ))}
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{item.company}</h3>
              <p className="text-blue-400 font-semibold mb-4">{item.result}</p>
              <p className="text-slate-400 italic text-sm leading-relaxed">"{item.quote}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
