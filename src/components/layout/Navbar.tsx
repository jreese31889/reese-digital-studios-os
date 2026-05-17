import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Sparkles, Shield, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Services', href: '/services' },
    { name: 'Pricing', href: '/pricing' },
    { name: 'Results', href: '/results' },
    { name: 'Contact', href: '/contact' },
  ];

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
      isScrolled 
        ? "bg-slate-950/70 backdrop-blur-xl border-b border-white/5 py-4" 
        : "bg-transparent py-6"
    )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-accent flex items-center justify-center shadow-lg shadow-accent/20">
              <Shield className="text-white w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-white group-hover:text-accent transition-colors">
              Reese <span className="font-light text-slate-400">Digital</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-4 lg:gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.href}
                className={cn(
                  "text-[10px] lg:text-[11px] font-black uppercase tracking-widest transition-all hover:translate-y-[-1px]",
                  location.pathname === link.href ? "text-accent" : "text-slate-500 hover:text-white"
                )}
              >
                {link.name}
              </Link>
            ))}
            <Link 
              to="/booking"
              className="premium-button bg-accent text-white hover:bg-accent-dark hover:shadow-[0_0_20px_rgba(0,163,255,0.3)] !px-4 lg:!px-6 !py-2 sm:!py-2.5 !text-[10px] lg:!text-[11px]"
            >
              Book Demo
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button 
            className="md:hidden text-white p-2 hover:bg-white/5 rounded-lg transition-colors" 
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden fixed inset-x-0 top-[60px] sm:top-[72px] bottom-0 bg-slate-950/95 backdrop-blur-2xl border-t border-white/5 z-40 overflow-y-auto"
            >
              <div className="p-6 space-y-2">
                {navLinks.map((link, i) => (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link 
                      to={link.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "block py-4 text-2xl font-black tracking-tight transition-colors border-b border-white/5 text-left",
                        location.pathname === link.href ? "text-accent" : "text-slate-400"
                      )}
                    >
                      {link.name}
                    </Link>
                  </motion.div>
                ))}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="pt-8"
                >
                  <Link 
                    to="/booking"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between w-full p-6 rounded-2xl bg-accent text-white font-black text-xl shadow-xl shadow-accent/20"
                  >
                    Book Demo Call
                    <ArrowRight size={24} />
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
    </nav>
  );
}

