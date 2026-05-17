import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, updateDoc, doc, addDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { Task, TaskPriority, TaskStatus } from '../../types';
import { 
  CheckSquare, 
  Plus, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  MoreVertical,
  Calendar,
  Filter,
  Search,
  Trash2
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { handleFirestoreError, OperationType } from '../../lib/firestoreUtils';

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', priority: 'Medium' as TaskPriority, linkedType: 'System' as any });

  useEffect(() => {
    const q = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(auth, error, OperationType.GET, 'tasks');
    });

    return () => unsub();
  }, []);

  const toggleTask = async (id: string, currentStatus: TaskStatus) => {
    try {
      const newStatus = currentStatus === 'Completed' ? 'Todo' : 'Completed';
      await updateDoc(doc(db, 'tasks', id), { status: newStatus });
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'tasks'), {
        ...newTask,
        status: 'Todo',
        createdAt: Date.now()
      });
      setIsModalOpen(false);
      setNewTask({ title: '', priority: 'Medium', linkedType: 'System' });
    } catch (error) {
       console.error("Error adding task:", error);
    }
  };

  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  const priorityColors: Record<TaskPriority, string> = {
    'Low': 'text-slate-500 bg-slate-500/10 border-slate-500/20',
    'Medium': 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    'High': 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    'Critical': 'text-rose-500 bg-rose-500/10 border-rose-500/20'
  };

  return (
    <div className="space-y-6 sm:space-y-10 pb-20 sm:pb-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2 italic">Operation Tasks</h1>
          <p className="text-slate-400 font-medium text-sm sm:text-base">Internal to-dos and automated system requirements.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="w-full md:w-auto px-6 py-4 sm:py-3 rounded-2xl bg-accent text-white font-bold text-sm shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <Plus size={18} /> New Task
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
         <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
            <div className="glass-card p-6">
               <h3 className="text-[10px] font-black text-white uppercase tracking-widest mb-6">Task Summary</h3>
               <div className="space-y-4">
                  <div className="flex justify-between items-center">
                     <span className="text-xs font-bold text-slate-500">Total</span>
                     <span className="text-sm font-black text-white">{tasks.length}</span>
                  </div>
                  <div className="flex justify-between items-center text-amber-500">
                     <span className="text-xs font-bold">Pending</span>
                     <span className="text-sm font-black">{tasks.filter(t => t.status !== 'Completed').length}</span>
                  </div>
                  <div className="flex justify-between items-center text-emerald-500">
                     <span className="text-xs font-bold">Done</span>
                     <span className="text-sm font-black">{tasks.filter(t => t.status === 'Completed').length}</span>
                  </div>
               </div>
            </div>
         </div>

         <div className="lg:col-span-3 space-y-6 order-1 lg:order-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 sm:p-4 bg-slate-900/50 rounded-2xl border border-white/5">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter tasks..."
                  className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 sm:py-2.5 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-accent transition-all"
                />
              </div>
              <div className="flex gap-2">
                <button className="flex-1 sm:flex-none p-2.5 bg-white/5 border border-white/5 rounded-xl text-slate-400 hover:text-white transition-all flex items-center justify-center"><Filter size={18} /></button>
              </div>
            </div>

            <div className="space-y-3">
               {filteredTasks.map((task) => (
                 <div key={task.id} className={cn(
                   "p-4 sm:p-5 glass-card group flex items-start sm:items-center justify-between gap-4 sm:gap-6 transition-all",
                   task.status === 'Completed' ? "opacity-60 grayscale-[0.5]" : "hover:border-white/10"
                 )}>
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
                       <button 
                         onClick={() => toggleTask(task.id, task.status)}
                         className={cn(
                           "h-6 w-6 rounded-lg border-2 flex items-center justify-center transition-all shrink-0 mt-0.5 sm:mt-0",
                           task.status === 'Completed' ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-800 text-transparent hover:border-accent"
                         )}
                       >
                          <CheckCircle2 size={14} />
                       </button>
                       <div className="min-w-0">
                          <h4 className={cn("text-sm sm:text-base font-bold tracking-tight mb-1 break-words", task.status === 'Completed' ? "text-slate-500 line-through" : "text-white")}>{task.title}</h4>
                          <div className="flex items-center gap-2 sm:gap-3">
                             <span className={cn(
                               "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border shrink-0",
                               priorityColors[task.priority]
                             )}>{task.priority}</span>
                             <span className="text-[9px] font-bold text-slate-600 flex items-center gap-1 shrink-0">
                               <Clock size={10} />
                               {new Date(task.createdAt).toLocaleDateString()}
                             </span>
                          </div>
                       </div>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                       <button 
                        onClick={() => deleteTask(task.id)}
                        className="p-2 text-slate-700 hover:text-rose-500 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                       >
                         <Trash2 size={16} />
                       </button>
                       <button className="p-2 text-slate-700 hover:text-white sm:opacity-0 sm:group-hover:opacity-100 transition-all">
                         <MoreVertical size={16} />
                       </button>
                    </div>
                 </div>
               ))}
               {filteredTasks.length === 0 && !loading && (
                 <div className="text-center py-16 sm:py-20 glass-card">
                   <CheckSquare size={40} className="mx-auto text-slate-800 mb-4" />
                   <p className="text-slate-600 font-medium italic text-sm sm:text-base">No tasks found. Clean slate!</p>
                 </div>
               )}
            </div>
         </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/90 backdrop-blur-md">
           <div className="glass-card p-6 sm:p-8 w-full max-w-md shadow-2xl relative animate-float">
              <h2 className="text-2xl font-black text-white italic mb-6">Create New Task</h2>
              <form onSubmit={addTask} className="space-y-5 sm:space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">Task Title</label>
                    <input 
                      required
                      autoFocus
                      placeholder="What needs to be done?"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent transition-all text-sm"
                      onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                    />
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">Priority</label>
                       <select 
                         className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent text-sm"
                         onChange={(e) => setNewTask({...newTask, priority: e.target.value as any})}
                       >
                         <option value="Low">Low</option>
                         <option value="Medium" selected>Medium</option>
                         <option value="High">High</option>
                         <option value="Critical">Critical</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">Linked To</label>
                       <select 
                         className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent text-sm"
                         onChange={(e) => setNewTask({...newTask, linkedType: e.target.value as any})}
                       >
                         <option value="System" selected>System</option>
                         <option value="Lead">Lead</option>
                         <option value="Client">Client</option>
                       </select>
                    </div>
                 </div>
                 <div className="flex gap-4 pt-4">
                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-3 text-slate-500 font-bold hover:text-white transition-all text-[10px] uppercase tracking-widest"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-3 bg-accent text-white font-black text-[10px] rounded-xl uppercase tracking-widest shadow-xl shadow-accent/20"
                    >
                      Create Task
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}
