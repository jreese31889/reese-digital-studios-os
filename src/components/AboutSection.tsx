import { useSettings } from '../context/SettingsContext';

export default function AboutSection() {
  const { settings } = useSettings();

  return (
    <section className="py-24 bg-slate-900 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px]" />
            <div className="relative aspect-square rounded-[3rem] overflow-hidden border border-white/10">
              <img 
                src="https://images.unsplash.com/photo-1600880212319-7524eaa6d2b1?auto=format&fit=crop&q=80&w=800" 
                alt="York PA Agency" 
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
              <div className="absolute bottom-8 left-8 right-8 p-6 glass rounded-2xl">
                <p className="text-white font-bold mb-1">York-Based & Family-Operated</p>
                <p className="text-slate-400 text-xs uppercase tracking-widest font-black">Serving PA, MD, and Beyond</p>
              </div>
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-6">
              Our Legacy
            </div>
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 font-display tracking-tight leading-tight">
              Built in York. <br />
              <span className="text-blue-500">Designed to Help You Grow.</span>
            </h2>
            <div className="space-y-6 text-slate-400 text-lg leading-relaxed">
              <p>
                {settings.agency_name} is a York, PA-based, Black-owned, family-operated agency focused on helping roofing companies build stronger marketing and automation systems.
              </p>
              <p>
                We believe local businesses deserve more than a basic website. They deserve systems that help them capture leads, respond faster, and operate more efficiently.
              </p>
              <p>
                Our goal is simple: help roofing companies stop losing opportunities and build a stronger digital foundation for long-term growth.
              </p>
            </div>
            
            <div className="mt-12 flex flex-wrap gap-8">
              <div>
                <p className="text-3xl font-black text-white mb-1 font-mono tracking-tighter">100%</p>
                <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">Roofing Focused</p>
              </div>
              <div>
                <p className="text-3xl font-black text-white mb-1 font-mono tracking-tighter">24/7</p>
                <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">AI Support</p>
              </div>
              <div>
                <p className="text-3xl font-black text-white mb-1 font-mono tracking-tighter">Local</p>
                <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">York, PA Based</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
