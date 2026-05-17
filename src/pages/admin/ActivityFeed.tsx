import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { Activity } from '../../types';
import { 
  History, 
  UserPlus, 
  RefreshCcw, 
  Target, 
  Send,
  Calendar,
  Zap,
  Bot
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';

export default function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'activities'), orderBy('timestamp', 'desc'), limit(100));
    const unsub = onSnapshot(q, (snap) => {
      setActivities(snap.docs.map(d => ({ id: d.id, ...d.data() } as Activity)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.GET, 'activities');
    });

    return () => unsub();
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'Lead Created': return <UserPlus size={16} className="text-blue-500" />;
      case 'Stage Changed': return <RefreshCcw size={16} className="text-amber-500" />;
      case 'Won': return <Target size={16} className="text-emerald-500" />;
      case 'Outreach': return <Send size={16} className="text-purple-500" />;
      case 'Booking': return <Calendar size={16} className="text-indigo-500" />;
      case 'Task': return <Zap size={16} className="text-yellow-500" />;
      default: return <Bot size={16} className="text-accent" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-10 pb-20 sm:pb-0">
      <div className="text-center sm:text-left px-4 sm:px-0">
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2 italic">System Activity</h1>
        <p className="text-slate-400 font-medium text-sm sm:text-base">Real-time audit log of all business operations.</p>
      </div>

      <div className="relative space-y-6 sm:space-y-8 px-4 sm:px-0">
        <div className="absolute left-[27px] sm:left-[27px] top-4 bottom-4 w-px bg-white/5 hidden sm:block" />
        
        {activities.map((activity, idx) => (
          <div key={activity.id} className="relative sm:pl-16 group">
            <div className="absolute left-0 top-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center z-10 group-hover:scale-110 transition-transform shadow-xl hidden sm:flex">
               {getIcon(activity.type)}
            </div>
            
            <div className="glass-card p-5 sm:p-6 group-hover:border-white/10 transition-all">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 sm:mb-2">
                  <div className="flex items-center gap-3 sm:block">
                     <div className="w-8 h-8 rounded-lg bg-slate-900 border border-white/5 flex items-center justify-center sm:hidden">
                        {getIcon(activity.type)}
                     </div>
                     <h3 className="text-sm sm:text-base font-black text-white italic tracking-tight">{activity.title}</h3>
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-mono text-slate-600">
                    {new Date(activity.timestamp).toLocaleString()}
                  </span>
               </div>
               <p className="text-[11px] sm:text-sm text-slate-500 font-medium leading-relaxed">{activity.description}</p>
            </div>
          </div>
        ))}

        {activities.length === 0 && !loading && (
          <div className="text-center py-20 sm:py-40 glass-card mx-auto">
             <History size={40} className="sm:size-[48px] mx-auto text-slate-800 mb-6" />
             <h3 className="text-lg sm:text-xl font-black text-white mb-2 italic">No activity recorded yet</h3>
             <p className="text-slate-500 font-medium text-xs sm:text-sm px-4">System signals will appear here as they happen.</p>
          </div>
        )}
      </div>
    </div>
  );
}
