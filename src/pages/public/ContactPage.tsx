import PublicLayout from '../../components/layout/PublicLayout';
import { motion } from 'motion/react';
import { Phone, Mail, MapPin, Send, MessageSquare, Clock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    message: ''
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
          message: formData.message,
          leadSource: 'Contact Form'
        })
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        const error = await response.json();
        alert(error.error || "Submission failed.");
      }
    } catch (err) {
      console.error("Submission Error:", err);
      alert("System failure during transmission.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="py-20 sm:py-32 px-4 sm:px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-20 items-start">
         <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/20 bg-accent/5 mb-6 sm:mb-8">
                 <MessageSquare className="w-4 h-4 text-accent" />
                 <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-accent">Direct Support</span>
              </div>
              <h1 className="text-4xl sm:text-7xl font-black mb-8 sm:mb-10 leading-[1.05] italic">Let's Build Your <br className="hidden sm:block" /> <span className="text-accent font-medium">Growth Engine.</span></h1>
              <p className="text-base sm:text-xl text-slate-400 mb-10 sm:mb-16 font-medium leading-relaxed px-4 sm:px-0">
                Have a specific question about our AI stack or want to discuss a custom enterprise build? Our team is ready to help you scale.
              </p>
            </motion.div>
            
            <div className="space-y-4 sm:space-y-6">
               {[
                 { icon: Mail, label: 'Email Support', val: 'support@reesedigitalstudios.com', sub: 'Active response team' },
                 { icon: Clock, label: 'Response Time', val: 'Under 24 Hours', sub: 'Guaranteed turnaround' },
                 { icon: ShieldCheck, label: 'Secure Communication', val: 'End-to-End Encrypted', sub: 'Your data is protected' }
               ].map((i, idx) => (
                 <motion.div 
                   key={idx}
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: idx * 0.1 }}
                   className="glass-card p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-center sm:items-start text-center sm:text-left group hover:border-accent/30 transition-all"
                 >
                    <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-white/5 flex items-center justify-center shrink-0 group-hover:bg-accent transition-all duration-500">
                       <i.icon size={24} className="text-accent group-hover:text-white" />
                    </div>
                    <div className="min-w-0">
                       <p className="text-[9px] sm:text-[10px] uppercase font-black tracking-[0.2em] text-slate-500 mb-1">{i.label}</p>
                       <p className="text-base sm:text-lg font-black text-white tracking-tight break-words">{i.val}</p>
                       <p className="text-[10px] text-slate-600 font-bold uppercase tracking-wider mt-1">{i.sub}</p>
                    </div>
                 </motion.div>
               ))}
            </div>
         </div>

         <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-8 sm:p-12 relative overflow-hidden"
         >
            {submitted ? (
              <div className="text-center py-16 sm:py-24">
                <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-8 animate-bounce">
                  <Send className="text-emerald-500 w-10 h-10" />
                </div>
                <h3 className="text-3xl font-black text-white mb-4 italic uppercase tracking-tight">Message Sent.</h3>
                <p className="text-slate-400 font-medium leading-relaxed px-4">We've received your inquiry. One of our growth specialists will be in touch within 24 hours.</p>
                <button 
                  onClick={() => setSubmitted(false)}
                  className="mt-12 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-white transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 relative z-10">
                 <div className="space-y-4 text-center sm:text-left">
                    <h3 className="text-2xl sm:text-3xl font-black text-white px-1 italic">Send a Message</h3>
                    <p className="text-xs sm:text-sm text-slate-500 px-1 font-medium">* We try our best to respond within one business day.</p>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Full Name</label>
                       <input 
                         required
                         value={formData.name}
                         onChange={(e) => setFormData({...formData, name: e.target.value})}
                         placeholder="Jane Smith"
                         className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm" 
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Company</label>
                       <input 
                         value={formData.company}
                         onChange={(e) => setFormData({...formData, company: e.target.value})}
                         placeholder="Peak Roofing"
                         className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm" 
                       />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Email Address</label>
                    <input 
                      type="email" 
                      required 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="jane@peakroofing.com"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all font-bold text-sm" 
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[9px] sm:text-[10px] uppercase font-black tracking-widest text-slate-500 px-1">Your Message</label>
                    <textarea 
                      required 
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      placeholder="How can we help you scale your operations?"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent h-32 resize-none font-bold text-sm" 
                    />
                 </div>
                 <button 
                  disabled={loading}
                  className="w-full py-5 rounded-2xl bg-white text-black font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs hover:bg-slate-200 active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-xl"
                 >
                    {loading ? "Sending..." : (
                      <>
                        Send Message <Send size={16} />
                      </>
                    )}
                 </button>
              </form>
            )}
         </motion.div>
      </div>
    </PublicLayout>
  );
}

