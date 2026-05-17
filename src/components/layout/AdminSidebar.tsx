import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Trello,
  Calendar, 
  Send,
  Building2,
  Rocket,
  CheckSquare,
  Bot, 
  BarChart3, 
  Settings,
  LogOut,
  Sparkles,
  X,
  History
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
    { name: 'Leads', icon: Users, href: '/admin/leads' },
    { name: 'Pipeline', icon: Trello, href: '/admin/pipeline' },
    { name: 'Bookings', icon: Calendar, href: '/admin/bookings' },
    { name: 'Outreach', icon: Send, href: '/admin/outreach' },
    { name: 'Clients', icon: Building2, href: '/admin/clients' },
    { name: 'Onboarding', icon: Rocket, href: '/admin/onboarding' },
    { name: 'Tasks', icon: CheckSquare, href: '/admin/tasks' },
    { name: 'Agent Intelligence', icon: Bot, href: '/admin/ai-team' },
    { name: 'Activity', icon: History, href: '/admin/activity' },
    { name: 'Reports', icon: BarChart3, href: '/admin/reports' },
    { name: 'Settings', icon: Settings, href: '/admin/settings' },
  ];

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden" 
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "w-64 bg-slate-900 border-r border-white/5 flex flex-col fixed inset-y-0 left-0 z-50 transition-transform duration-300 transform lg:translate-x-0 shadow-2xl lg:shadow-none",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg accent-gradient flex items-center justify-center shadow-lg shadow-accent/20">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-white tracking-tight">RDS OS</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-500 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          {menuItems.map((item) => {
            const isActive = item.href === '/admin' 
              ? location.pathname === '/admin' 
              : location.pathname.startsWith(item.href);

            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => onClose()}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group",
                  isActive 
                    ? "bg-accent/10 text-accent font-semibold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-accent" : "text-slate-500 group-hover:text-slate-300")} />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5 bg-slate-900/50">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all w-full text-left group"
          >
            <LogOut className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="text-sm font-medium">Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
