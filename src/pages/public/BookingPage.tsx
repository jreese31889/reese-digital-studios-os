import PublicLayout from '../../components/layout/PublicLayout';
import { motion } from 'motion/react';
import { Bot, Calendar, Sparkles, Building2, User, Phone, Mail, Loader2, ArrowRight, ShieldCheck, Target, Zap } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/utils';

export default function BookingPage() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    serviceInterest: 'Growth OS',
    monthlyLeadGoals: '10-25',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/leads/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.name,
          companyName: formData.company,
          email: formData.email,
          phone: formData.phone,
          serviceInterest: formData.serviceInterest,
          message: formData.message,
          marketing: {
            leadGoal: formData.monthlyLeadGoals
          },
          leadSource: 'Booking Form'
        })
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        const error = await response.json();
        alert(error.error || "Booking failed.");
      }
    } catch (error) {
      console.error("Error submitting booking: ", error);
      alert("System failure during booking sequence.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <PublicLayout>
        <div className="py-40 px-6 max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-24 h-24 rounded-3xl bg-accent/20 flex items-center justify-center mx-auto mb-8"
          >
            <Sparkles className="text-accent w-12 h-12" />
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-black mb-6">Booking Received.</h1>
          <p className="text-xl text-slate-400 font-medium max-w-xl mx-auto mb-12 leading-relaxed">
            Thanks for reaching out. Reese Digital Studios will contact you shortly to confirm your strategy call.
          </p>
          <Link to="/" className="premium-button text-white border border-white/10 hover:bg-white/5">
            Return Home
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="py-20 sm:py-32 px-4 sm:px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-20 items-start">
        <div className="space-y-10 sm:space-y-12">
           <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-center lg:text-left"
           >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/20 bg-accent/5 mb-6 sm:mb-8">
                 <Target className="w-4 h-4 text-accent" />
                 <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-accent">Qualification Stage</span>
              </div>
              <h1 className="text-4xl sm:text-7xl font-black mb-6 sm:mb-10 leading-[1.05] italic">Book Your <br/> <span className="text-accent">Growth Demo.</span></h1>
              <p className="text-base sm:text-xl text-slate-400 mb-10 sm:mb-16 leading-relaxed font-medium">
                See exactly how our AI Operating System fits into your roofing business. We'll show you how to automate your lead capture and reclaim your time.
              </p>

              <div className="grid gap-4 sm:gap-8">
                 {[
                   { icon: Zap, title: 'Instant ROI Analysis', desc: 'We\'ll audit your current lead flow and show you the gaps.' },
                   { icon: Bot, title: 'Live Agent Preview', desc: 'See our AI agents handling real roofing leads in real-time.' },
                   { icon: ShieldCheck, title: 'Total Security Audit', desc: 'Learn how we protect your customer data with enterprise systems.' },
                 ].map((i) => (
                    <div key={i.title} className="glass-card p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-center sm:items-start text-center sm:text-left group hover:border-accent/30 transition-all">
                       <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center shrink-0 border border-white/5 group-hover:bg-accent group-hover:text-white transition-all">
                          <i.icon size={24} className="text-accent group-hover:text-white" />
                       </div>
                       <div>
                          <h4 className="text-lg sm:text-xl font-black text-white mb-2 italic uppercase tracking-tight">{i.title}</h4>
                          <p className="text-sm text-slate-500 font-medium leading-relaxed">{i.desc}</p>
                       </div>
                    </div>
                 ))}
              </div>
           </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 sm:p-12 relative overflow-hidden"
        >
          <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 relative z-10">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Full Name</label>
                   <input 
                     required
                     placeholder="John Doe"
                     className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm"
                     onChange={(e) => setFormData({...formData, name: e.target.value})}
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Company</label>
                   <input 
                     required
                     placeholder="Roofing Pros Co"
                     className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm"
                     onChange={(e) => setFormData({...formData, company: e.target.value})}
                   />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Email Address</label>
                   <input 
                     type="email"
                     required
                     placeholder="john@roofingpros.com"
                     className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm"
                     onChange={(e) => setFormData({...formData, email: e.target.value})}
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Phone Number</label>
                   <input 
                     required
                     placeholder="(717) 000-0000"
                     className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm"
                     onChange={(e) => setFormData({...formData, phone: e.target.value})}
                   />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Service Interest</label>
                   <div className="relative">
                     <select 
                       className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm appearance-none cursor-pointer"
                       onChange={(e) => setFormData({...formData, serviceInterest: e.target.value})}
                     >
                       <option>Growth OS</option>
                       <option>AI Chat Bot</option>
                       <option>Custom CRM</option>
                       <option>Enterprise Build</option>
                     </select>
                     <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none">
                        <ArrowRight size={14} className="rotate-90 text-slate-500" />
                     </div>
                   </div>
                </div>
                <div className="space-y-2">
                   <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Monthly Lead Goal</label>
                   <div className="relative">
                     <select 
                       className="w-full bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm appearance-none cursor-pointer"
                       onChange={(e) => setFormData({...formData, monthlyLeadGoals: e.target.value})}
                     >
                       <option>10-25</option>
                       <option>25-50</option>
                       <option>50-100</option>
                       <option>100+</option>
                     </select>
                     <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none">
                        <ArrowRight size={14} className="rotate-90 text-slate-500" />
                     </div>
                   </div>
                </div>
             </div>

             <div className="space-y-2">
                <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Additional Message (Optional)</label>
                <textarea 
                  rows={4}
                  placeholder="Tell us about your current roofing operations..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm resize-none"
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                />
             </div>

             <button 
              type="submit"
              disabled={loading}
              className="w-full py-5 rounded-2xl bg-accent text-white font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs shadow-xl shadow-accent/20 hover:bg-accent-dark hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-3"
             >
               {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                 <>
                   Book My Demo
                   <ArrowRight size={16} />
                 </>
               )}
             </button>
             
             <p className="text-center text-[9px] sm:text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em] px-4">
               By booking, you agree to our terms of service and privacy policy.
             </p>
          </form>
        </motion.div>
      </div>
    </PublicLayout>
  );
}

import { Link } from 'react-router-dom';

