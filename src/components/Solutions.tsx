import { CheckCircle, Zap } from 'lucide-react';

export default function Solutions() {
  const features = [
    "AI-Powered Website Design",
    "CRM Setup & Automation",
    "AI Chat + SMS Follow-Up Systems",
    "Lead Capture & Review Systems",
    "Full Digital Growth Systems"
  ];

  return (
    <section id="solutions" className="py-24 bg-slate-950">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/30 border border-blue-800 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-6">
              <Zap size={12} className="fill-blue-400 text-blue-400" />
              What We Do
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Not Just Websites — <br />
              <span className="text-blue-500">Full Growth Systems</span>
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              We set up everything once and manage it ongoing, so you never miss a lead — turning your business into a predictable growth machine.
            </p>
            
            <div className="space-y-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                    <CheckCircle size={14} className="text-blue-500" />
                  </div>
                  <span className="text-slate-200 font-medium text-lg">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-blue-500/10 blur-3xl rounded-full" />
            <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
              {/* Abstract UI Representation */}
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                      <span className="text-green-500 font-bold">MR</span>
                    </div>
                    <div>
                      <div className="text-white font-bold">Michael R.</div>
                      <div className="text-xs text-slate-500">New Lead • Roofing Quote</div>
                    </div>
                  </div>
                  <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">Just Now</span>
                </div>
                
                <div className="space-y-3">
                  <div className="bg-slate-800/50 p-3 rounded-lg rounded-tl-none max-w-[80%]">
                    <p className="text-xs text-slate-400 mb-1">Lead</p>
                    <p className="text-sm text-slate-300">Hi, I need a quote for a roof replacement.</p>
                  </div>
                  <div className="bg-blue-600/20 border border-blue-500/30 p-3 rounded-lg rounded-tr-none max-w-[80%] ml-auto">
                    <p className="text-xs text-blue-300 mb-1">AI Assistant</p>
                    <p className="text-sm text-white">Thanks for reaching out, Michael! I can help with that. What is your property address?</p>
                  </div>
                   <div className="bg-slate-800/50 p-3 rounded-lg rounded-tl-none max-w-[80%]">
                    <p className="text-xs text-slate-400 mb-1">Lead</p>
                    <p className="text-sm text-slate-300">Maple Ave, York PA</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Status:</span>
                    <span className="text-blue-400 font-semibold">Appointment Booked ✅</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
