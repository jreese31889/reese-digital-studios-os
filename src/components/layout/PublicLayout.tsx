import React from 'react';
import Navbar from './Navbar';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-slate-950 min-h-screen text-slate-200">
      <Navbar />
      <main className="pt-20">
        {children}
      </main>
      <footer className="py-20 border-t border-white/5 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
           <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg accent-gradient flex items-center justify-center">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-white tracking-tight">Reese Digital Studios</span>
          </div>
          <p className="text-slate-500 text-sm">© 2026 RDS Operating System. Founder-led and system-built.</p>
          <div className="flex gap-8">
             <Link to="/admin/login" className="text-slate-500 hover:text-white text-sm">Internal Portal</Link>
             <a href="#" className="text-slate-500 hover:text-white text-sm">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
