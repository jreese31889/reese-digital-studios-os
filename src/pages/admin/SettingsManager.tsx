import { Settings, User, Bot, Bell, Shield, Database, Layout } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useState } from 'react';

export default function SettingsManager() {
  const [activeTab, setActiveTab] = useState('Profile');

  const tabs = [
    { name: 'Profile', icon: User },
    { name: 'Agency', icon: Layout },
    { name: 'AI Config', icon: Bot },
    { name: 'Notifications', icon: Bell },
    { name: 'Security', icon: Shield },
    { name: 'Database', icon: Database },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 pb-20 sm:pb-0">
      <div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight italic">System Settings</h1>
        <p className="text-slate-400 font-medium text-sm sm:text-base">Configure your operating system and agency defaults.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
         <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
            {tabs.map(t => (
              <button 
                key={t.name}
                onClick={() => setActiveTab(t.name)}
                className={cn(
                  "flex-1 lg:flex-none flex items-center justify-center lg:justify-start gap-3 px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl transition-all font-bold text-[10px] sm:text-sm whitespace-nowrap",
                  activeTab === t.name ? "bg-accent/10 text-accent" : "text-slate-500 hover:text-white hover:bg-white/5"
                )}
              >
                <t.icon size={18} className="shrink-0" />
                {t.name}
              </button>
            ))}
         </div>

         <div className="lg:col-span-3 glass-card p-6 sm:p-10">
            <h3 className="text-lg sm:text-xl font-black text-white mb-6 sm:mb-8 italic">{activeTab} Configuration</h3>
            
            <div className="space-y-6 sm:space-y-8 w-full max-w-xl">
               <div className="space-y-2 sm:space-y-3">
                  <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500">Agency Display Name</label>
                  <input 
                    defaultValue="Reese Digital Studios" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-4 text-white focus:outline-none focus:border-accent text-sm sm:text-base"
                  />
               </div>
               <div className="space-y-2 sm:space-y-3">
                  <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500">Founder Signature</label>
                  <input 
                    defaultValue="Juwan Reese" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-4 text-white focus:outline-none focus:border-accent text-sm sm:text-base"
                  />
               </div>
               <div className="space-y-2 sm:space-y-3">
                  <label className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-500">Contact Email</label>
                  <input 
                    defaultValue="juwan@reesedigital.com" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-4 text-white focus:outline-none focus:border-accent text-sm sm:text-base"
                  />
               </div>
               
               <div className="pt-4 sm:pt-6">
                 <button className="w-full sm:w-auto px-8 py-4 rounded-xl accent-gradient text-white font-black hover:scale-105 active:scale-95 transition-all text-sm uppercase tracking-widest">
                    Save Changes
                 </button>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
