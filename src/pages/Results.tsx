import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Testimonials from '../components/Testimonials';
import CTASection from '../components/CTASection';
import SEO from '../components/SEO';
import { Star, Quote, TrendingUp, CheckCircle2 } from 'lucide-react';

export default function Results() {
  const caseStudies = [
    {
      title: "Miller Roofing & Siding",
      metric: "2x Booked Estimates",
      description: "We implemented a high-converting website, CRM setup, and AI follow-up system. The result was a 100% increase in booked estimates within 90 days.",
      tags: ["Website", "CRM", "AI Follow-Up"]
    },
    {
      title: "Thompson Home Services",
      metric: "80% Faster Follow-Up",
      description: "By automating lead capture and initial response, we reduced their response time from hours to seconds, leading to a significant boost in conversion rates.",
      tags: ["AI Chat", "SMS Automation"]
    },
    {
      title: "Rodriguez Roofing Systems",
      metric: "50+ New 5-Star Reviews",
      description: "Our automated review generation system helped them collect over 50 new 5-star reviews in just 6 months, boosting their local SEO and trust.",
      tags: ["Review Automation", "Local SEO"]
    }
  ];

  return (
    <div className="bg-slate-950 min-h-screen">
      <SEO title="Results & Reviews | Reese Digital Studios" />
      <Navbar />
      
      <main className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-6">
              Our Impact
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 font-display tracking-tight">
              Real Results for <br />
              <span className="text-blue-500">Roofing Companies.</span>
            </h1>
            <p className="text-slate-400 text-xl max-w-3xl mx-auto leading-relaxed">
              We focus on the metrics that matter: booked estimates, faster follow-up, and stronger customer trust.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-32">
            {caseStudies.map((study, index) => (
              <div key={index} className="p-10 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/10 transition-colors" />
                
                <div className="w-14 h-14 rounded-2xl bg-blue-600/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <TrendingUp className="text-blue-500" size={28} />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-2 font-display tracking-tight">{study.title}</h3>
                <p className="text-blue-500 font-black text-xl mb-6 font-mono tracking-tighter">{study.metric}</p>
                
                <p className="text-slate-400 text-sm leading-relaxed mb-8">
                  {study.description}
                </p>
                
                <div className="flex flex-wrap gap-2">
                  {study.tags.map((tag, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <Testimonials />

          <div className="mt-32 bg-slate-900/50 rounded-[3rem] p-12 md:p-20 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 max-w-3xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 font-display tracking-tight">Why Results Matter</h2>
              <div className="space-y-6 text-slate-400 text-lg leading-relaxed mb-10">
                <p>
                  In the roofing business, your reputation is everything. But a great reputation doesn't just happen—it's built through consistent systems, fast follow-up, and organized growth.
                </p>
                <p>
                  Our work is designed to help you build that reputation automatically. We focus on the systems that help you feel more organized, more modern, and more prepared to convert leads into customers.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-6 justify-center">
                {['Faster Speed to Lead', 'Stronger Local Trust', 'More Booked Estimates', 'Organized Growth Systems'].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-white font-bold justify-center">
                    <CheckCircle2 size={20} className="text-blue-500" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <CTASection />
      <Footer />
    </div>
  );
}
