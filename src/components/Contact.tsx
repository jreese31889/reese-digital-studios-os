import { Check, Mail, MapPin } from 'lucide-react';
import { useState, FormEvent } from 'react';
import { submitToHubSpot } from '../lib/hubspot';
import { motion } from 'motion/react';
import { useSettings } from '../context/SettingsContext';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { settings } = useSettings();

  const hubspotPortalId = import.meta.env.VITE_HUBSPOT_PORTAL_ID;
  const hubspotFormId = import.meta.env.VITE_HUBSPOT_FORM_ID;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target as HTMLFormElement);
    const data: Record<string, string> = {};
    formData.forEach((value, key) => {
      data[key] = value.toString();
    });

    try {
      // Save locally
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.firstname,
          email: data.email,
          phone: data.phone,
          businessName: data.company,
          message: data.message
        })
      });

      if (hubspotPortalId && hubspotFormId) {
        await submitToHubSpot(hubspotPortalId, hubspotFormId, data);
      }
      
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error) {
      console.error('Failed to submit form:', error);
      alert('Something went wrong. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-8 font-display tracking-tight">Let's Talk Strategy</h2>
            <p className="text-slate-400 text-lg mb-12 leading-relaxed max-w-2xl mx-auto">
              We make getting started simple. Your setup fee is paid upfront before work begins, and monthly service starts after launch. If eligible, you can use Afterpay for flexible payment options.
            </p>

            <div className="flex flex-wrap justify-center gap-8 mb-12">
              <div className="flex items-center gap-4 text-slate-300 group">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                  <Mail className="text-blue-500" size={24} />
                </div>
                <a href={`mailto:${settings.support_email}`} className="text-lg font-bold hover:text-white transition-colors">
                  {settings.support_email}
                </a>
              </div>
              <div className="flex items-center gap-4 text-slate-300 group">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                  <MapPin className="text-blue-500" size={24} />
                </div>
                <div className="text-lg font-bold">
                  York, Pennsylvania
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <form onSubmit={handleSubmit} className="space-y-6 bg-white/5 p-8 md:p-12 rounded-[2.5rem] border border-white/10 backdrop-blur-sm shadow-2xl">
              {submitted ? (
                <div className="bg-green-500/10 border border-green-500/20 rounded-3xl p-10 text-center">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check className="text-green-500" size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2 font-display">Message Sent!</h3>
                  <p className="text-slate-400">We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-black uppercase tracking-widest text-slate-500 ml-1">Name</label>
                      <input name="firstname" required type="text" className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-700" placeholder="Your Name" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-black uppercase tracking-widest text-slate-500 ml-1">Business</label>
                      <input name="company" required type="text" className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-700" placeholder="Business Name" />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-black uppercase tracking-widest text-slate-500 ml-1">Email</label>
                      <input name="email" required type="email" className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-700" placeholder="email@example.com" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-black uppercase tracking-widest text-slate-500 ml-1">Phone</label>
                      <input name="phone" required type="tel" className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-700" placeholder="(717) 000-0000" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-black uppercase tracking-widest text-slate-500 ml-1">Message</label>
                    <textarea name="message" required rows={4} className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-700 resize-none" placeholder="Tell us about your current challenges..."></textarea>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="group relative w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-blue-900/40 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                  >
                    <span className="relative z-10">{isSubmitting ? 'Sending...' : 'Send Email'}</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
