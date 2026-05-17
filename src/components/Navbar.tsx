import { useState, useEffect } from 'react';
import { Phone, Home, Layers, DollarSign, MessageSquare, Users, Shield, Menu, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { settings } = useSettings();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const navLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Services', href: '/services', icon: Layers },
    { name: 'Pricing', href: '/pricing', icon: DollarSign },
    { name: 'Results', href: '/results', icon: Users },
    { name: 'Contact', href: '/contact', icon: MessageSquare },
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled 
            ? 'bg-slate-950/70 backdrop-blur-xl border-b border-white/5 py-4' 
            : 'bg-transparent py-6'
        } hidden md:block`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold tracking-tight text-white font-display flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shadow-lg shadow-accent/20">
              <Shield className="text-white w-5 h-5" />
            </div>
            <span>
              {settings.agency_name.split(' ')[0]} <span className="text-accent group-hover:text-white transition-colors">{settings.agency_name.split(' ').slice(1).join(' ')}</span>
            </span>
          </Link>

          <div className="flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className={`text-xs font-black uppercase tracking-widest transition-all hover:translate-y-[-1px] ${
                  location.pathname === link.href ? 'text-accent' : 'text-slate-500 hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <Link
            to="/booking"
            className="premium-button-primary"
          >
            Book Demo
            <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      {/* Mobile Header */}
      <div className={`md:hidden fixed top-0 left-0 right-0 z-[60] transition-all duration-300 ${
        isScrolled || isMenuOpen ? 'bg-slate-950/90 backdrop-blur-xl border-b border-white/5' : 'bg-transparent'
      } py-4 px-6 flex justify-between items-center`}>
        <Link to="/" className="text-xl font-bold tracking-tight text-white font-display flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-accent flex items-center justify-center">
            <Shield className="text-white w-4 h-4" />
          </div>
          <span>
            {settings.agency_name.split(' ')[0]} <span className="text-accent">{settings.agency_name.split(' ').slice(1).join(' ')}</span>
          </span>
        </Link>

        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 text-white hover:text-accent transition-colors"
          aria-label="Toggle Menu"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="md:hidden fixed inset-0 z-50 bg-slate-950 pt-24 pb-12 px-6 overflow-y-auto"
          >
            <div className="flex flex-col gap-6">
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={link.href}
                    className="flex items-center gap-4 text-2xl font-bold text-white hover:text-accent transition-colors py-2"
                  >
                    <link.icon size={24} className="text-accent" />
                    {link.name}
                  </Link>
                </motion.div>
              ))}
              
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: navLinks.length * 0.1 }}
                className="mt-8 pt-8 border-t border-white/10"
              >
                <Link
                  to="/booking"
                  className="flex items-center justify-between w-full bg-accent text-white p-6 rounded-2xl font-bold text-xl shadow-lg shadow-accent/40"
                >
                  Book Demo Call
                  <ArrowRight size={24} />
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: (navLinks.length + 1) * 0.1 }}
                className="mt-8 text-center"
              >
                <p className="text-slate-500 text-sm mb-4">York, PA Based • Roofing Specialists</p>
                <div className="flex justify-center gap-6">
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">FB</a>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">IG</a>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">LI</a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
