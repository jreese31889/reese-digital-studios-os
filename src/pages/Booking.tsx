import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { Calendar, Zap, Bot, Sparkles, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import LeadForm from '../components/public/LeadForm';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { logActivity, ActivityType } from '../lib/activityUtils';

export default function Booking() {
  const [searchParams] = useSearchParams();
  const plan = searchParams.get('plan');

  const handleBookingSuccess = async (leadId: string) => {
    try {
      // Create a booking record
      await addDoc(collection(db, 'bookings'), {
        leadId,
        type: 'Demo',
        status: 'Scheduled',
        dateTime: Date.now() + (24 * 60 * 60 * 1000), // Default to 24h later for demo 
        createdAt: Date.now(),
        serverTimestamp: serverTimestamp()
      });

      // Log secondary activity
      await logActivity(
        ActivityType.BOOKING,
        'Strategy Call Queued',
        'Intelligence Deep-Dive scheduled via automated deployment flow.',
        leadId
      );
    } catch (err) {
      console.error("Error finalizing booking:", err);
    }
  };

  return (
    <div className="bg-slate-950 min-h-screen">
      <SEO title="Book a Strategy Call | Reese Digital Studios" />
      <Navbar />
      
      <main className="pt-32 pb-24 relative overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col items-center text-center mb-24">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/70 text-[10px] font-black uppercase tracking-[0.2em] mb-8"
            >
              <Calendar className="w-3 h-3 text-accent" />
              {plan ? `Configuration Phase: ${plan}` : 'Growth Intelligence Audit'}
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-8xl font-black text-white mb-10 tracking-tighter"
            >
              Deploy Your <br />
              <span className="text-white drop-shadow-[0_0_30px_rgba(var(--accent-rgb),0.3)] italic">Growth Engine.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-slate-400 text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed font-bold uppercase tracking-tight opacity-80"
            >
              {plan 
                ? `Identify bottlenecks and calibrate your ${plan} infrastructure.`
                : "Schedule your free growth audit and build your custom RDS roadmap."
              }
            </motion.p>
          </div>

          <div className="grid lg:grid-cols-12 gap-16 items-start mb-32">
            <div className="lg:col-span-5 space-y-12">
               <div>
                  <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8">Phase 1: Intelligence Gathering</h2>
                  <div className="space-y-10">
                    {[
                      {
                        title: "Revenue Architecture Audit",
                        description: "We map your current lead-to-cash flow to find high-leverage points for AI automation.",
                        icon: Zap
                      },
                      {
                        title: "Agent Deployment Strategy",
                        description: "Defining which RDS Agents (CEO, Dev, Marketer) will drive your growth engine.",
                        icon: Bot
                      },
                      {
                        title: "Autonomous Growth Roadmap",
                        description: "A 90-day plan to replace manual workflows with high-performance AI systems.",
                        icon: Sparkles
                      }
                    ].map((item, index) => (
                      <div key={index} className="flex gap-6 group">
                        <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center shrink-0 group-hover:bg-accent group-hover:text-white group-hover:border-accent/20 transition-all shadow-xl">
                          <item.icon className="group-hover:scale-110 transition-transform" size={24} />
                        </div>
                        <div>
                          <h3 className="text-xl font-black text-white mb-2 leading-tight italic tracking-tight">{item.title}</h3>
                          <p className="text-slate-500 leading-relaxed text-sm font-medium">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
               </div>

              <div className="p-8 rounded-[2.5rem] bg-accent/5 border border-accent/10 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                   <ShieldCheck size={100} className="text-accent" />
                </div>
                <h3 className="text-white font-black mb-4 flex items-center gap-3 italic text-xs uppercase tracking-widest">
                  High-Trust Commitment
                </h3>
                <p className="text-slate-500 text-[10px] leading-relaxed font-black uppercase tracking-widest opacity-80">
                  This session is purely strategic. Zero high-pressure tactics. If our systems can't provably increase your ROI, we'll point you toward better resources.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LeadForm 
                source="booking" 
                defaultStage="Demo Scheduled"
                title="Initiate Strategy Protocol"
                subtitle="Provide your current operational coordinates to begin the deep-dive audit."
                onSuccess={handleBookingSuccess}
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
