import { Mail, Phone, MapPin, MessageSquare } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { motion } from 'motion/react';
import LeadForm from '../components/public/LeadForm';

export default function Contact() {
  const contactInfo = [
    {
      icon: Mail,
      title: "Email Us",
      value: "jreese31889@gmail.com",
      href: "mailto:jreese31889@gmail.com"
    },
    {
      icon: Phone,
      title: "Call Us",
      value: "(717) 850-3188",
      href: "tel:7178503188"
    },
    {
      icon: MapPin,
      title: "Location",
      value: "York, PA",
      href: "#"
    }
  ];

  return (
    <div className="bg-slate-950 min-h-screen">
      <SEO title="Contact Us - Reese Digital Studios" description="Get in touch with us for any questions or support regarding our AI automation and web services." />
      <Navbar />
      
      <main className="pt-32 pb-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-16 items-start">
            {/* Left Side: Content & Info */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-5"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-black uppercase tracking-[0.2em] mb-8 italic">
                <MessageSquare size={14} />
                Communication Protocol
              </div>
              <h1 className="text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter leading-none italic">
                Connect With <br />
                <span className="text-white drop-shadow-[0_0_30px_rgba(var(--accent-rgb),0.3)]">The Studio.</span>
              </h1>
              <p className="text-slate-400 text-lg max-w-lg mb-16 leading-relaxed font-medium">
                Need to fine-tune your growth engine? Have questions about autonomous distribution? Our team is standing by to assist with your operational scaling.
              </p>

              <div className="grid gap-6">
                {contactInfo.map((info, index) => (
                  <a 
                    key={index}
                    href={info.href}
                    className="group flex items-center gap-6 p-6 rounded-3xl bg-slate-900 border border-white/5 hover:border-accent/30 transition-all shadow-xl"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-white/5 flex items-center justify-center text-slate-500 group-hover:bg-accent group-hover:text-white group-hover:border-accent/20 transition-all">
                      <info.icon size={24} />
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1 italic opacity-60">{info.title}</p>
                      <p className="text-white font-black tracking-tight">{info.value}</p>
                    </div>
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Right Side: Form */}
            <div className="lg:col-span-7">
              <LeadForm 
                source="contact" 
                title="Transmission Inbound"
                subtitle="Specify your strategic requirements and we'll route your request to the appropriate department."
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
