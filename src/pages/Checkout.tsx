import { useState, useEffect, FormEvent } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { 
  Shield, CheckCircle2, ArrowLeft, Lock, 
  CreditCard, Zap, Loader2, AlertCircle 
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { motion, AnimatePresence } from 'motion/react';

const plans = {
  'starter': {
    name: "Starter",
    setup: 500,
    monthly: 350,
    description: "Lead-focused roofing website, CRM setup, and foundational automation."
  },
  'growth': {
    name: "Growth",
    setup: 1000,
    monthly: 450,
    description: "Roofing website, CRM, AI chat, SMS follow-up, and review automation."
  },
  'authority': {
    name: "Authority",
    setup: 1500,
    monthly: 550,
    description: "Full roofing growth system, premium support, and advanced automation."
  }
};

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const planId = searchParams.get('plan') as keyof typeof plans;
  const plan = plans[planId] || plans['growth'];

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    businessName: '',
    phone: ''
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/orders/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          planName: plan.name,
          amount: plan.setup * 100 // Setup fee only upfront
        })
      });

      if (!response.ok) throw new Error('Failed to process order');

      setIsSuccess(true);
      setTimeout(() => {
        navigate('/booking?success=true');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    "Choose Your Plan",
    "Enter Business Details",
    "Secure Payment"
  ];

  return (
    <div className="bg-slate-950 min-h-screen">
      <SEO title={`Checkout - ${plan.name} | Reese Digital Studios`} />
      <Navbar />
      
      <main className="pt-32 pb-24 px-6">
        <div className="max-w-5xl mx-auto">
          <Link to="/pricing" className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-12 group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Plans
          </Link>

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-12 max-w-3xl mx-auto">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${
                  step > i + 1 ? 'bg-emerald-500 text-white' : 
                  step === i + 1 ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'
                }`}>
                  {step > i + 1 ? <CheckCircle2 size={16} /> : i + 1}
                </div>
                <span className={`text-xs font-bold uppercase tracking-widest hidden md:block ${
                  step === i + 1 ? 'text-white' : 'text-slate-500'
                }`}>{s}</span>
                {i < steps.length - 1 && <div className="w-12 h-px bg-slate-800 mx-2 hidden md:block" />}
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-5 gap-12 items-start">
            {/* Form Side */}
            <div className="lg:col-span-3">
              <AnimatePresence mode="wait">
                {isSuccess ? (
                  <motion.div 
                    key="success"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-900 border border-emerald-500/20 p-12 rounded-[2.5rem] text-center"
                  >
                    <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 mx-auto mb-6">
                      <CheckCircle2 size={40} />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4">Welcome to Reese Digital Studios</h2>
                    <p className="text-slate-400 mb-8">
                      Your payment was received successfully. Redirecting you to the next step...
                    </p>
                    <Loader2 className="animate-spin text-blue-500 mx-auto" size={24} />
                  </motion.div>
                ) : (
                  <motion.div 
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-slate-900 border border-white/10 p-8 md:p-12 rounded-[2.5rem] shadow-2xl"
                  >
                    <h2 className="text-3xl font-bold text-white mb-8 font-display">{steps[step - 1]}</h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {step === 1 && (
                        <div className="space-y-4">
                          {Object.entries(plans).map(([id, p]) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => navigate(`/checkout?plan=${id}`)}
                              className={`w-full p-6 rounded-2xl border text-left transition-all ${
                                planId === id ? 'bg-blue-600/10 border-blue-500' : 'bg-slate-950 border-white/5 hover:border-white/10'
                              }`}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-white font-bold">{p.name}</span>
                                <span className="text-blue-400 font-black">${p.setup} Setup</span>
                              </div>
                              <p className="text-slate-500 text-xs">{p.description}</p>
                            </button>
                          ))}
                        </div>
                      )}

                      {step === 2 && (
                        <div className="space-y-6">
                          <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                              <input 
                                required
                                type="text" 
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-slate-950 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 transition-colors"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                              <input 
                                required
                                type="email" 
                                placeholder="john@example.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-slate-950 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 transition-colors"
                              />
                            </div>
                          </div>
                          <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Business Name</label>
                              <input 
                                required
                                type="text" 
                                placeholder="Your Roofing Co."
                                value={formData.businessName}
                                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                                className="w-full bg-slate-950 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 transition-colors"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                              <input 
                                required
                                type="tel" 
                                placeholder="(717) 000-0000"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full bg-slate-950 border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-500 transition-colors"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {step === 3 && (
                        <div className="pt-6 border-t border-white/10">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-500">
                              <CreditCard size={20} />
                            </div>
                            <div>
                              <h3 className="text-white font-bold">Secure Payment</h3>
                              <p className="text-xs text-slate-500">Setup fee charged upfront</p>
                            </div>
                          </div>
                          <div className="bg-slate-950 border border-white/5 p-6 rounded-2xl mb-8">
                            <p className="text-slate-400 text-sm leading-relaxed">
                              Your setup fee is charged upfront before work begins. If eligible, you can use Afterpay for flexible payment options. Monthly billing begins after your roofing growth system is launched.
                            </p>
                          </div>
                        </div>
                      )}

                      {error && (
                        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-sm flex items-center gap-2">
                          <AlertCircle size={16} />
                          {error}
                        </div>
                      )}

                      <button 
                        disabled={isSubmitting}
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-blue-900/40 flex items-center justify-center gap-3 group"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="animate-spin" size={20} />
                            Processing...
                          </>
                        ) : (
                          <>
                            {step === 3 ? 'Secure Payment' : 'Continue to Next Step'}
                            <Zap size={20} className="fill-white" />
                          </>
                        )}
                      </button>

                      <div className="flex items-center justify-center gap-6 pt-4">
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-600">
                          <Shield size={12} />
                          SSL Secure
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-600">
                          <Lock size={12} />
                          Encrypted
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Summary Side */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900 border border-white/10 p-8 rounded-[2.5rem]">
                <h3 className="text-xl font-bold text-white mb-6 font-display">Order Summary</h3>
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-white font-bold">{plan.name} Plan</div>
                      <div className="text-xs text-slate-500">Monthly Subscription</div>
                    </div>
                    <div className="text-white font-bold">${plan.monthly}/mo</div>
                  </div>
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-white font-bold">Upfront Setup Fee</div>
                      <div className="text-xs text-slate-500">System Build & Launch</div>
                    </div>
                    <div className="text-white font-bold">${plan.setup}</div>
                  </div>
                </div>
                <div className="pt-6 border-t border-white/10 space-y-4">
                  <div className="flex justify-between items-center text-lg">
                    <div className="text-slate-400 font-bold">Due Today</div>
                    <div className="text-white font-black">${plan.setup}</div>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <div className="text-slate-500">Monthly (After Launch)</div>
                    <div className="text-slate-400 font-bold">${plan.monthly}/mo</div>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-blue-600/5 border border-blue-500/10">
                <h4 className="text-blue-400 font-bold text-sm mb-2 flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  What Happens Next?
                </h4>
                <ul className="space-y-3">
                  {[
                    "Secure payment of setup fee",
                    "Complete Roofing Client Onboarding Form",
                    "Strategy, build, and system installation",
                    "Launch & monthly service begins"
                  ].map((step, i) => (
                    <li key={i} className="text-slate-500 text-xs flex items-start gap-2">
                      <span className="text-blue-500 font-bold">•</span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
