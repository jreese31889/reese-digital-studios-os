import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, where, updateDoc, doc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { Client } from '../../types';
import { 
  Rocket, 
  Search, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  User,
  Layout
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';

export default function OnboardingManager() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We only care about clients that aren't 'Completed' on onboarding
    const q = query(collection(db, 'clients'), where('onboardingStatus', '!=', 'Completed'));
    const unsub = onSnapshot(q, (snap) => {
      setClients(snap.docs.map(d => ({ id: d.id, ...d.data() } as Client)));
      setLoading(false);
    }, (error) => {
      // If index is missing, fallback to all clients
      const fallbackUnsub = onSnapshot(collection(db, 'clients'), (s) => {
        setClients(s.docs.map(d => ({ id: d.id, ...d.data() } as Client)));
        setLoading(false);
      });
      return fallbackUnsub;
    });

    return () => unsub();
  }, []);

  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
      case 'In Progress': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'Waiting on Client': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      case 'Completed': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
    }
  };

  const onboardingSteps = [
    { name: 'Branding Assets', key: 'branding' },
    { name: 'Service Selections', key: 'services' },
    { name: 'Business Data', key: 'data' },
    { name: 'Kickoff Call', key: 'kickoff' }
  ];

  const toggleStep = async (clientId: string, stepKey: string, currentValue: boolean) => {
    try {
      const client = clients.find(c => c.id === clientId);
      if (!client) return;

      const updatedOnboarding = {
        ...(client.onboardingProgress || {}),
        [stepKey]: !currentValue
      };

      // Calculate new status based on steps
      const totalSteps = onboardingSteps.length;
      const completedSteps = Object.values(updatedOnboarding).filter(Boolean).length;
      
      let newStatus = client.onboardingStatus;
      if (completedSteps === totalSteps) {
        newStatus = 'Completed';
      } else if (completedSteps > 0) {
        newStatus = 'In Progress';
      } else {
        newStatus = 'Pending';
      }

      await updateDoc(doc(db, 'clients', clientId), {
        onboardingProgress: updatedOnboarding,
        onboardingStatus: newStatus,
        updatedAt: Date.now()
      });
    } catch (err) {
      console.error("Error updating onboarding step:", err);
    }
  };

  const updateOnboardingStatus = async (clientId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'clients', clientId), {
        onboardingStatus: status,
        updatedAt: Date.now()
      });
    } catch (err) {
      console.error("Error updating onboarding status:", err);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-10 pb-20 sm:pb-0">
      <div className="flex flex-col md:items-start gap-4">
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight italic">Onboarding Hub</h1>
        <p className="text-slate-400 font-medium max-w-xl text-sm sm:text-base">Move new clients from 'Won' to 'Active' with our standardized fulfillment system.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
        <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
           <div className="glass-card p-6">
              <h3 className="text-[10px] font-black text-white uppercase tracking-widest mb-6">Fulfillment Velocity</h3>
              <div className="space-y-6 text-center">
                 <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-slate-800 border-t-accent flex items-center justify-center mx-auto relative">
                    <span className="text-xl sm:text-2xl font-black text-white">{clients.filter(c => c.onboardingStatus !== 'Completed').length}</span>
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full border-2 border-slate-950 flex items-center justify-center text-[8px] font-black">!</span>
                 </div>
                 <p className="text-[10px] sm:text-xs font-bold text-slate-500">Active Onboarding Pipelines</p>
              </div>
           </div>

           <div className="p-5 sm:p-6 glass-card border-accent/20 bg-accent/5">
              <Layout className="text-accent mb-3 sm:mb-4 shrink-0" size={24} />
              <h4 className="text-sm font-black text-white mb-2">Automated Check-ins</h4>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium leading-relaxed">System is tracking all fulfillment stages for real-time reporting.</p>
           </div>
        </div>

        <div className="lg:col-span-3 space-y-4 sm:space-y-6 order-1 lg:order-2">
           <div className="space-y-4">
             {clients.filter(c => c.onboardingStatus !== 'Completed').map(client => (
               <div key={client.id} className="glass-card p-5 sm:p-8 group hover:border-white/10 transition-all">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6 sm:mb-8">
                     <div className="flex items-center gap-4 sm:gap-6">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 group-hover:bg-accent group-hover:text-white transition-all duration-500 shrink-0">
                           <User size={24} />
                        </div>
                        <div className="min-w-0">
                           <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-accent transition-colors mb-1 truncate">{client.companyName}</h3>
                           <div className="flex items-center gap-2 sm:gap-3">
                              <select 
                                value={client.onboardingStatus}
                                onChange={(e) => updateOnboardingStatus(client.id, e.target.value)}
                                className={cn("text-[7px] sm:text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border bg-transparent focus:outline-none cursor-pointer", getStatusColor(client.onboardingStatus))}
                              >
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Waiting on Client">Waiting on Client</option>
                                <option value="Completed">Completed</option>
                              </select>
                              <span className="text-[8px] sm:text-[9px] font-bold text-slate-600 italic">Added {new Date(client.createdAt).toLocaleDateString()}</span>
                           </div>
                        </div>
                     </div>
                     <div className="flex items-center gap-3">
                        <button className="flex-1 md:flex-none px-5 py-3 sm:py-2.5 bg-white/5 border border-white/5 rounded-xl text-slate-300 font-bold text-[10px] sm:text-xs hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                           View Dossier <ChevronRight size={14} />
                        </button>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                     {onboardingSteps.map(step => {
                       const isCompleted = client.onboardingProgress?.[step.key];
                       return (
                        <button 
                          key={step.key}
                          onClick={() => toggleStep(client.id, step.key, !!isCompleted)}
                          className={cn(
                            "p-3 sm:p-4 rounded-xl border flex flex-col items-center text-center gap-2 sm:gap-3 group/step relative overflow-hidden transition-all",
                            isCompleted ? "bg-accent/10 border-accent/30" : "bg-slate-950 border-white/5 hover:border-white/10"
                          )}
                        >
                           <div className={cn(
                             "w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-colors relative z-10",
                             isCompleted ? "bg-accent text-white" : "bg-white/5 text-slate-700 group-hover/step:text-accent"
                           )}>
                              <CheckCircle2 size={16} />
                           </div>
                           <span className={cn(
                             "text-[9px] sm:text-[10px] font-bold uppercase tracking-tighter relative z-10",
                             isCompleted ? "text-accent" : "text-slate-500"
                           )}>{step.name}</span>
                        </button>
                       );
                     })}
                  </div>
               </div>
             ))}

             {clients.filter(c => c.onboardingStatus !== 'Completed').length === 0 && !loading && (
               <div className="text-center py-16 sm:py-20 glass-card">
                  <Rocket size={40} className="sm:size-12 mx-auto text-slate-800 mb-6" />
                  <h3 className="text-lg sm:text-xl font-black text-white mb-2 italic">Clear Runway</h3>
                  <p className="text-slate-500 font-medium text-xs sm:text-sm px-4">All clients have successfully graduated from onboarding.</p>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}
