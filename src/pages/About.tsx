import { CheckCircle2, MapPin, Users, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CTASection from '../components/CTASection';
import SEO from '../components/SEO';
import { useSettings } from '../context/SettingsContext';

export default function About() {
  const { settings } = useSettings();

  const values = [
    {
      icon: MapPin,
      title: "Local Understanding",
      description: "We're based in York, PA. We understand the local market, the competition, and what homeowners in our area are looking for."
    },
    {
      icon: Zap,
      title: "Systems-First Approach",
      description: "We don't just build websites. We build systems. We focus on the entire customer journey, from lead capture to final review."
    },
    {
      icon: Users,
      title: "Long-Term Partnerships",
      description: "We're not interested in one-off projects. We want to build long-term partnerships with roofing companies that want to grow."
    }
  ];

  return (
    <div className="bg-slate-950 min-h-screen">
      <SEO title="About Us | Reese Digital Studios" />
      <Navbar />
      
      <main className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-6">
              Our Story
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 font-display tracking-tight">
              About <br />
              <span className="text-blue-500">{settings.agency_name}.</span>
            </h1>
            <p className="text-slate-400 text-xl max-w-3xl mx-auto leading-relaxed">
              York-based, Black-owned, and family-operated. We build premium growth systems for roofing companies.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center mb-32">
            <div className="relative">
              <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px]" />
              <div className="relative aspect-square rounded-[3rem] overflow-hidden border border-white/10">
                <img 
                  src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800" 
                  alt="Reese Digital Studios Team" 
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                <div className="absolute bottom-8 left-8 right-8 p-6 glass rounded-2xl">
                  <p className="text-white font-bold mb-1">York, PA Based</p>
                  <p className="text-slate-400 text-xs uppercase tracking-widest font-black">Serving the Mid-Atlantic Region</p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 font-display tracking-tight">Who We Are & Why We Exist</h2>
              <div className="space-y-6 text-slate-400 text-lg leading-relaxed">
                <p>
                  {settings.agency_name} was founded with a simple goal: to help local service businesses, specifically roofing companies, build stronger digital foundations.
                </p>
                <p>
                  We saw too many great roofing companies losing jobs because their websites were outdated, their follow-up was slow, or their lead process was disorganized.
                </p>
                <p>
                  We believe that modern marketing and AI automation shouldn't just be for massive corporations. Local businesses deserve the same tools and systems to compete and grow in their markets.
                </p>
                <p>
                  As a Black-owned, family-operated agency based in York, PA, we bring a unique perspective and a deep commitment to the success of our local business community.
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-32">
            {values.map((value, index) => (
              <div key={index} className="p-10 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all group">
                <div className="w-14 h-14 rounded-2xl bg-blue-600/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <value.icon className="text-blue-500" size={28} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4 font-display tracking-tight">{value.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>

          <div className="bg-slate-900/50 rounded-[3rem] p-12 md:p-20 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 max-w-3xl">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 font-display tracking-tight">Our Commitment to You</h2>
              <div className="space-y-6 text-slate-400 text-lg leading-relaxed mb-10">
                <p>
                  When you partner with Reese Digital Studios, you're not just hiring a web designer. You're hiring a growth partner. We're committed to the long-term success of your roofing business.
                </p>
                <p>
                  We focus on outcomes, not just outputs. We measure our success by the number of booked estimates, the speed of your follow-up, and the strength of your customer journey.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {['Results-Driven Strategy', 'Local Market Expertise', 'Modern AI Automation', 'Premium Design Standards'].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-white font-bold">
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
