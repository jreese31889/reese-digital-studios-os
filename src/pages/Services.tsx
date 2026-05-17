import { Globe, Database, MessageSquare, Mail, Star, TrendingUp, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CTASection from '../components/CTASection';
import SEO from '../components/SEO';

export default function Services() {
  const services = [
    {
      icon: Globe,
      title: "Roofing Website Design",
      description: "We build modern, high-performance websites specifically for roofing companies. Our designs aren't just pretty—they're engineered to capture leads and build trust with homeowners.",
      features: ["Conversion-Optimized Layouts", "Mobile-First Design", "Fast Loading Speeds", "Integrated Lead Forms", "Local SEO Foundation"]
    },
    {
      icon: Database,
      title: "CRM Setup & Lead Organization",
      description: "Stop losing leads in your inbox or on sticky notes. We set up and optimize your CRM to ensure every lead is tracked, organized, and followed up with consistently.",
      features: ["Centralized Lead Hub", "Automated Lead Routing", "Sales Pipeline Tracking", "Customer Database Management", "Performance Reporting"]
    },
    {
      icon: MessageSquare,
      title: "AI Chat Assistants",
      description: "Our 24/7 AI chat assistants qualify leads, answer common questions, and book appointments directly on your calendar while you're busy on a roof.",
      features: ["24/7 Lead Qualification", "Instant Appointment Booking", "Natural Language Processing", "Seamless CRM Integration", "Custom Knowledge Base"]
    },
    {
      icon: Mail,
      title: "SMS & Email Follow-Up Systems",
      description: "The fortune is in the follow-up. We build automated SMS and email sequences that nurture leads and keep your business top-of-mind until they're ready to buy.",
      features: ["Automated Nurture Sequences", "Missed Call Text Back", "Appointment Reminders", "Re-engagement Campaigns", "Personalized Messaging"]
    },
    {
      icon: Star,
      title: "Review Generation Systems",
      description: "Build a 5-star reputation automatically. Our system sends review requests to happy customers, making it easy for them to share their experience on Google and Facebook.",
      features: ["Automated Review Requests", "Review Monitoring", "Negative Feedback Filter", "Social Proof Integration", "Local SEO Boost"]
    },
    {
      icon: TrendingUp,
      title: "Growth System Strategy",
      description: "We don't just provide tools; we provide a strategy. We work with you to build a complete growth engine that scales with your roofing business.",
      features: ["Custom Growth Roadmap", "Conversion Rate Optimization", "Market Analysis", "Ongoing System Tuning", "Strategic Consulting"]
    }
  ];

  return (
    <div className="bg-slate-950 min-h-screen">
      <SEO title="Roofing Growth Services | Reese Digital Studios" />
      <Navbar />
      
      <main className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-6"
            >
              Our Solutions
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 font-display tracking-tight">
              Services Built for <br />
              <span className="text-blue-500">Roofing Company Growth.</span>
            </h1>
            <p className="text-slate-400 text-xl max-w-3xl mx-auto leading-relaxed">
              We focus on the systems that matter most: attracting leads, responding faster, and organizing your growth.
            </p>
          </div>

          <div className="space-y-24">
            {services.map((service, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-16 items-center`}
              >
                <div className="flex-1">
                  <div className="w-16 h-16 rounded-2xl bg-blue-600/10 flex items-center justify-center mb-8">
                    <service.icon className="text-blue-500" size={32} />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 font-display tracking-tight">{service.title}</h2>
                  <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                    {service.description}
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-4 mb-10">
                    {service.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-slate-300">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        <span className="text-sm font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button className="group flex items-center gap-2 text-blue-500 font-bold hover:text-blue-400 transition-colors">
                    Learn more about this system
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
                <div className="flex-1 w-full">
                  <div className="aspect-video rounded-[2.5rem] bg-slate-900 border border-white/5 overflow-hidden relative group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <service.icon className="text-blue-500/20 group-hover:text-blue-500/40 transition-colors" size={120} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      <CTASection />
      <Footer />
    </div>
  );
}
