import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import { 
  ArrowLeft, Users, DollarSign, Database, RefreshCw, 
  TrendingUp, Calendar, Search, Filter, LogOut, 
  Shield, Lock, LayoutDashboard, FileText, Settings,
  ChevronRight, ArrowUpRight, ArrowDownRight,
  Download, MoreVertical, CheckCircle2, Clock, AlertCircle, X,
  Briefcase, CheckSquare, MessageSquare, PieChart as PieChartIcon,
  FileCheck, CreditCard, Target, Image as ImageIcon, Sparkles,
  UserPlus, ClipboardList, Menu
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { generateContractContent } from '../lib/contractTemplate';

// --- Types ---
interface Lead {
  id: number;
  name: string;
  email: string;
  businessName: string;
  phone: string;
  revenue: string;
  status: 'new' | 'contacted' | 'qualified' | 'lost';
  createdAt: string;
  notes?: string;
}

interface Order {
  id: number;
  email: string;
  amount: number;
  plan: string;
  status: string;
  createdAt: string;
  stripePaymentIntentId: string;
}

interface CalendlyEvent {
  uri: string;
  name: string;
  status: string;
  start_time: string;
  end_time: string;
  event_guests: { email: string; name: string }[];
  event_memberships: { user_name: string; user_email: string }[];
  invitees_counter: { total: number; active: number; limit: number };
}

interface Client {
  id: number;
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  plan: string;
  status: 'active' | 'onboarding' | 'paused' | 'completed';
  createdAt: string;
}

interface Project {
  id: number;
  clientId: number;
  clientName?: string;
  name: string;
  status: 'planning' | 'in_progress' | 'review' | 'completed';
  progress: number;
  deadline: string;
  createdAt: string;
}

interface Task {
  id: number;
  projectId: number;
  projectName?: string;
  title: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in_progress' | 'done';
  dueDate: string;
  createdAt: string;
}

// --- Components ---

const Modal = ({ isOpen, onClose, title, children }: any) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100]"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-2xl bg-slate-900 border border-slate-800 rounded-[2rem] shadow-2xl z-[101] overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="p-6 md:p-8 border-b border-slate-800 flex items-center justify-between shrink-0">
            <h3 className="text-xl font-bold text-white">{title}</h3>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar">
            {children}
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

