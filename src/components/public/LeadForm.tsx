import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Building2, 
  User, 
  Mail, 
  Phone, 
  Globe,
  MapPin,
  MessageSquare,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { createLead } from '../../lib/leadService';
import { LeadSource, LeadStage } from '../../types';
import { cn } from '../../lib/utils';
import { getStoredAttribution } from '../../lib/attribution';

interface LeadFormProps {
  source: LeadSource;
  title?: string;
  subtitle?: string;
  className?: string;
  variant?: 'compact' | 'full';
  defaultStage?: LeadStage;
  onSuccess?: (leadId: string) => void;
}

export default function LeadForm({ 
  source, 
  title = "Scale Your Distribution", 
  subtitle = "Ready to dominate your market? Let's engineer your growth machine.",
  className,
  variant = 'full',
  defaultStage = 'New',
  onSuccess 
}: LeadFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    city: '',
    serviceInterest: 'Growth Protocol',
    message: '',
    website: '',
    monthlyLeadGoal: '',
    budgetRange: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const attribution = getStoredAttribution();
      
      const response = await fetch('/api/leads/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          leadSource: source,
          stage: defaultStage,
          marketing: attribution
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'System failure during ingestion');
      }

      setSuccess(true);
      if (onSuccess) onSuccess(result.leadId);
      
      // Reset form
      setFormData({
        fullName: '',
        companyName: '',
        email: '',
        phone: '',
        city: '',
        serviceInterest: 'Growth Protocol',
        message: '',
        website: '',
        monthlyLeadGoal: '',
        budgetRange: ''
      });
    } catch (err) {
      setError('System failure during ingestion. Please retry or contact protocol support.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn("bg-slate-900/50 backdrop-blur-xl border border-emerald-500/20 p-8 rounded-3xl text-center space-y-6", className)}
      >
        <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(16,185,129,0.1)]">
           <CheckCircle2 className="text-emerald-500" size={40} />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-black text-white italic tracking-tight">Ingestion Successful</h3>
          <p className="text-slate-400 font-medium text-lg leading-relaxed">Thanks for reaching out to Reese Digital Studios. We’ll contact you shortly.</p>
        </div>
        <button 
          onClick={() => setSuccess(false)}
          className="text-[10px] font-black uppercase tracking-[0.2em] text-accent hover:text-white transition-colors"
        >
          New Submission
        </button>
      </motion.div>
    );
  }

  const InputWrapper = ({ label, icon: Icon, children }: { label: string, icon: any, children: React.ReactNode }) => (
    <div className="space-y-2">
      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic flex items-center gap-2 mb-1">
        <Icon size={12} className="text-accent" />
        {label}
      </label>
      {children}
    </div>
  );

  return (
    <div className={cn("bg-slate-950/40 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl relative group", className)}>
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent opacity-50 pointer-events-none" />
      
      <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-8 relative z-10">
        <div className="space-y-2 mb-12">
          <div className="flex items-center gap-2 mb-4">
             <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
             <span className="text-[10px] font-black text-accent uppercase tracking-[0.4em]">RDS INTAKE PROTOCOL</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white italic tracking-tighter leading-tight drop-shadow-sm">{title}</h2>
          <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-xl">{subtitle}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <InputWrapper label="Identity" icon={User}>
            <input 
              required
              type="text"
              placeholder="Full Name"
              value={formData.fullName}
              onChange={e => setFormData({...formData, fullName: e.target.value})}
              className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all shadow-inner placeholder:text-slate-700"
            />
          </InputWrapper>

          <InputWrapper label="Infrastructure" icon={Building2}>
            <input 
              required
              type="text"
              placeholder="Company Name"
              value={formData.companyName}
              onChange={e => setFormData({...formData, companyName: e.target.value})}
              className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all shadow-inner placeholder:text-slate-700"
            />
          </InputWrapper>

          <InputWrapper label="Communication Tie" icon={Mail}>
            <input 
              required
              type="email"
              placeholder="Business Email"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all shadow-inner placeholder:text-slate-700"
            />
          </InputWrapper>

          <InputWrapper label="Direct Line" icon={Phone}>
            <input 
              required
              type="tel"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={e => setFormData({...formData, phone: e.target.value})}
              className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all shadow-inner placeholder:text-slate-700"
            />
          </InputWrapper>

          {variant === 'full' && (
            <>
              <InputWrapper label="Deployment Zone" icon={MapPin}>
                <input 
                  type="text"
                  placeholder="City / HQ Location"
                  value={formData.city}
                  onChange={e => setFormData({...formData, city: e.target.value})}
                  className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all shadow-inner placeholder:text-slate-700"
                />
              </InputWrapper>

              <InputWrapper label="Protocol Interest" icon={Sparkles}>
                <select 
                  value={formData.serviceInterest}
                  onChange={e => setFormData({...formData, serviceInterest: e.target.value})}
                  className="w-full bg-slate-900/50 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent transition-all shadow-inner appearance-none cursor-pointer"
                >
                  <option>Growth Protocol</option>
                  <option>Authority Branding</option>
                  <option>Omnichannel Distribution</option>
                  <option>Custom Infrastructure</option>
                </select>
              </InputWrapper>
            </>
          )}
        </div>

        <InputWrapper label="Strategic Context" icon={MessageSquare}>
          <textarea 
            required
            rows={4}
            placeholder="Describe your current production bottlenecks and conversion goals..."
            value={formData.message}
            onChange={e => setFormData({...formData, message: e.target.value})}
            className="w-full bg-slate-900/50 border border-white/5 rounded-2xl p-6 text-white focus:outline-none focus:border-accent transition-all shadow-inner placeholder:text-slate-700 resize-none"
          />
        </InputWrapper>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-500 text-sm font-medium"
          >
            <AlertCircle size={18} />
            {error}
          </motion.div>
        )}

        <button 
          disabled={loading}
          type="submit"
          className="w-full h-16 bg-accent hover:bg-accent/90 text-white rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-xl shadow-accent/20 transition-all flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group/btn"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              Initialize Growth Matrix
              <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
            </>
          )}
        </button>

        <div className="pt-6 text-center">
           <p className="text-[9px] font-black text-slate-700 uppercase tracking-widest flex items-center justify-center gap-3">
              <span className="w-8 h-px bg-white/5" />
              SECURE TLS INGESTION ENDPOINT
              <span className="w-8 h-px bg-white/5" />
           </p>
        </div>
      </form>
    </div>
  );
}
