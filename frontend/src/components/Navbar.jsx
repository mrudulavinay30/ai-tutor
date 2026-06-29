import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BrainCircuit, 
  LayoutDashboard, 
  Terminal, 
  Trophy, 
  History, 
  LogOut, 
  User as UserIcon,
  ShieldAlert,
  Bookmark
} from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem('token');
  const isLoggedIn = token && token !== 'undefined' && token !== 'null';

  let user = null;
  try {
    const userStr = localStorage.getItem('user');
    if (userStr && userStr !== 'undefined' && userStr !== 'null') {
      user = JSON.parse(userStr);
    }
  } catch (e) {
    console.error('Failed to parse user', e);
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!isLoggedIn) return null;

  // Don't show the common navbar on the challenge IDE page as it has its own header
  if (location.pathname.startsWith('/challenges/')) {
    const segments = location.pathname.split('/');
    if (segments.length > 2 && segments[2] !== 'list') {
       return null;
    }
  }

  const navItems = [
    { label: 'Portal', path: '/challenges', icon: Terminal },
    { label: 'Vortex', path: '/leaderboard', icon: Trophy },
    { label: 'History', path: '/history', icon: History },
    { label: 'Saved', path: '/archives', icon: Bookmark },
    { label: 'Systems', path: '/dashboard', icon: LayoutDashboard },
  ];

  if (user && user.role === 'instructor') {
    navItems.push({ label: 'Command', path: '/instructor', icon: ShieldAlert });
  }

  return (
    <nav className="h-20 bg-black/40 backdrop-blur-xl border-b border-white/5 px-8 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-12">
        {/* Logo */}
        <Link to="/challenges" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-500 p-[2px]">
            <div className="w-full h-full bg-[#050510] rounded-[10px] flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-violet-400" />
            </div>
          </div>
          <span className="text-xl font-black gradient-heading">SENTIENCE</span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                  isActive 
                  ? 'bg-violet-600/10 text-violet-400 border border-violet-500/20 shadow-lg shadow-violet-500/5' 
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                }`}
              >
                <item.icon className={`w-4 h-4 ${isActive ? 'text-violet-400' : 'text-slate-600'}`} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-6">
        {user && (
          <div className="flex items-center gap-4 px-4 py-2 bg-white/5 rounded-2xl border border-white/5">
            <div className="w-8 h-8 rounded-full bg-violet-600/20 flex items-center justify-center text-xs font-bold text-violet-400 border border-violet-500/20">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter leading-none mb-1">Authenticated</span>
              <span className="text-xs font-bold text-white leading-none">{user.name}</span>
            </div>
          </div>
        )}
        
        <button 
          onClick={handleLogout}
          className="p-3 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-2xl transition-all border border-transparent hover:border-red-400/20"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
}
