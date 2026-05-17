import { motion } from 'motion/react';
import { 
  ArrowRight, 
  Bot, 
  Zap, 
  BarChart, 
  MessageSquare, 
  Users, 
  Shield,
  CheckCircle2,
  PieChart,
  Target,
  Layout,
  Star,
  Plus,
  ChevronRight,
  ShieldCheck,
  MousePointer2,
  Clock,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';

const StatCard = ({ label, value, color }: { label: string, value: string, color: string }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    whileHover={{ y: -5 }}
    className="glass-card p-4 flex flex-col gap-1 min-w-[140px]"
  >
    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{label}</span>
    <span className={`text-2xl font-black ${color}`}>{value}</span>
  </motion.div>
);

const FeaturesGrid = () => {
  const features = [
    { title: 'AI Lead Capture', desc: 'Instantly capture every roofing lead with smart AI forms.', icon: MousePointer2 },
    { title: 'CRM Pipeline', desc: 'Manage your entire sales flow in a unified dashboard.', icon: Layout },
    { title: 'AI Follow-Up', desc: 'Automated SMS and email sequences that close jobs.', icon: Zap },
    { title: 'Booking Automation', desc: 'Roofing demo calls scheduled while you sleep.', icon: Clock },
    { title: 'Review Management', desc: 'Collect 5-star reviews on autopilot after every project.', icon: Star },
    { title: 'Website Systems', desc: 'High-converting websites built for roofing success.', icon: Target },
    { title: 'AI Chat', desc: 'A 24/7 sales agent that qualifies leads on your site.', icon: MessageSquare },
    { title: 'Reporting Dashboard', desc: 'Track your ROI and pipeline health in real-time.', icon: PieChart },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      {features.map((f, i) => (
        <motion.div 
          key={i}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          viewport={{ once: true }}
          className="glass-card p-5 md:p-6 group hover:translate-y-[-4px]"
        >
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 md:mb-6 group-hover:bg-accent group-hover:text-white transition-all">
            <f.icon size={20} className="text-accent group-hover:text-white transition-colors md:w-6 md:h-6" />
          </div>
          <h3 className="text-base md:text-lg font-bold mb-2 md:mb-3 tracking-tight">{f.title}</h3>
          <p className="text-slate-500 text-xs md:text-sm leading-relaxed">{f.desc}</p>
        </motion.div>
      ))}
    </div>
  );
};

export default function LandingPage() {
  return (
    <div className="bg-slate-950 min-h-screen text-slate-300 grid-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-12 sm:pt-40 sm:pb-32 px-4 sm:px-6 overflow-hidden">
        {/* Animated Glows */}
        <div className="absolute top-20 right-[-10%] w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-accent/20 rounded-full blur-[80px] sm:blur-[140px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] sm:w-[600px] h-[400px] sm:h-[600px] bg-blue-600/10 rounded-full blur-[80px] sm:blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col items-center text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-6 sm:mb-10"
          >
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.25em] text-accent">Intelligent Roofing Growth</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-6 sm:mb-10 max-w-5xl leading-[1.05] tracking-tight translate-x-[-1px]"
          >
            AI Growth Systems for <br className="hidden sm:block" />
            <span className="text-gradient italic">Roofing Companies.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-sm sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 sm:mb-16 leading-relaxed font-medium px-4"
          >
            Capture more leads, automate follow-ups, and manage growth with modern AI-powered systems designed specifically for high-volume roofers.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mb-20 sm:mb-32 w-full sm:w-auto px-4"
          >
            <Link to="/booking" className="premium-button-primary sm:scale-110 !px-8 sm:!px-12 w-full sm:w-auto text-center justify-center py-4 sm:py-5">
              Book a Demo
              <ChevronRight size={20} />
            </Link>
            <Link to="/pricing" className="premium-button-secondary sm:scale-110 !px-8 sm:!px-12 w-full sm:w-auto text-center justify-center py-4 sm:py-5">
              See Pricing
            </Link>
          </motion.div>

          {/* Dashboard Preview Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="relative w-full max-w-5xl mx-auto px-4 sm:px-2"
          >
            <div className="absolute inset-0 bg-accent/20 blur-[60px] sm:blur-[100px] scale-90 opacity-50" />
            <div className="glass-card p-1.5 sm:p-3 rounded-[1.5rem] sm:rounded-[2.5rem] relative">
              <div className="bg-slate-950 rounded-[1.2rem] sm:rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl relative aspect-[4/3] sm:aspect-[16/10] md:aspect-[16/9]">
                {/* Mock Dashboard UI */}
                <div className="absolute inset-0 p-4 sm:p-10 flex flex-col">
                  {/* Dashboard Header */}
                  <div className="flex items-center justify-between mb-6 sm:mb-10 border-b border-white/5 pb-4 sm:pb-6">
                    <div className="flex items-center gap-2 sm:gap-4">
                      <div className="w-6 h-6 sm:w-10 sm:h-10 rounded-lg bg-slate-900 border border-white/5" />
                      <div className="h-3 sm:h-4 w-32 sm:w-64 bg-slate-900 rounded-full" />
                    </div>
                    <div className="flex gap-2">
                      <div className="hidden sm:block w-24 h-10 bg-accent/10 border border-accent/20 rounded-xl" />
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-900 rounded-xl border border-white/5" />
                    </div>
                  </div>
                  {/* Dashboard Content */}
                  <div className="grid grid-cols-12 gap-4 sm:gap-8 flex-1 overflow-hidden">
                    <div className="col-span-12 md:col-span-8 flex flex-col gap-4 sm:gap-8">
                      <div className="grid grid-cols-3 gap-3 sm:gap-6">
                        {[1, 2, 3].map(i => <div key={i} className="h-20 sm:h-32 bg-slate-900 border border-white/5 rounded-xl sm:rounded-3xl" />)}
                      </div>
                      <div className="flex-1 bg-slate-900 border border-white/5 rounded-xl sm:rounded-3xl p-5 sm:p-8 relative overflow-hidden">
                         <div className="absolute inset-0 flex items-end px-4 sm:px-10 pb-4 sm:pb-10 gap-2 sm:gap-3">
                            {[40, 60, 45, 90, 65, 80, 50, 70, 85].map((h, i) => (
                              <motion.div 
                                key={i}
                                initial={{ height: 0 }}
                                animate={{ height: `${h}%` }}
                                transition={{ delay: 1 + (i * 0.1), duration: 0.5 }}
                                className="flex-1 bg-accent/10 border-t border-accent/30 rounded-t-sm" 
                              />
                            ))}
                         </div>
                         <div className="relative z-10">
                            <div className="h-3 sm:h-5 w-32 sm:w-48 bg-slate-800 rounded-full mb-3 sm:mb-4" />
                            <div className="h-8 sm:h-12 w-24 sm:w-32 bg-white/5 rounded-xl" />
                         </div>
                      </div>
                    </div>
                    <div className="hidden md:flex col-span-4 flex-col gap-6">
                      {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-20 bg-slate-900 border border-white/5 rounded-2xl" />)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Stat Cards - Hidden on mobile, adjusted position on tablet/desktop */}
            <div className="absolute -top-10 -left-6 sm:-top-16 sm:-left-12 animate-float hidden sm:block" style={{ animationDelay: '0s' }}>
              <StatCard label="Pipeline Value" value="$284,500" color="text-accent" />
            </div>
            <div className="absolute top-1/4 -right-6 sm:-right-16 animate-float hidden lg:block" style={{ animationDelay: '2.5s' }}>
              <StatCard label="Lead Response" value="1.4s" color="text-emerald-500" />
            </div>
            <div className="absolute -bottom-10 -right-6 sm:-bottom-16 sm:-right-8 animate-float hidden sm:block" style={{ animationDelay: '1.2s' }}>
               <div className="glass-card p-4 sm:p-8 flex items-center gap-4 sm:gap-6 shadow-2xl">
                  <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-2xl bg-accent flex items-center justify-center">
                    <Zap className="text-white w-5 h-5 sm:w-7 sm:h-7" />
                  </div>
                  <div>
                    <p className="text-[9px] sm:text-[11px] font-black uppercase text-slate-500 leading-none mb-1.5">AI Automation</p>
                    <p className="text-sm sm:text-base font-black text-white leading-none">Task Completed</p>
                  </div>
               </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trusted Systems Section */}
      <section className="py-20 sm:py-32 border-y border-white/5 relative overflow-hidden bg-slate-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-24">
            <div className="max-w-xl text-center lg:text-left">
              <h2 className="text-3xl sm:text-5xl font-black mb-6 sm:mb-10 leading-tight">Trusted Modern <br/><span className="text-accent italic">Growth System.</span></h2>
              <p className="text-slate-400 font-medium leading-relaxed mb-8 sm:mb-12 text-base sm:text-lg">
                Traditional roofing marketing is manual and expensive. 
                RDS builds the intelligent operations layer that keeps you ahead of the digital curve.
              </p>
              <div className="grid grid-cols-2 gap-8 sm:gap-12 max-w-sm mx-auto lg:mx-0">
                <div>
                   <p className="text-3xl sm:text-4xl font-black text-white mb-2 italic">100%</p>
                   <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-slate-500">Lead Capture Rate</p>
                </div>
                <div>
                   <p className="text-3xl sm:text-4xl font-black text-white mb-2 italic">24/7</p>
                   <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-slate-500">Automated Response</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 w-full lg:w-auto">
              {[
                { icon: ShieldCheck, title: 'Verified Security' },
                { icon: Zap, title: 'Instant Scalability' },
                { icon: Bot, title: 'Active AI Agents' },
                { icon: BarChart, title: 'Real-time ROI' }
              ].map((item, i) => (
                <div key={i} className="glass-card p-6 sm:p-10 flex flex-col items-center text-center group hover:border-accent/30 transition-all">
                  <item.icon size={28} className="text-accent mb-4 sm:mb-6 group-hover:scale-110 transition-transform sm:w-10 sm:h-10" />
                  <span className="text-[10px] sm:text-[12px] font-black uppercase tracking-widest text-slate-400">{item.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="py-24 sm:py-40 px-4 sm:px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 sm:mb-32">
            <h2 className="text-3xl sm:text-5xl md:text-7xl font-black mb-6 sm:mb-10 italic">The Full Stack.</h2>
            <p className="text-slate-400 max-w-2xl mx-auto font-medium text-base sm:text-lg leading-relaxed px-4">Everything your roofing company needs to automate growth in one unified OS.</p>
          </div>
          <FeaturesGrid />
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 sm:py-40 px-4 sm:px-6 bg-slate-900/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 sm:mb-32">
            <h2 className="text-3xl sm:text-5xl md:text-7xl font-black mb-6 sm:mb-10 italic">How It Works.</h2>
            <p className="text-slate-400 font-medium text-base sm:text-lg px-4">From custom build to automated scale in record time.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-20 relative">
            <div className="absolute top-1/2 left-0 right-0 h-px bg-white/5 md:block hidden" />
            {[
              { step: '01', title: 'We Build Your System', desc: 'Custom CRM and AI implementation tailored to your roofing business.' },
              { step: '02', title: 'We Automate Your Lead Flow', desc: 'Activate 24/7 capture and instant response agents across all channels.' },
              { step: '03', title: 'You Focus on Closing Jobs', desc: 'Get a clean pipeline of qualified calls ready for your sales team.' }
            ].map((step, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center text-center px-4 sm:px-0">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-950 border border-accent/20 flex items-center justify-center mb-8 sm:mb-12 shadow-2xl shadow-accent/10">
                  <span className="text-2xl sm:text-3xl font-black text-accent">{step.step}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black mb-4 sm:mb-6">{step.title}</h3>
                <p className="text-slate-500 leading-relaxed max-w-xs text-sm sm:text-base font-medium">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us / Benefits */}
      <section className="py-24 sm:py-40 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 sm:gap-32 items-center">
          <div className="relative order-2 lg:order-1 px-4 sm:px-0">
            <div className="absolute -inset-6 sm:-inset-16 bg-accent/20 blur-[80px] sm:blur-[160px] rounded-full opacity-50" />
            <img 
              src="https://images.unsplash.com/photo-1628911774602-74a0cfee9b0d?auto=format&fit=crop&q=80&w=1000" 
              alt="Roofing Team" 
              className="rounded-[2.5rem] sm:rounded-[4rem] shadow-2xl relative z-10 grayscale hover:grayscale-0 transition-all duration-1000 w-full"
            />
          </div>
          <div className="order-1 lg:order-2 px-4 sm:px-0 text-center lg:text-left">
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black mb-10 sm:mb-16 leading-[1.1] italic">Why Companies <br className="hidden sm:block" /> <span className="text-accent">Choose Us.</span></h2>
            <div className="space-y-8 sm:space-y-12">
              {[
                { title: 'Industry Specific', desc: 'We don\'t do "general marketing." We build roofing growth systems.' },
                { title: 'AI-First Approach', desc: 'Legacy agencies use manual sheets. We use automated intelligence.' },
                { title: 'Speed to Response', desc: 'Homeowners book the first roofer who calls. Our AI calls in seconds.' }
              ].map((item, i) => (
                <div key={i} className="flex flex-col sm:flex-row items-center lg:items-start gap-4 sm:gap-8">
                  <div className="flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-accent/10 flex items-center justify-center">
                    <CheckCircle2 className="text-accent w-6 h-6 sm:w-8 sm:h-8" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-2xl font-black mb-2 sm:mb-3">{item.title}</h3>
                    <p className="text-slate-500 text-sm sm:text-lg leading-relaxed font-medium">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-24 sm:py-40 px-4 sm:px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto text-center mb-20 sm:mb-32">
          <h2 className="text-3xl sm:text-5xl md:text-7xl font-black mb-6 sm:mb-10 italic">Simple Pricing.</h2>
          <p className="text-slate-400 font-medium text-base sm:text-xl leading-relaxed max-w-2xl mx-auto">Scalable tiers for companies at every stage of growth.</p>
        </div>
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 px-4 sm:px-0">
          <div className="glass-card p-8 sm:p-16 flex flex-col items-center group hover:border-white/20 transition-all">
             <span className="text-[10px] sm:text-[12px] font-black uppercase tracking-[0.35em] text-slate-500 mb-8">Standard Tier</span>
             <h3 className="text-3xl sm:text-4xl font-black mb-6 italic">Growth Plan</h3>
             <div className="flex items-baseline gap-2 mb-10 sm:mb-12">
                <span className="text-5xl sm:text-7xl font-black text-white">$1,500</span>
                <span className="text-slate-500 font-black text-lg">/mo</span>
             </div>
             <ul className="space-y-4 sm:space-y-6 mb-12 sm:mb-16 text-left w-full">
                {['AI CRM System', 'Automated Lead Capture', 'Review Generator', 'Performance Reporting'].map(item => (
                  <li key={item} className="flex items-center gap-4 text-sm sm:text-base font-bold text-slate-400">
                    <CheckCircle2 size={18} className="text-accent shrink-0" /> {item}
                  </li>
                ))}
             </ul>
             <Link to="/pricing" className="premium-button-primary w-full justify-center py-5 sm:py-6 text-base uppercase tracking-widest">View All Plans</Link>
          </div>
          <div className="glass-card p-10 sm:p-16 relative overflow-hidden bg-accent/5 lg:scale-105 border-accent/30 shadow-2xl shadow-accent/5">
             <div className="absolute top-0 right-0 p-8 sm:opacity-100 opacity-20">
                <Sparkles className="text-accent" size={32} />
             </div>
             <div className="relative z-10 h-full flex flex-col">
                <h3 className="text-4xl sm:text-5xl font-black mb-8 italic">Custom OS.</h3>
                <p className="text-slate-400 font-medium mb-12 text-base sm:text-lg leading-relaxed flex-1">
                  Building for a multi-location roofing enterprise? We create bespoke operating systems that scale with your complex operations.
                </p>
                <Link to="/booking" className="premium-button text-white border border-white/10 hover:bg-white/10 w-full justify-center py-5 sm:py-6 text-base uppercase tracking-widest bg-white/5">Book Strategy Call</Link>
             </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 sm:py-40 px-6 sm:px-12 bg-slate-900/10">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-5xl md:text-7xl font-black mb-16 sm:mb-24 text-center italic tracking-tight">Frequently Asked.</h2>
          <div className="space-y-6">
             {[
               { q: "How long does setup take?", a: "Typically 14-21 days. We handle everything from CRM migration to AI training." },
               { q: "Will this replace my office manager?", a: "No. This makes them 5x more efficient by removing manual follow-up tasks." },
               { q: "Do you generate leads too?", a: "We build the capture system. We can also manage your paid performance sets as an add-on." }
             ].map((item, i) => (
               <div key={i} className="glass-card p-8 sm:p-12 group cursor-pointer hover:border-accent/30 transition-all">
                  <div className="flex items-center justify-between gap-6">
                    <h3 className="text-base sm:text-xl font-black group-hover:text-accent transition-colors leading-tight">{item.q}</h3>
                    <div className="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center shrink-0 group-hover:border-accent/30 group-hover:rotate-90 transition-all">
                       <Plus size={20} className="text-slate-500 group-hover:text-accent" />
                    </div>
                  </div>
                  {/* Keep it simple for now, can add expansion logic later */}
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 sm:py-40 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto glass-card p-10 sm:p-24 text-center relative overflow-hidden bg-accent/10 border-accent/20">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[800px] h-[400px] sm:h-[800px] bg-accent/20 rounded-full blur-[80px] sm:blur-[160px] pointer-events-none" />
          <h2 className="text-3xl sm:text-6xl md:text-8xl font-black mb-8 sm:mb-12 relative z-10 leading-[1.05] tracking-tight">Jobs Won. <br/><span className="text-white italic">Growth.</span></h2>
          <p className="text-base sm:text-xl md:text-2xl text-slate-400 font-medium mb-12 sm:mb-20 max-w-2xl mx-auto relative z-10 px-4 leading-relaxed">
            Join the elite roofing companies using RDS to build their digital future.
          </p>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-block relative z-10 w-full sm:w-auto px-6 sm:px-0">
            <Link to="/booking" className="premium-button-primary !px-10 sm:!px-16 !py-5 sm:!py-8 text-xl sm:text-2xl w-full justify-center shadow-2xl shadow-accent/40">
              Lock in Your Demo
              <ArrowRight size={24} className="sm:w-8 sm:h-8" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 border-t border-white/5 px-6 sm:px-12 bg-slate-950">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 sm:gap-20 mb-24">
            <div className="col-span-2 text-center sm:text-left">
              <Link to="/" className="flex items-center justify-center sm:justify-start gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center shadow-lg shadow-accent/20">
                  <Shield size={28} className="text-white" />
                </div>
                <span className="text-3xl font-black text-white italic">Reese Digital.</span>
              </Link>
              <p className="text-slate-500 max-w-sm font-medium leading-relaxed mx-auto sm:mx-0 text-base">
                Building the digital operating system for the modern roofing industry. High-performance, AI-first.
              </p>
            </div>
            <div className="text-center sm:text-left">
              <h4 className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.25em] text-white mb-8">OS Platform</h4>
              <ul className="space-y-5 text-sm sm:text-base font-black">
                <li><Link to="/services" className="text-slate-500 hover:text-accent transition-colors">Services</Link></li>
                <li><Link to="/pricing" className="text-slate-500 hover:text-accent transition-colors">Pricing</Link></li>
                <li><Link to="/results" className="text-slate-500 hover:text-accent transition-colors">Results</Link></li>
              </ul>
            </div>
            <div className="text-center sm:text-left">
              <h4 className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.25em] text-white mb-8">Support</h4>
              <ul className="space-y-5 text-sm sm:text-base font-black">
                <li><Link to="/contact" className="text-slate-500 hover:text-accent transition-colors">Contact</Link></li>
                <li><Link to="/booking" className="text-slate-500 hover:text-accent transition-colors">Book Demo</Link></li>
                <li><Link to="/admin/login" className="text-slate-500 hover:text-accent transition-colors">Internal</Link></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-10 pt-16 border-t border-white/5">
            <p className="text-slate-600 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-center md:text-left">© 2026 Reese Digital Studios. Build the Future.</p>
            <div className="flex flex-wrap justify-center gap-8 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em]">
               <a href="#" className="text-slate-600 hover:text-white transition-colors">Privacy</a>
               <a href="#" className="text-slate-600 hover:text-white transition-colors">Terms</a>
               <a href="#" className="text-slate-600 hover:text-white transition-colors">Twitter</a>
               <a href="#" className="text-slate-600 hover:text-white transition-colors">LinkedIn</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

