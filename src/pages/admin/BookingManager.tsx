import { useState, useEffect } from 'react';
import { Calendar, Plus, Clock, Video, User, Loader2, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';

export default function BookingManager() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bookingsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBookings(bookingsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.GET, 'bookings');
    });

    return () => unsubscribe();
  }, []);

  const deleteBooking = async (id: string) => {
    if (window.confirm("Delete this booking?")) {
      await deleteDoc(doc(db, 'bookings', id));
    }
  };

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Bookings</h1>
          <p className="text-slate-400">Manage discovery calls and client consulting sessions.</p>
        </div>
        <button className="px-6 py-3 rounded-xl accent-gradient text-white font-bold flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Schedule Call
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 text-accent animate-spin" />
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Syncing Calendar...</p>
          </div>
        ) : (
          <table className="w-full text-left">
             <thead>
               <tr className="bg-white/[0.02] text-slate-500 text-[10px] uppercase tracking-widest font-black">
                 <th className="px-6 py-5">Guest / Business</th>
                 <th className="px-6 py-5">Type</th>
                 <th className="px-6 py-5">Date & Time</th>
                 <th className="px-6 py-5">Status</th>
                 <th className="px-6 py-5 text-right">Join</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-white/5">
               {bookings.map((b) => (
                 <tr key={b.id} className="hover:bg-white/[0.01] transition-colors group">
                   <td className="px-6 py-5">
                      <p className="font-bold text-white text-sm">{b.contactName}</p>
                      <p className="text-xs text-slate-500">{b.businessName}</p>
                   </td>
                   <td className="px-6 py-5">
                      <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-black uppercase text-slate-400">
                        {b.type}
                      </span>
                   </td>
                   <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-slate-300 text-sm font-medium">
                         <Clock className="w-4 h-4 text-slate-500" />
                         {new Date(b.dateTime).toLocaleDateString()} • {new Date(b.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                   </td>
                   <td className="px-6 py-5">
                      <span className={cn(
                        "text-[10px] font-black uppercase flex items-center gap-1.5",
                        b.status === 'Scheduled' ? "text-emerald-500" : "text-slate-500"
                      )}>
                         <div className={cn("w-1.5 h-1.5 rounded-full", b.status === 'Scheduled' ? "bg-emerald-500" : "bg-slate-500")} />
                         {b.status}
                      </span>
                   </td>
                   <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button onClick={() => deleteBooking(b.id)} className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all">
                           <Trash2 className="w-4 h-4" />
                        </button>
                        <button className="p-2.5 rounded-xl bg-accent text-white hover:bg-accent-dark transition-all">
                           <Video className="w-4 h-4" />
                        </button>
                      </div>
                   </td>
                 </tr>
               ))}
               {bookings.length === 0 && (
                 <tr>
                   <td colSpan={5} className="px-6 py-20 text-center italic text-slate-700">No upcoming bookings.</td>
                 </tr>
               )}
             </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
