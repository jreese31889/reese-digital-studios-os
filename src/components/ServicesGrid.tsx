import { motion } from 'motion/react';
import { Globe, Cpu, MessageSquare, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ServicesGrid() {
  const services = [
    {
      title: "Lead Capture Websites",
      description: "High-converting, SEO-optimized websites designed to turn visitors into booked appointments.",
      icon: Globe,
      colSpan: "md:col-span-2",
      bg: "bg-blue-600/10 border-blue-500/20",
      iconColor: "text-blue-500"
    },
    {
      title: "CRM Setup",
      description: "We build your entire pipeline so you can track every lead from 'New' to 'Paid' without spreadsheets.",
      icon: Cpu,
      colSpan: "md:col-span-1",
      bg: "bg-slate-900/50 border-white/5",
      iconColor: "text-indigo-500"
    },
    {
      title: "Automated Follow-Up",
      description: "Instant SMS & Chat responses to every inquiry. Never lose a lead to a missed call again.",
      icon: MessageSquare,
      colSpan: "md:col-span-1",
      bg: "bg-slate-900/50 border-white/5",
      iconColor: "text-emerald-500"
    },
    {
      title: "Review & Reactivation",
      description: "Automatically get more 5-star reviews and reactivate old leads with database campaigns.",
      icon: Star,
      colSpan: "md:col-span-2",
      bg: "bg-slate-900/50 border-white/5",
      iconColor: "text-yellow-500"
    }
  ];

  return (
    <section className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold text-white mb-6 font-display"
          >
            Everything You Need to <span className="text-blue-500">Dominate</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-slate-400 text-lg"
          >
            We don't just sell services. We build complete digital ecosystems designed for one thing: Revenue Growth.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`${service.colSpan} ${service.bg} border rounded-3xl p-8 hover:border-blue-500/50 transition-all group relative overflow-hidden backdrop-blur-sm`}
            >
              <div className="relative z-10">
                <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform ${service.iconColor}`}>
                  <service.icon size={28} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4 font-display tracking-tight">{service.title}</h3>
                <p className="text-slate-400 leading-relaxed mb-8 text-sm md:text-base">
                  {service.description}
                </p>
                <div className="flex items-center text-blue-400 font-bold text-sm group-hover:translate-x-2 transition-transform">
                  Learn more <ArrowRight size={18} className="ml-2" />
                </div>
              </div>
              
              {/* Subtle background glow */}
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors" />
            </motion.div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link 
            to="/services"
            className="inline-flex items-center gap-3 text-slate-400 hover:text-white transition-all font-bold text-lg group"
          >
            View full service breakdown 
            <ArrowRight size={20} className="text-blue-500 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