const StatCard = ({ title, value, change, icon: Icon, color }: any) => (
  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all group">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={24} />
      </div>
      {change && (
        <div className={`flex items-center gap-1 text-xs font-bold ${change > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
          {change > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(change)}%
        </div>
      )}
    </div>
    <div className="text-sm text-slate-500 font-medium mb-1">{title}</div>
    <div className="text-2xl md:text-3xl font-bold text-white tracking-tight">{value}</div>
  </div>
);

const SidebarLink = ({ active, onClick, icon: Icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
        : 'text-slate-400 hover:bg-slate-900 hover:text-white'
    }`}
  >
    <Icon size={18} />
    <span className="font-bold text-sm">{label}</span>
  </button>
);

interface Contract {
  id: number;
  clientId: number;
  clientName: string;
  serviceDescription: string;
  fee: number;
  startDate: string;
  endDate: string;
  status: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<
    'overview' | 'prospects' | 'leads' | 'clients' | 'projects' | 
    'onboarding' | 'contracts' | 'payments' | 'calendar' | 'tasks' | 
    'assets' | 'outreach' | 'reports' | 'ai' | 'settings' | 'hubspot' | 'square'
  >('overview');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [calendlyEvents, setCalendlyEvents] = useState<CalendlyEvent[]>([]);
  const [hubspotContacts, setHubspotContacts] = useState<any[]>([]);
  const [squarePayments, setSquarePayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [notification, setNotification] = useState<{ message: string, type: 'lead' | 'order' } | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isAddProspectModalOpen, setIsAddProspectModalOpen] = useState(false);
  const [newProspect, setNewProspect] = useState({ name: '', email: '', businessName: '', phone: '', revenue: '' });
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({ businessName: '', contactName: '', email: '', phone: '', plan: 'Growth Follow-Up System' });
  const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ clientId: '', name: '', deadline: '' });
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isGenerateContractModalOpen, setIsGenerateContractModalOpen] = useState(false);
  const [newContract, setNewContract] = useState({ 
    clientId: '', 
    serviceDescription: '', 
    fee: 0, 
    startDate: new Date().toISOString().split('T')[0], 
    endDate: '',
    paymentSchedule: '50% upfront, 50% upon completion.',
    state: 'California'
  });
  const [newTask, setNewTask] = useState({ projectId: '', title: '', priority: 'medium', dueDate: '' });
  const [newOrder, setNewOrder] = useState({
    email: '',
    amount: 0,
    plan: 'Growth Follow-Up System',
    status: 'paid'
  });
  const [agencySettings, setAgencySettings] = useState({
    agency_name: 'Reese Digital Studios',
    support_email: 'reesedigitalstudios@gmail.com',
    calendly_url: 'https://calendly.com/reesedigitalstudios',
    hubspot_portal_id: '',
    hubspot_form_id: '',
    hubspot_access_token: '',
    calendly_token: '',
    square_access_token: '',
    square_location_id: ''
  });
  const [newPassword, setNewPassword] = useState('');
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  // --- Auth Logic ---
  const checkAuth = async () => {
    console.log("Checking authentication...");
    try {
      // Always fetch settings for the login page
      const settingsRes = await fetch('/api/admin/settings/public');
      if (settingsRes.ok) {
        setAgencySettings(await settingsRes.json());
      }

      const res = await fetch('/api/admin/check-auth');
      const data = await res.json();
      console.log("Auth check response:", data);
      if (data.authenticated) {
        setIsAuthenticated(true);
        const token = localStorage.getItem('admin_token');
        if (token) setupWebSocket(token);
        fetchData();
      }
    } catch (e) {
      console.error("Auth check failed", e);
    } finally {
      setLoading(false);
    }
  };

  const setupWebSocket = (token: string) => {
    console.log("Setting up WebSocket...");
    const newSocket = io({
      auth: { token },
      transports: ['websocket']
    });

    newSocket.on('connect', () => {
      console.log("WebSocket connected successfully.");
    });

    newSocket.on('connect_error', (err) => {
      console.error("WebSocket connection error:", err);
    });

    newSocket.on('new_lead', (lead: Lead) => {
      console.log("New lead received via WebSocket:", lead);
      setLeads(prev => [lead, ...prev]);
      setNotification({ message: `New Lead: ${lead.name || lead.email}`, type: 'lead' });
      setTimeout(() => setNotification(null), 5000);
    });

    newSocket.on('new_order', (order: Order) => {
      console.log("New order received via WebSocket:", order);
      setOrders(prev => [order, ...prev]);
      setNotification({ message: `New Order: $${(order.amount / 100).toFixed(2)}`, type: 'order' });
      setTimeout(() => setNotification(null), 5000);
    });

    setSocket(newSocket);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    console.log("Attempting login...");
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (data.success) {
        console.log("Login successful, token received.");
        localStorage.setItem('admin_token', data.token);
        setIsAuthenticated(true);
        setupWebSocket(data.token);
        fetchData();
      } else {
        console.warn("Login failed: Invalid password.");
        setLoginError('Invalid password');
      }
    } catch (e) {
      console.error("Login request failed", e);
      setLoginError('Connection failed');
    }
  };

  const handleLogout = async () => {
    console.log("Logging out...");
    await fetch('/api/admin/logout', { method: 'POST' });
    localStorage.removeItem('admin_token');
    socket?.disconnect();
    setIsAuthenticated(false);
    console.log("Logged out successfully.");
    navigate('/');
  };

  const updateLead = async (id: number, updates: Partial<Lead>) => {
    console.log(`Updating lead ${id}...`, updates);
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        console.log(`Lead ${id} updated successfully.`);
        setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
        if (selectedLead?.id === id) {
          setSelectedLead(prev => prev ? { ...prev, ...updates } : null);
        }
      } else {
        console.error(`Failed to update lead ${id}:`, res.statusText);
      }
    } catch (e) {
      console.error(`Error updating lead ${id}:`, e);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCreateOrder = async (e: FormEvent) => {
    e.preventDefault();
    console.log("Creating new order...", newOrder);
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...newOrder,
          amount: Math.round(newOrder.amount * 100) // Convert to cents
        })
      });
      if (res.ok) {
        console.log("Order created successfully.");
        setIsOrderModalOpen(false);
        setNewOrder({ email: '', amount: 0, plan: 'Growth Follow-Up System', status: 'paid' });
        fetchData();
      } else {
        console.error("Failed to create order:", res.statusText);
      }
    } catch (e) {
      console.error("Error creating order:", e);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddProspect = async (e: FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newProspect, status: 'prospect' })
      });
      setIsAddProspectModalOpen(false);
      setNewProspect({ name: '', email: '', businessName: '', phone: '', revenue: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddClient = async (e: FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('adminToken');
      await fetch('/api/admin/clients', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...newClient, status: 'active' })
      });
      setIsAddClientModalOpen(false);
      setNewClient({ businessName: '', contactName: '', email: '', phone: '', plan: 'Growth Follow-Up System' });
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddProject = async (e: FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('adminToken');
      await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...newProject, status: 'active', progress: 0 })
      });
      setIsAddProjectModalOpen(false);
      setNewProject({ clientId: '', name: '', deadline: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('adminToken');
      await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...newTask, status: 'pending' })
      });
      setIsAddTaskModalOpen(false);
      setNewTask({ projectId: '', title: '', priority: 'medium', dueDate: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleGenerateContract = async (e: FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const client = clients.find(c => c.id === parseInt(newContract.clientId));
      if (!client) return;

      const contractData = {
        ...newContract,
        agencyName: agencySettings.agency_name,
        agencyEmail: agencySettings.support_email,
        clientName: client.contactName,
        businessName: client.businessName,
        clientEmail: client.email,
        contactName: client.contactName,
        status: 'active'
      };

      const res = await fetch('/api/admin/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contractData)
      });

      if (res.ok) {
        const content = generateContractContent(contractData);
        const blob = new Blob([content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Contract_${client.businessName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        setIsGenerateContractModalOpen(false);
        setNewContract({ 
          clientId: '', 
          serviceDescription: '', 
          fee: 0, 
          startDate: new Date().toISOString().split('T')[0], 
          endDate: '',
          paymentSchedule: '50% upfront, 50% upon completion.',
          state: 'California'
        });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteContract = async (id: number) => {
    if (!confirm('Are you sure you want to delete this contract?')) return;
    try {
      const res = await fetch(`/api/admin/contracts/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAiSubmit = async (e?: FormEvent, query?: string) => {
    if (e) e.preventDefault();
    const q = query || aiQuery;
    if (!q.trim()) return;

    setIsAiLoading(true);
    setAiResponse('');
    
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/admin/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ query: q })
      });

      if (res.ok) {
        const data = await res.json();
        setAiResponse(data.response);
      } else {
        setAiResponse('Error communicating with AI assistant.');
      }
    } catch (error) {
      console.error('AI Error:', error);
      setAiResponse('Failed to connect to AI service.');
    } finally {
      setIsAiLoading(false);
      setAiQuery('');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    console.log("Saving agency settings...", agencySettings);
    setSaveStatus(null);
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...agencySettings,
          admin_password: newPassword || undefined
        })
      });
      if (res.ok) {
        console.log("Settings saved successfully.");
        setSaveStatus({ type: 'success', message: 'Settings updated successfully' });
        setNewPassword('');
        setTimeout(() => setSaveStatus(null), 3000);
      } else {
        console.error("Failed to save settings:", res.statusText);
        setSaveStatus({ type: 'error', message: 'Failed to update settings' });
      }
    } catch (e) {
      console.error("Error saving settings:", e);
      setSaveStatus({ type: 'error', message: 'Connection error' });
    } finally {
      setIsUpdating(false);
    }
  };
  const handleExportLeads = () => {
    const headers = ['Name', 'Email', 'Phone', 'Business', 'Revenue', 'Status', 'Date', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...leads.map(l => [
        `"${l.name || ''}"`,
        `"${l.email}"`,
        `"${l.phone || ''}"`,
        `"${l.businessName || ''}"`,
        `"${l.revenue || ''}"`,
        `"${l.status}"`,
        `"${new Date(l.createdAt).toLocaleDateString()}"`,
        `"${(l.notes || '').replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `leads_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Data Fetching ---
  const fetchData = async () => {
    console.log("Fetching Admin Data...");
    setLoading(true);
    try {
      // Fetch core data first
      const [leadsRes, ordersRes, settingsRes, clientsRes, projectsRes, tasksRes, contractsRes] = await Promise.all([
        fetch('/api/admin/leads'),
        fetch('/api/admin/orders'),
        fetch('/api/admin/settings'),
        fetch('/api/admin/clients'),
        fetch('/api/admin/projects'),
        fetch('/api/admin/tasks'),
        fetch('/api/admin/contracts')
      ]);

      if (leadsRes.ok && ordersRes.ok && settingsRes.ok) {
        setLeads(await leadsRes.json());
        setOrders(await ordersRes.json());
        const settings = await settingsRes.json();
        setAgencySettings(settings);
        
        if (clientsRes.ok) setClients(await clientsRes.json());
        if (projectsRes.ok) setProjects(await projectsRes.json());
        if (tasksRes.ok) setTasks(await tasksRes.json());
        if (contractsRes.ok) setContracts(await contractsRes.json());

        // Now fetch integration data if tokens exist
        const integrationPromises = [];
        
        if (settings.calendly_token || settings.calendly_url) {
          integrationPromises.push(fetch('/api/admin/calendly/events').then(res => res.ok ? res.json() : []));
        } else {
          integrationPromises.push(Promise.resolve([]));
        }

        if (settings.hubspot_access_token) {
          integrationPromises.push(fetch('/api/admin/hubspot/contacts').then(res => res.ok ? res.json() : []));
        } else {
          integrationPromises.push(Promise.resolve([]));
        }

        if (settings.square_access_token) {
          integrationPromises.push(fetch('/api/admin/square/payments').then(res => res.ok ? res.json() : []));
        } else {
          integrationPromises.push(Promise.resolve([]));
        }

        const [calendlyData, hubspotData, squareData] = await Promise.all(integrationPromises);
        setCalendlyEvents(calendlyData);
        setHubspotContacts(hubspotData);
        setSquarePayments(squareData);
      }

      if (clientsRes.ok) setClients(await clientsRes.json());
      if (projectsRes.ok) setProjects(await projectsRes.json());
      if (tasksRes.ok) setTasks(await tasksRes.json());

    } catch (e) {
      console.error("Failed to fetch admin data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("Agency OS Admin Dashboard v2.0 Loaded");
    checkAuth();
  }, []);

  // --- Analytics Calculations ---
  const totalRevenue = orders.reduce((sum, o) => sum + o.amount, 0) / 100;
  const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
  const conversionRate = leads.length > 0 ? (orders.length / leads.length) * 100 : 0;
  const clv = orders.length > 0 ? totalRevenue / Array.from(new Set(orders.map(o => o.email))).length : 0;

  const chartData = orders.slice(0, 7).reverse().map(o => ({
    date: new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    amount: o.amount / 100
  }));

  const leadStatusData = [
    { name: 'New', value: leads.filter(l => l.status === 'new').length, color: '#3b82f6' },
    { name: 'Contacted', value: leads.filter(l => l.status === 'contacted').length, color: '#8b5cf6' },
    { name: 'Qualified', value: leads.filter(l => l.status === 'qualified').length, color: '#10b981' },
    { name: 'Lost', value: leads.filter(l => l.status === 'lost').length, color: '#f43f5e' },
  ].filter(d => d.value > 0);

  const revenueRangeData = [
    { name: '0-5k', value: leads.filter(l => l.revenue === '0-5k').length, color: '#94a3b8' },
    { name: '5k-15k', value: leads.filter(l => l.revenue === '5k-15k').length, color: '#3b82f6' },
    { name: '15k-40k', value: leads.filter(l => l.revenue === '15k-40k').length, color: '#8b5cf6' },
    { name: '40k+', value: leads.filter(l => l.revenue === '40k+').length, color: '#10b981' },
  ].filter(d => d.value > 0);

  // --- Render Login ---
  if (!isAuthenticated && !loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-blue-900/40">
              <Shield size={32} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Admin Access</h1>
            <p className="text-slate-500">Enter your credentials to manage {agencySettings.agency_name}</p>
          </div>

          <form onSubmit={handleLogin} className="bg-slate-900 border border-slate-800 rounded-[2rem] p-8 shadow-2xl">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Admin Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-4 py-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              {loginError && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-sm flex items-center gap-2">
                  <AlertCircle size={16} />
                  {loginError}
                </div>
              )}

              <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20"
              >
                Sign In
              </button>
            </div>
          </form>
          
          <div className="text-center mt-8">
            <Link to="/" className="text-slate-500 hover:text-white transition-colors text-sm flex items-center justify-center gap-2">
              <ArrowLeft size={16} />
              Return to Website
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // --- Render Dashboard ---
  return (
    <div className="bg-slate-950 min-h-screen text-slate-50 font-sans flex">
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed lg:static top-0 left-0 h-screen w-64 border-r border-slate-900 bg-slate-950 flex flex-col z-50 transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-8 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold tracking-tight text-white">
            {agencySettings.agency_name.split(' ')[0]} <span className="text-blue-500">{agencySettings.agency_name.split(' ').slice(1).join(' ')}</span>
          </Link>
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 -mr-4 hover:bg-slate-900 rounded-lg text-slate-400 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-grow px-4 space-y-1 overflow-y-auto custom-scrollbar pb-8">
          <SidebarLink 
            active={activeTab === 'overview'} 
            onClick={() => { setActiveTab('overview'); setIsMobileMenuOpen(false); }} 
            icon={LayoutDashboard} 
            label="Overview" 
          />
          <div className="pt-4 pb-2 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600">Growth & Sales</div>
          <SidebarLink 
            active={activeTab === 'prospects'} 
            onClick={() => { setActiveTab('prospects'); setIsMobileMenuOpen(false); }} 
            icon={Target} 
            label="Prospects" 
          />
          <SidebarLink 
            active={activeTab === 'leads'} 
            onClick={() => { setActiveTab('leads'); setIsMobileMenuOpen(false); }} 
            icon={Users} 
            label="Leads Pipeline" 
          />
          <SidebarLink 
            active={activeTab === 'outreach'} 
            onClick={() => { setActiveTab('outreach'); setIsMobileMenuOpen(false); }} 
            icon={MessageSquare} 
            label="Outreach Tracker" 
          />
          {agencySettings.hubspot_access_token && (
            <SidebarLink 
              active={activeTab === 'hubspot'} 
              onClick={() => { setActiveTab('hubspot'); setIsMobileMenuOpen(false); }} 
              icon={Database} 
              label="HubSpot CRM" 
            />
          )}
          
          <div className="pt-4 pb-2 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600">Operations</div>
          <SidebarLink 
            active={activeTab === 'clients'} 
            onClick={() => { setActiveTab('clients'); setIsMobileMenuOpen(false); }} 
            icon={Briefcase} 
            label="Clients" 
          />
          <SidebarLink 
            active={activeTab === 'projects'} 
            onClick={() => { setActiveTab('projects'); setIsMobileMenuOpen(false); }} 
            icon={ClipboardList} 
            label="Projects" 
          />
          <SidebarLink 
            active={activeTab === 'onboarding'} 
            onClick={() => { setActiveTab('onboarding'); setIsMobileMenuOpen(false); }} 
            icon={UserPlus} 
            label="Onboarding" 
          />
          <SidebarLink 
            active={activeTab === 'tasks'} 
            onClick={() => { setActiveTab('tasks'); setIsMobileMenuOpen(false); }} 
            icon={CheckSquare} 
            label="Tasks" 
          />
          
          <div className="pt-4 pb-2 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600">Financials</div>
          <SidebarLink 
            active={activeTab === 'payments'} 
            onClick={() => { setActiveTab('payments'); setIsMobileMenuOpen(false); }} 
            icon={DollarSign} 
            label="Payments" 
          />
          <SidebarLink 
            active={activeTab === 'contracts'} 
            onClick={() => { setActiveTab('contracts'); setIsMobileMenuOpen(false); }} 
            icon={FileCheck} 
            label="Contracts" 
          />
          {agencySettings.square_access_token && (
            <SidebarLink 
              active={activeTab === 'square'} 
              onClick={() => { setActiveTab('square'); setIsMobileMenuOpen(false); }} 
              icon={CreditCard} 
              label="Square Payments" 
            />
          )}
          
          <div className="pt-4 pb-2 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600">Resources</div>
          <SidebarLink 
            active={activeTab === 'calendar'} 
            onClick={() => { setActiveTab('calendar'); setIsMobileMenuOpen(false); }} 
            icon={Calendar} 
            label="Calendar" 
          />
          <SidebarLink 
            active={activeTab === 'assets'} 
            onClick={() => { setActiveTab('assets'); setIsMobileMenuOpen(false); }} 
            icon={ImageIcon} 
            label="Content & Assets" 
          />
          <SidebarLink 
            active={activeTab === 'ai'} 
            onClick={() => { setActiveTab('ai'); setIsMobileMenuOpen(false); }} 
            icon={Sparkles} 
            label="AI Assistant" 
          />
          
          <div className="pt-4 pb-2 px-4 text-[10px] font-black uppercase tracking-widest text-slate-600">System</div>
          <SidebarLink 
            active={activeTab === 'reports'} 
            onClick={() => { setActiveTab('reports'); setIsMobileMenuOpen(false); }} 
            icon={PieChartIcon} 
            label="Reports" 
          />
          <SidebarLink 
            active={activeTab === 'settings'} 
            onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); }} 
            icon={Settings} 
            label="Settings" 
          />
        </nav>

        <div className="p-4 border-t border-slate-900">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-all font-bold"
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow min-h-screen flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 py-4 px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-colors lg:hidden"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-xl font-bold text-white capitalize">{activeTab}</h2>
            {loading && <RefreshCw size={16} className="text-blue-500 animate-spin" />}
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-all w-64"
              />
            </div>
            <button onClick={fetchData} className="p-2 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-colors">
              <RefreshCw size={20} />
            </button>
          </div>
        </header>

        <div className="p-4 md:p-8">
          <AnimatePresence>
            {notification && (
              <motion.div
                initial={{ opacity: 0, y: -20, x: '-50%' }}
                animate={{ opacity: 1, y: 0, x: '-50%' }}
                exit={{ opacity: 0, y: -20, x: '-50%' }}
                className={`fixed top-24 left-1/2 z-[100] px-6 py-3 rounded-full shadow-2xl border flex items-center gap-3 ${
                  notification.type === 'lead' ? 'bg-blue-600 border-blue-400' : 'bg-emerald-600 border-emerald-400'
                }`}
              >
                {notification.type === 'lead' ? <Users size={18} /> : <DollarSign size={18} />}
                <span className="font-bold text-white">{notification.message}</span>
                <button onClick={() => setNotification(null)} className="ml-2 hover:opacity-70">
                  <X size={16} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard 
                    title="Total Revenue" 
                    value={`$${totalRevenue.toLocaleString()}`} 
                    change={12.5} 
                    icon={TrendingUp} 
                    color="bg-emerald-500/10 text-emerald-500" 
                  />
                  <StatCard 
                    title="Total Leads" 
                    value={leads.length} 
                    change={8.2} 
                    icon={Users} 
                    color="bg-blue-500/10 text-blue-500" 
                  />
                  <StatCard 
                    title="Customer LTV" 
                    value={`$${clv.toFixed(0)}`} 
                    change={3.4} 
                    icon={CheckCircle2} 
                    color="bg-violet-500/10 text-violet-500" 
                  />
                  <StatCard 
                    title="Conversion Rate" 
                    value={`${conversionRate.toFixed(1)}%`} 
                    change={5.1} 
                    icon={Clock} 
                    color="bg-amber-500/10 text-amber-500" 
                  />
                </div>

                {/* Charts Section */}
                <div className="grid lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-lg font-bold text-white">Revenue Growth</h3>
                      <select className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-400 focus:outline-none">
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                      </select>
                    </div>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                          <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                            itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                          />
                          <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-8">Lead Status</h3>
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={leadStatusData}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {leadStatusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                            itemStyle={{ color: '#fff' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-3 mt-4">
                      {leadStatusData.map((status) => (
                        <div key={status.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: status.color }} />
                            <span className="text-sm text-slate-400 font-medium">{status.name}</span>
                          </div>
                          <span className="text-sm font-bold text-white">{status.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-8">Leads by Revenue</h3>
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueRangeData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                            itemStyle={{ color: '#fff' }}
                          />
                          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                            {revenueRangeData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-3 mt-4">
                      {revenueRangeData.map((range) => (
                        <div key={range.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: range.color }} />
                            <span className="text-sm text-slate-400 font-medium">{range.name}</span>
                          </div>
                          <span className="text-sm font-bold text-white">{range.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">Recent Activity</h3>
                    <button 
                      onClick={() => setActiveTab('prospects')}
                      className="text-blue-500 text-sm font-bold hover:text-blue-400 transition-colors"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y divide-slate-800">
                    {leads.slice(0, 5).map((lead) => (
                      <div 
                        key={lead.id} 
                        onClick={() => setSelectedLead(lead)}
                        className="p-6 flex items-center justify-between hover:bg-slate-800/30 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                            <Users size={18} />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">New Lead: {lead.name}</div>
                            <div className="text-xs text-slate-500">{lead.businessName} • {new Date(lead.createdAt).toLocaleTimeString()}</div>
                          </div>
                        </div>
                        <div className="text-xs font-bold text-blue-500 bg-blue-500/10 px-3 py-1 rounded-full uppercase tracking-wider">
                          New
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'prospects' && (
              <motion.div 
                key="prospects"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Prospecting List</h3>
                  <button 
                    onClick={() => setIsAddProspectModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold text-white hover:bg-blue-500 transition-all"
                  >
                    <UserPlus size={16} />
                    Add Prospect
                  </button>
                </div>
                <div className="p-12 text-center text-slate-500">
                  <Target size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="font-bold text-white">No prospects added yet</p>
                  <p className="text-xs max-w-xs mx-auto mt-2">Start adding local roofing companies to your outreach list to grow your pipeline.</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'clients' && (
              <motion.div 
                key="clients"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Active Clients</h3>
                  <button 
                    onClick={() => setIsAddClientModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold text-white hover:bg-blue-500 transition-all"
                  >
                    <Briefcase size={16} />
                    New Client
                  </button>
                </div>
                {clients.length === 0 ? (
                  <div className="p-12 text-center text-slate-500">
                    <Briefcase size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-bold text-white">No active clients</p>
                    <p className="text-xs mt-2">When a lead converts, they will appear here as a client.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-950 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                        <tr>
                          <th className="p-6">Company</th>
                          <th className="p-6">Contact</th>
                          <th className="p-6">Plan</th>
                          <th className="p-6">Status</th>
                          <th className="p-6"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {clients.map((client) => (
                          <tr key={client.id} className="hover:bg-slate-800/30 transition-colors group">
                            <td className="p-6">
                              <div className="font-bold text-white">{client.businessName}</div>
                              <div className="text-slate-500 text-xs">Client since {new Date(client.createdAt).toLocaleDateString()}</div>
                            </td>
                            <td className="p-6">
                              <div className="text-slate-300 font-medium">{client.contactName}</div>
                              <div className="text-slate-500 text-xs">{client.email}</div>
                            </td>
                            <td className="p-6">
                              <div className="text-blue-400 font-bold">{client.plan}</div>
                            </td>
                            <td className="p-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                client.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'
                              }`}>
                                {client.status}
                              </span>
                            </td>
                            <td className="p-6 text-right">
                              <button className="p-2 text-slate-600 hover:text-white transition-colors">
                                <MoreVertical size={18} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'projects' && (
              <motion.div 
                key="projects"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Active Projects</h3>
                  <button 
                    onClick={() => setIsAddProjectModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold text-white hover:bg-blue-500 transition-all"
                  >
                    <ClipboardList size={16} />
                    New Project
                  </button>
                </div>
                {projects.length === 0 ? (
                  <div className="p-12 text-center text-slate-500">
                    <ClipboardList size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-bold text-white">No active projects</p>
                    <p className="text-xs mt-2">Create a project to start tracking deliverables for your clients.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-950 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                        <tr>
                          <th className="p-6">Project Name</th>
                          <th className="p-6">Client</th>
                          <th className="p-6">Progress</th>
                          <th className="p-6">Status</th>
                          <th className="p-6">Deadline</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {projects.map((project) => (
                          <tr key={project.id} className="hover:bg-slate-800/30 transition-colors group">
                            <td className="p-6">
                              <div className="font-bold text-white">{project.name}</div>
                              <div className="text-slate-500 text-xs">Created {new Date(project.createdAt).toLocaleDateString()}</div>
                            </td>
                            <td className="p-6">
                              <div className="text-slate-300 font-medium">{project.clientName}</div>
                            </td>
                            <td className="p-6">
                              <div className="w-full max-w-[100px]">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-[10px] font-bold text-slate-500">{project.progress}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-blue-500 rounded-full" 
                                    style={{ width: `${project.progress}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td className="p-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                project.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'
                              }`}>
                                {project.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-6 text-slate-500 font-medium">
                              {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'onboarding' && (
              <motion.div 
                key="onboarding"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Client Onboarding</h3>
                </div>
                <div className="p-12 text-center text-slate-500">
                  <UserPlus size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="font-bold text-white">No clients in onboarding</p>
                  <p className="text-xs mt-2">Track the progress of new clients as they move through your setup process.</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'tasks' && (
              <motion.div 
                key="tasks"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Task Management</h3>
                  <button 
                    onClick={() => setIsAddTaskModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold text-white hover:bg-blue-500 transition-all"
                  >
                    <CheckSquare size={16} />
                    New Task
                  </button>
                </div>
                {tasks.length === 0 ? (
                  <div className="p-12 text-center text-slate-500">
                    <CheckSquare size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-bold text-white">No tasks assigned</p>
                    <p className="text-xs mt-2">Break down projects into actionable tasks for your team.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-950 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                        <tr>
                          <th className="p-6">Task</th>
                          <th className="p-6">Project</th>
                          <th className="p-6">Priority</th>
                          <th className="p-6">Status</th>
                          <th className="p-6">Due Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {tasks.map((task) => (
                          <tr key={task.id} className="hover:bg-slate-800/30 transition-colors group">
                            <td className="p-6">
                              <div className="font-bold text-white">{task.title}</div>
                            </td>
                            <td className="p-6">
                              <div className="text-slate-300 font-medium">{task.projectName}</div>
                            </td>
                            <td className="p-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                task.priority === 'urgent' ? 'bg-rose-500/10 text-rose-500' :
                                task.priority === 'high' ? 'bg-orange-500/10 text-orange-500' :
                                'bg-slate-500/10 text-slate-500'
                              }`}>
                                {task.priority}
                              </span>
                            </td>
                            <td className="p-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                task.status === 'done' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'
                              }`}>
                                {task.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-6 text-slate-500 font-medium">
                              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'leads' && (
              <motion.div 
                key="leads"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">All Leads</h3>
                  <div className="flex items-center gap-4">
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg text-sm font-bold text-slate-300 hover:bg-slate-700 transition-all">
                      <Filter size={16} />
                      Filter
                    </button>
                    <button 
                      onClick={handleExportLeads}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold text-white hover:bg-blue-500 transition-all"
                    >
                      <Download size={16} />
                      Export
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-950 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                      <tr>
                        <th className="p-6">Contact Info</th>
                        <th className="p-6">Business Details</th>
                        <th className="p-6">Status</th>
                        <th className="p-6">Date</th>
                        <th className="p-6"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {leads.filter(l => l.name?.toLowerCase().includes(searchQuery.toLowerCase()) || l.email?.toLowerCase().includes(searchQuery.toLowerCase())).map((lead) => (
                        <tr 
                          key={lead.id} 
                          onClick={() => setSelectedLead(lead)}
                          className="hover:bg-slate-800/30 transition-colors group cursor-pointer"
                        >
                          <td className="p-6">
                            <div className="font-bold text-white">{lead.name || 'Anonymous'}</div>
                            <div className="text-slate-500 text-xs">{lead.email}</div>
                          </td>
                          <td className="p-6">
                            <div className="text-slate-300 font-medium">{lead.businessName || '-'}</div>
                            <div className="text-slate-500 text-xs">{lead.revenue || 'Revenue N/A'}</div>
                          </td>
                          <td className="p-6">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              lead.status === 'new' ? 'bg-blue-500/10 text-blue-500' :
                              lead.status === 'contacted' ? 'bg-violet-500/10 text-violet-500' :
                              lead.status === 'qualified' ? 'bg-emerald-500/10 text-emerald-500' :
                              'bg-slate-500/10 text-slate-500'
                            }`}>
                              {lead.status}
                            </span>
                          </td>
                          <td className="p-6 text-slate-500 font-medium">
                            {new Date(lead.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-6 text-right">
                            <button className="p-2 text-slate-600 hover:text-white transition-colors">
                              <MoreVertical size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'payments' && (
              <motion.div 
                key="payments"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Transaction History</h3>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setIsOrderModalOpen(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold text-white hover:bg-blue-500 transition-all"
                    >
                      <DollarSign size={16} />
                      Record Sale
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-950 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                      <tr>
                        <th className="p-6">Customer</th>
                        <th className="p-6">Plan Details</th>
                        <th className="p-6">Amount</th>
                        <th className="p-6">Transaction ID</th>
                        <th className="p-6">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {orders.map((order) => (
                        <tr 
                          key={order.id} 
                          onClick={() => setSelectedOrder(order)}
                          className="hover:bg-slate-800/30 transition-colors cursor-pointer"
                        >
                          <td className="p-6">
                            <div className="font-bold text-white">{order.email}</div>
                            <div className="text-[10px] text-emerald-500 font-black uppercase tracking-widest mt-1">Verified Customer</div>
                          </td>
                          <td className="p-6">
                            <div className="text-slate-300 font-bold">{order.plan}</div>
                            <div className="text-slate-500 text-xs">Monthly Subscription</div>
                          </td>
                          <td className="p-6">
                            <div className="text-white font-black font-mono">${(order.amount / 100).toLocaleString()}</div>
                          </td>
                          <td className="p-6 font-mono text-[10px] text-slate-500">
                            {order.stripePaymentIntentId || 'N/A'}
                          </td>
                          <td className="p-6 text-slate-500 font-medium">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'contracts' && (
              <motion.div 
                key="contracts"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Client Contracts</h3>
                  <button 
                    onClick={() => setIsGenerateContractModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold text-white hover:bg-blue-500 transition-all"
                  >
                    <FileCheck size={16} />
                    Generate Contract
                  </button>
                </div>
                {contracts.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-950 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                        <tr>
                          <th className="p-6">Client</th>
                          <th className="p-6">Service</th>
                          <th className="p-6">Fee</th>
                          <th className="p-6">Dates</th>
                          <th className="p-6">Status</th>
                          <th className="p-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {contracts.map((contract) => (
                          <tr key={contract.id} className="hover:bg-slate-800/50 transition-colors group">
                            <td className="p-6">
                              <div className="font-bold text-white">{contract.clientName}</div>
                            </td>
                            <td className="p-6">
                              <div className="text-slate-300 truncate max-w-[200px]">{contract.serviceDescription}</div>
                            </td>
                            <td className="p-6 font-mono text-emerald-500 font-bold">
                              ${contract.fee.toLocaleString()}
                            </td>
                            <td className="p-6 text-slate-400 text-xs">
                              {new Date(contract.startDate).toLocaleDateString()} - {contract.endDate ? new Date(contract.endDate).toLocaleDateString() : 'Ongoing'}
                            </td>
                            <td className="p-6">
                              <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-500">
                                {contract.status}
                              </span>
                            </td>
                            <td className="p-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button 
                                  onClick={() => {
                                    const content = generateContractContent({
                                      ...contract,
                                      agencyName: agencySettings.agency_name,
                                      agencyAddress: '[Agency Address]',
                                      agencyEmail: agencySettings.support_email,
                                      businessName: contract.clientName,
                                      contactName: contract.clientName,
                                      paymentSchedule: '50% upfront, 50% upon completion.',
                                      state: 'California'
                                    });
                                    const blob = new Blob([content], { type: 'text/plain' });
                                    const url = window.URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `Contract_${contract.clientName.replace(/\s+/g, '_')}.txt`;
                                    document.body.appendChild(a);
                                    a.click();
                                    window.URL.revokeObjectURL(url);
                                    document.body.removeChild(a);
                                  }}
                                  className="p-2 text-slate-400 hover:text-white transition-colors"
                                  title="Download"
                                >
                                  <Download size={16} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteContract(contract.id)}
                                  className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                  title="Delete"
                                >
                                  <X size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-500">
                    <FileCheck size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-bold text-white">No contracts found</p>
                    <p className="text-xs mt-2">Manage your legal agreements and e-signatures here.</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'calendar' && (
              <motion.div 
                key="calendar"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Upcoming Strategy Calls</h3>
                  <div className="flex items-center gap-4">
                    <a 
                      href="https://calendly.com/app/scheduled_events/user/me" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg text-sm font-bold text-slate-300 hover:bg-slate-700 transition-all"
                    >
                      <Calendar size={16} />
                      Manage on Calendly
                    </a>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-950 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                      <tr>
                        <th className="p-6">Event Type</th>
                        <th className="p-6">Time</th>
                        <th className="p-6">Status</th>
                        <th className="p-6">Participants</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {calendlyEvents.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-12 text-center text-slate-500">
                            <Calendar size={48} className="mx-auto mb-4 opacity-20" />
                            <p className="font-bold">No upcoming events found</p>
                            <p className="text-xs">Make sure your CALENDLY_API_TOKEN is set correctly.</p>
                          </td>
                        </tr>
                      ) : (
                        calendlyEvents.map((event) => (
                          <tr key={event.uri} className="hover:bg-slate-800/30 transition-colors">
                            <td className="p-6">
                              <div className="font-bold text-white">{event.name}</div>
                              <div className="text-xs text-slate-500">Calendly Event</div>
                            </td>
                            <td className="p-6">
                              <div className="text-slate-300 font-medium">
                                {new Date(event.start_time).toLocaleDateString()}
                              </div>
                              <div className="text-xs text-slate-500">
                                {new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                                {new Date(event.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </td>
                            <td className="p-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                event.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'
                              }`}>
                                {event.status}
                              </span>
                            </td>
                            <td className="p-6">
                              <div className="flex -space-x-2">
                                {Array.from({ length: event.invitees_counter.active }).map((_, i) => (
                                  <div key={i} className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold text-slate-400">
                                    P{i+1}
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'hubspot' && (
              <motion.div 
                key="hubspot"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">HubSpot Contacts</h3>
                  <div className="flex items-center gap-4">
                    <a 
                      href={`https://app.hubspot.com/contacts/${agencySettings.hubspot_portal_id}/contacts/list/view/all/`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-orange-600 rounded-lg text-sm font-bold text-white hover:bg-orange-500 transition-all"
                    >
                      <Database size={16} />
                      Open HubSpot
                    </a>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-950 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                      <tr>
                        <th className="p-6">Contact</th>
                        <th className="p-6">Email</th>
                        <th className="p-6">Company</th>
                        <th className="p-6">Created</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {hubspotContacts.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-12 text-center text-slate-500">
                            <Database size={48} className="mx-auto mb-4 opacity-20" />
                            <p className="font-bold">No HubSpot contacts found</p>
                            <p className="text-xs">Ensure your HubSpot Access Token and Portal ID are configured in Settings.</p>
                          </td>
                        </tr>
                      ) : (
                        hubspotContacts.map((contact) => (
                          <tr key={contact.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="p-6">
                              <div className="font-bold text-white">
                                {contact.properties.firstname} {contact.properties.lastname}
                              </div>
                              <div className="text-xs text-slate-500">ID: {contact.id}</div>
                            </td>
                            <td className="p-6">
                              <div className="text-slate-300">{contact.properties.email}</div>
                            </td>
                            <td className="p-6">
                              <div className="text-slate-300">{contact.properties.company || 'N/A'}</div>
                            </td>
                            <td className="p-6 text-slate-500 font-medium">
                              {new Date(contact.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'square' && (
              <motion.div 
                key="square"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Square Transactions</h3>
                  <div className="flex items-center gap-4">
                    <a 
                      href={`https://squareup.com/dashboard/sales/transactions`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg text-sm font-bold text-slate-300 hover:bg-slate-700 transition-all"
                    >
                      <CreditCard size={16} />
                      Open Square Dashboard
                    </a>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-950 text-slate-500 uppercase text-[10px] font-black tracking-widest">
                      <tr>
                        <th className="p-6">Transaction ID</th>
                        <th className="p-6">Amount</th>
                        <th className="p-6">Status</th>
                        <th className="p-6">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {squarePayments.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-12 text-center text-slate-500">
                            <CreditCard size={48} className="mx-auto mb-4 opacity-20" />
                            <p className="font-bold">No Square transactions found</p>
                            <p className="text-xs">Ensure your Square Access Token and Location ID are configured in Settings.</p>
                          </td>
                        </tr>
                      ) : (
                        squarePayments.map((payment) => (
                          <tr key={payment.id} className="hover:bg-slate-800/30 transition-colors">
                            <td className="p-6">
                              <div className="font-bold text-white">{payment.id}</div>
                              <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mt-1">
                                {payment.source_type}
                              </div>
                            </td>
                            <td className="p-6">
                              <div className="text-white font-black font-mono">
                                {new Intl.NumberFormat('en-US', { style: 'currency', currency: payment.amount_money.currency }).format(payment.amount_money.amount / 100)}
                              </div>
                            </td>
                            <td className="p-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                payment.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'
                              }`}>
                                {payment.status}
                              </span>
                            </td>
                            <td className="p-6 text-slate-500 font-medium">
                              {new Date(payment.created_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {activeTab === 'assets' && (
              <motion.div 
                key="assets"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Content & Assets</h3>
                  <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold text-white hover:bg-blue-500 transition-all">
                    <ImageIcon size={16} />
                    Upload Asset
                  </button>
                </div>
                <div className="p-12 text-center text-slate-500">
                  <ImageIcon size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="font-bold text-white">No assets uploaded</p>
                  <p className="text-xs mt-2">Store brand assets, logos, and marketing materials for your clients.</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'outreach' && (
              <motion.div 
                key="outreach"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Outreach Tracker</h3>
                </div>
                <div className="p-12 text-center text-slate-500">
                  <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="font-bold text-white">No outreach activity</p>
                  <p className="text-xs mt-2">Track your cold emails, calls, and LinkedIn outreach here.</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'reports' && (
              <motion.div 
                key="reports"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Agency Reports</h3>
                </div>
                <div className="p-12 text-center text-slate-500">
                  <PieChartIcon size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="font-bold text-white">No reports generated</p>
                  <p className="text-xs mt-2">Detailed business intelligence and growth metrics will appear here.</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'ai' && (
              <motion.div 
                key="ai"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">AI Agency Assistant</h3>
                </div>
                <div className="p-8 space-y-4">
                  <div className="p-6 bg-blue-600/10 border border-blue-600/20 rounded-2xl">
                    <div className="flex items-center gap-3 mb-4">
                      <Sparkles className="text-blue-500" />
                      <h4 className="font-bold text-white">How can I help you today?</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button 
                        onClick={() => handleAiSubmit(undefined, "Draft a personalized cold email for a roofing company.")}
                        className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-left hover:border-blue-500 transition-all"
                      >
                        <div className="text-sm font-bold text-white mb-1">Draft Outreach Email</div>
                        <div className="text-xs text-slate-500">Generate a personalized cold email for a roofing company.</div>
                      </button>
                      <button 
                        onClick={() => handleAiSubmit(undefined, "Analyze my current lead pipeline and give me insights on conversion opportunities.")}
                        className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-left hover:border-blue-500 transition-all"
                      >
                        <div className="text-sm font-bold text-white mb-1">Analyze Lead Pipeline</div>
                        <div className="text-xs text-slate-500">Get insights on your current leads and conversion opportunities.</div>
                      </button>
                    </div>
                  </div>
                  
                  {aiResponse && (
                    <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl text-white whitespace-pre-wrap">
                      {aiResponse}
                    </div>
                  )}

                  <form onSubmit={handleAiSubmit} className="relative">
                    <input 
                      type="text" 
                      value={aiQuery}
                      onChange={(e) => setAiQuery(e.target.value)}
                      disabled={isAiLoading}
                      placeholder="Ask the AI assistant anything..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-blue-500 transition-all disabled:opacity-50"
                    />
                    <button 
                      type="submit"
                      disabled={isAiLoading || !aiQuery.trim()}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-blue-600 p-2 rounded-lg text-white disabled:opacity-50"
                    >
                      {isAiLoading ? <RefreshCw size={20} className="animate-spin" /> : <ChevronRight size={20} />}
                    </button>
                  </form>
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-2xl space-y-8"
              >
                <form onSubmit={handleSaveSettings} className="space-y-8">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <Shield size={20} className="text-blue-500" />
                      Security Settings
                    </h3>
                    <div className="space-y-6">
                      <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                        <div className="text-sm font-bold text-blue-400 mb-1">Admin Password</div>
                        <p className="text-xs text-slate-500 mb-4">Update the password used to access this dashboard. Leave blank to keep current password.</p>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
                          <input 
                            type="password" 
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
                            placeholder="New Password"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <CreditCard size={20} className="text-emerald-500" />
                      Square Integration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Location ID</label>
                        <input 
                          type="text" 
                          value={agencySettings.square_location_id}
                          onChange={(e) => setAgencySettings({...agencySettings, square_location_id: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all" 
                          placeholder="e.g., LXXXXXXXXXXXX"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Access Token</label>
                        <input 
                          type="password" 
                          value={agencySettings.square_access_token}
                          onChange={(e) => setAgencySettings({...agencySettings, square_access_token: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all" 
                          placeholder="EAAA... (Square Access Token)"
                        />
                        <p className="text-xs text-slate-500 mt-1">Used to fetch your Square payments and transactions.</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <Database size={20} className="text-orange-500" />
                      HubSpot Integration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Portal ID</label>
                        <input 
                          type="text" 
                          value={agencySettings.hubspot_portal_id}
                          onChange={(e) => setAgencySettings({...agencySettings, hubspot_portal_id: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all" 
                          placeholder="e.g., 12345678"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Form ID</label>
                        <input 
                          type="text" 
                          value={agencySettings.hubspot_form_id}
                          onChange={(e) => setAgencySettings({...agencySettings, hubspot_form_id: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all" 
                          placeholder="e.g., xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Private App Access Token</label>
                        <input 
                          type="password" 
                          value={agencySettings.hubspot_access_token}
                          onChange={(e) => setAgencySettings({...agencySettings, hubspot_access_token: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all" 
                          placeholder="pat-na1-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                        />
                        <p className="text-xs text-slate-500 mt-1">Required to fetch contacts and deals from HubSpot.</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <Calendar size={20} className="text-blue-500" />
                      Calendly Integration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Personal Access Token</label>
                        <input 
                          type="password" 
                          value={agencySettings.calendly_token}
                          onChange={(e) => setAgencySettings({...agencySettings, calendly_token: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all" 
                          placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                        />
                        <p className="text-xs text-slate-500 mt-1">Used to fetch your scheduled events and strategy calls.</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <FileText size={20} className="text-blue-500" />
                      Agency Profile
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Agency Name</label>
                        <input 
                          type="text" 
                          value={agencySettings.agency_name}
                          onChange={(e) => setAgencySettings({...agencySettings, agency_name: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Support Email</label>
                        <input 
                          type="email" 
                          value={agencySettings.support_email}
                          onChange={(e) => setAgencySettings({...agencySettings, support_email: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all" 
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-500">Calendly URL</label>
                        <input 
                          type="url" 
                          value={agencySettings.calendly_url}
                          onChange={(e) => setAgencySettings({...agencySettings, calendly_url: e.target.value})}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all" 
                          placeholder="https://calendly.com/your-profile"
                        />
                        <p className="text-xs text-slate-500 mt-1">
                          Tip: To show dates and times immediately, use an event-specific URL (e.g., <code className="text-blue-400">https://calendly.com/your-profile/30min</code>) instead of your main profile URL.
                        </p>
                      </div>
                    </div>
                  </div>

                  {saveStatus && (
                    <div className={`p-4 rounded-xl text-sm font-bold flex items-center gap-2 ${
                      saveStatus.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                    }`}>
                      {saveStatus.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                      {saveStatus.message}
                    </div>
                  )}

                  <button 
                    type="submit"
                    disabled={isUpdating}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
                  >
                    {isUpdating ? <RefreshCw size={18} className="animate-spin" /> : <Settings size={18} />}
                    Save All Settings
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Lead Detail Modal */}
      <Modal 
        isOpen={!!selectedLead} 
        onClose={() => setSelectedLead(null)} 
        title="Lead Details"
      >
        {selectedLead && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Contact Name</label>
                  <div className="text-lg font-bold text-white">{selectedLead.name || 'N/A'}</div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Email Address</label>
                  <div className="text-slate-300">{selectedLead.email}</div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Phone Number</label>
                  <div className="text-slate-300">{selectedLead.phone || 'N/A'}</div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Business Name</label>
                  <div className="text-lg font-bold text-white">{selectedLead.businessName || 'N/A'}</div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Monthly Revenue</label>
                  <div className="text-slate-300">{selectedLead.revenue || 'N/A'}</div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Captured On</label>
                  <div className="text-slate-300">{new Date(selectedLead.createdAt).toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 block">Lead Status</label>
              <div className="flex flex-wrap gap-2">
                {(['new', 'contacted', 'qualified', 'lost'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => updateLead(selectedLead.id, { status })}
                    disabled={isUpdating}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                      selectedLead.status === status 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 block">Internal Notes</label>
              <textarea
                defaultValue={selectedLead.notes}
                onBlur={(e) => updateLead(selectedLead.id, { notes: e.target.value })}
                placeholder="Add private notes about this lead..."
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-blue-500 transition-all min-h-[120px]"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Order Detail Modal */}
      <Modal 
        isOpen={!!selectedOrder} 
        onClose={() => setSelectedOrder(null)} 
        title="Order Details"
      >
        {selectedOrder && (
          <div className="space-y-8">
            <div className="flex items-center justify-between p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">Payment Status</div>
                <div className="text-2xl font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="text-emerald-500" />
                  Paid Successfully
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">Amount</div>
                <div className="text-3xl font-black text-white font-mono">${(selectedOrder.amount / 100).toLocaleString()}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Customer Email</label>
                  <div className="text-lg font-bold text-white">{selectedOrder.email}</div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Selected Plan</label>
                  <div className="text-slate-300 font-bold">{selectedOrder.plan}</div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Transaction ID</label>
                  <div className="text-slate-300 font-mono text-xs">{selectedOrder.stripePaymentIntentId || 'Manual Entry'}</div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Order Date</label>
                  <div className="text-slate-300">{new Date(selectedOrder.createdAt).toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800">
              <button 
                onClick={() => {
                  const invoiceContent = `
INVOICE
-------------------
Date: ${new Date(selectedOrder.createdAt).toLocaleString()}
Transaction ID: ${selectedOrder.stripePaymentIntentId || 'Manual Entry'}
Customer: ${selectedOrder.email}
Plan: ${selectedOrder.plan}
Amount: $${(selectedOrder.amount / 100).toFixed(2)}
Status: ${selectedOrder.status}
                  `.trim();
                  const blob = new Blob([invoiceContent], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `invoice_${selectedOrder.id}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Download size={18} />
                Download Invoice (TXT)
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Manual Order Modal */}
      <Modal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        title="Record Manual Sale"
      >
        <form onSubmit={handleCreateOrder} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Customer Email</label>
            <input 
              required
              type="email" 
              value={newOrder.email}
              onChange={(e) => setNewOrder({...newOrder, email: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="customer@example.com"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-500">Amount (USD)</label>
              <input 
                required
                type="number" 
                step="0.01"
                value={newOrder.amount}
                onChange={(e) => setNewOrder({...newOrder, amount: parseFloat(e.target.value)})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-500">Plan</label>
              <select 
                value={newOrder.plan}
                onChange={(e) => setNewOrder({...newOrder, plan: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all appearance-none"
              >
                <option>Starter Lead System</option>
                <option>Growth Follow-Up System</option>
                <option>Full Automation System</option>
                <option>Custom Solution</option>
              </select>
            </div>
          </div>

          <button 
            type="submit"
            disabled={isUpdating}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
          >
            {isUpdating ? <RefreshCw size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
            Record Sale
          </button>
        </form>
      </Modal>

      {/* Add Prospect Modal */}
      <Modal
        isOpen={isAddProspectModalOpen}
        onClose={() => setIsAddProspectModalOpen(false)}
        title="Add New Prospect"
      >
        <form onSubmit={handleAddProspect} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Name</label>
            <input 
              required
              type="text" 
              value={newProspect.name}
              onChange={(e) => setNewProspect({...newProspect, name: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="John Doe"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Email</label>
            <input 
              required
              type="email" 
              value={newProspect.email}
              onChange={(e) => setNewProspect({...newProspect, email: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="john@example.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Business Name</label>
            <input 
              type="text" 
              value={newProspect.businessName}
              onChange={(e) => setNewProspect({...newProspect, businessName: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="Doe Inc."
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Phone</label>
            <input 
              type="tel" 
              value={newProspect.phone}
              onChange={(e) => setNewProspect({...newProspect, phone: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="(555) 123-4567"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Revenue</label>
            <input 
              type="text" 
              value={newProspect.revenue}
              onChange={(e) => setNewProspect({...newProspect, revenue: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="$100k - $500k"
            />
          </div>

          <button 
            type="submit"
            disabled={isUpdating}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
          >
            {isUpdating ? <RefreshCw size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
            Add Prospect
          </button>
        </form>
      </Modal>

      {/* Add Client Modal */}
      <Modal
        isOpen={isAddClientModalOpen}
        onClose={() => setIsAddClientModalOpen(false)}
        title="Add New Client"
      >
        <form onSubmit={handleAddClient} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Business Name</label>
            <input 
              required
              type="text" 
              value={newClient.businessName}
              onChange={(e) => setNewClient({...newClient, businessName: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="Acme Corp"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Contact Name</label>
            <input 
              required
              type="text" 
              value={newClient.contactName}
              onChange={(e) => setNewClient({...newClient, contactName: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="Jane Smith"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Email</label>
            <input 
              required
              type="email" 
              value={newClient.email}
              onChange={(e) => setNewClient({...newClient, email: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="jane@acme.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Phone</label>
            <input 
              type="tel" 
              value={newClient.phone}
              onChange={(e) => setNewClient({...newClient, phone: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="(555) 987-6543"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Plan</label>
            <select 
              value={newClient.plan}
              onChange={(e) => setNewClient({...newClient, plan: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all appearance-none"
            >
              <option>Starter Lead System</option>
              <option>Growth Follow-Up System</option>
              <option>Full Automation System</option>
              <option>Custom Solution</option>
            </select>
          </div>

          <button 
            type="submit"
            disabled={isUpdating}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
          >
            {isUpdating ? <RefreshCw size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
            Add Client
          </button>
        </form>
      </Modal>

      {/* Add Project Modal */}
      <Modal
        isOpen={isAddProjectModalOpen}
        onClose={() => setIsAddProjectModalOpen(false)}
        title="Add New Project"
      >
        <form onSubmit={handleAddProject} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Project Name</label>
            <input 
              required
              type="text" 
              value={newProject.name}
              onChange={(e) => setNewProject({...newProject, name: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="Website Redesign"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Client</label>
            <select 
              required
              value={newProject.clientId}
              onChange={(e) => setNewProject({...newProject, clientId: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all appearance-none"
            >
              <option value="" disabled>Select a Client</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>{client.businessName}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Deadline</label>
            <input 
              required
              type="date" 
              value={newProject.deadline}
              onChange={(e) => setNewProject({...newProject, deadline: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
            />
          </div>

          <button 
            type="submit"
            disabled={isUpdating}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
          >
            {isUpdating ? <RefreshCw size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
            Add Project
          </button>
        </form>
      </Modal>

      {/* Add Task Modal */}
      <Modal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        title="Add New Task"
      >
        <form onSubmit={handleAddTask} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Task Title</label>
            <input 
              required
              type="text" 
              value={newTask.title}
              onChange={(e) => setNewTask({...newTask, title: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              placeholder="Design Homepage Mockup"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500">Project</label>
            <select 
              required
              value={newTask.projectId}
              onChange={(e) => setNewTask({...newTask, projectId: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all appearance-none"
            >
              <option value="" disabled>Select a Project</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-500">Priority</label>
              <select 
                value={newTask.priority}
                onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all appearance-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-500">Due Date</label>
              <input 
                required
                type="date" 
                value={newTask.dueDate}
                onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isUpdating}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
          >
            {isUpdating ? <RefreshCw size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
            Add Task
          </button>
        </form>
      </Modal>

      <Modal 
        isOpen={isGenerateContractModalOpen} 
        onClose={() => setIsGenerateContractModalOpen(false)} 
        title="Generate Professional Contract"
      >
        <form onSubmit={handleGenerateContract} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Select Client</label>
              <select 
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                value={newContract.clientId}
                onChange={(e) => setNewContract({...newContract, clientId: e.target.value})}
              >
                <option value="">Choose a client...</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>{client.businessName} ({client.contactName})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Service Description</label>
              <textarea 
                required
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                placeholder="Describe the scope of work..."
                value={newContract.serviceDescription}
                onChange={(e) => setNewContract({...newContract, serviceDescription: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Total Fee ($)</label>
                <input 
                  type="number" 
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                  value={newContract.fee}
                  onChange={(e) => setNewContract({...newContract, fee: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">State (Governing Law)</label>
                <input 
                  type="text" 
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                  value={newContract.state}
                  onChange={(e) => setNewContract({...newContract, state: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Start Date</label>
                <input 
                  type="date" 
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                  value={newContract.startDate}
                  onChange={(e) => setNewContract({...newContract, startDate: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">End Date (Optional)</label>
                <input 
                  type="date" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                  value={newContract.endDate}
                  onChange={(e) => setNewContract({...newContract, endDate: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Payment Schedule</label>
              <input 
                type="text" 
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 transition-all"
                placeholder="e.g., 50% upfront, 50% upon completion"
                value={newContract.paymentSchedule}
                onChange={(e) => setNewContract({...newContract, paymentSchedule: e.target.value})}
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={isUpdating}
            className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isUpdating ? <RefreshCw className="animate-spin" size={20} /> : <FileCheck size={20} />}
            Generate & Download Contract
          </button>
        </form>
      </Modal>
    </div>
  );
}
