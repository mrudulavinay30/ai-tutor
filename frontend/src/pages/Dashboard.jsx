import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getUserProgress, getSubmissions } from '../api';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { 
  Trophy, 
  Flame, 
  Target, 
  Zap, 
  Clock, 
  Award, 
  ChevronRight,
  BrainCircuit,
  Settings,
  Bell
} from 'lucide-react';

export default function Dashboard() {
  const [progress, setProgress] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [historyCleared, setHistoryCleared] = useState(false);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pRes, sRes] = await Promise.all([
        getUserProgress(user.id),
        getSubmissions(user.id),
      ]);
      setProgress(pRes.data);
      setSubmissions(sRes.data);
    } catch (err) {
      setError('Neural link synchronization failed.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#050510] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
    </div>
  );

  const stats = progress?.stats || {};
  const skillsData = [
    { subject: 'Logic', A: stats.skills?.logic || 10, fullMark: 100 },
    { subject: 'Syntax', A: stats.skills?.syntax || 30, fullMark: 100 },
    { subject: 'Efficiency', A: stats.skills?.optimization || 20, fullMark: 100 },
    { subject: 'Cleanliness', A: stats.skills?.cleanliness || 40, fullMark: 100 },
    { subject: 'Speed', A: 50, fullMark: 100 },
  ];

  // XP progress bar: use stats.xp (now returned from API)
  const xp = stats.xp || 0;
  const levelProgress = (xp % 1000) / 10;

  const handleClearHistory = () => {
    setHistoryCleared(true);
    setSubmissions([]);
  };

  return (
    <div className="min-h-screen nebula-grid p-6 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">
              System<span className="gradient-heading ml-2">Overview</span>
            </h1>
            <p className="text-slate-400 font-medium">Welcome back, explorer {user?.name}.</p>
          </motion.div>

          <div className="flex items-center gap-4">
            <div className="glass-card px-6 py-3 rounded-2xl flex items-center gap-4 border-violet-500/20">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center p-[2px]">
                  <div className="w-full h-full bg-[#050510] rounded-full flex items-center justify-center text-sm font-bold">
                    {user?.level || 1}
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-violet-600 rounded-full flex items-center justify-center">
                  <Award className="w-3 h-3 text-white" />
                </div>
              </div>
              <div className="flex-1 min-w-[140px]">
                <div className="flex justify-between text-xs font-bold mb-1.5 uppercase tracking-wider">
                  <span className="text-violet-400">Level {user?.level || 1}</span>
                  <span className="text-slate-500">{xp} XP</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${levelProgress}%` }}
                    className="h-full bg-gradient-to-r from-violet-600 to-cyan-500" 
                  />
                </div>
              </div>
            </div>
            <button className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <Settings className="w-6 h-6 text-slate-400" />
            </button>
          </div>
        </header>

        {/* Hero Stats Section */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Radar Chart */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-1 glass-card p-8 rounded-[32px] flex flex-col items-center justify-center min-h-[400px]"
          >
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-violet-400" />
              Cognitive Profile
            </h3>
            <div className="w-full h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillsData}>
                  <PolarGrid stroke="rgba(255,255,255,0.05)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Radar
                    name="Skills"
                    dataKey="A"
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.5}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Key Metrics Grid */}
          <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
                          { label: 'Neural Streak', value: stats.currentStreak || 0, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/10' },
              { label: 'Submissions', value: stats.totalSubmissions || 0, icon: Zap, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
              { label: 'Avg Accuracy', value: `${stats.averageScore || 0}%`, icon: Target, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
              { label: 'Completed', value: stats.completedChallenges || 0, icon: Trophy, color: 'text-amber-400', bg: 'bg-amber-400/10' },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6 rounded-3xl flex flex-col justify-between"
              >
                <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">{stat.label}</div>
                </div>
              </motion.div>
            ))}
            
            {/* Extended Stats Card */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-2 md:col-span-4 glass-card p-8 rounded-[32px] flex items-center justify-between"
            >
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-violet-600/20 rounded-2xl flex items-center justify-center">
                  <Award className="w-8 h-8 text-violet-400" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-1">Mastery Achievement</h4>
                  <p className="text-slate-400 text-sm">You are in the top 5% of learners this week.</p>
                </div>
              </div>
              <button onClick={() => navigate('/challenges')} className="btn-primary flex items-center gap-2 group">
                Initiate Mission
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          </div>
        </section>

        {/* History Table */}
        <section className="glass-card rounded-[40px] overflow-hidden border-white/5">
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Clock className="w-6 h-6 text-cyan-400" />
              Event Timeline
            </h3>
            <button onClick={handleClearHistory} className="text-sm font-bold text-slate-500 hover:text-white transition-colors">Clear History</button>
          </div>
          <div className="overflow-x-auto">
            {submissions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-slate-600">
                {historyCleared ? (
                  <>
                    <Clock className="w-10 h-10 mb-4 opacity-30" />
                    <p className="font-bold text-sm">Timeline cleared.</p>
                    <p className="text-xs mt-1">Submit code to new challenges to build your history.</p>
                  </>
                ) : (
                  <>
                    <Clock className="w-10 h-10 mb-4 opacity-30" />
                    <p className="font-bold text-sm">No transmissions yet.</p>
                    <p className="text-xs mt-1">Complete your first challenge to see history here.</p>
                    <button onClick={() => navigate('/challenges')} className="btn-primary mt-6 text-xs px-4 py-2">Start a Mission</button>
                  </>
                )}
              </div>
            ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/2">
                  <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Operation</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Magnitude</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Timestamp</th>
                  <th className="px-8 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {submissions.slice(0, 10).map((sub, i) => (
                  <tr 
                    key={sub.id} 
                    className="hover:bg-white/2 transition-colors cursor-pointer group"
                    onClick={() => navigate(`/challenges/${sub.challengeId}`)}
                  >
                    <td className="px-8 py-5">
                      <div className="font-bold text-white group-hover:text-violet-400 transition-colors uppercase tracking-tight">
                        {sub.challenge?.title || 'Unknown Transmission'}
                      </div>
                      <div className="text-xs text-slate-500 font-medium">Neural Submission Hash: {sub.id.slice(0, 8)}</div>
                    </td>
                    <td className="px-8 py-5">
                      <div className={`text-lg font-black ${sub.score > 80 ? 'text-emerald-400' : 'text-slate-300'}`}>
                        {sub.score || '??'}%
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm font-medium text-slate-400">
                      {new Date(sub.submittedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-8 py-5">
                      <div className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${sub.score > 70 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-orange-500/10 text-orange-400'}`}>
                        {sub.score > 70 ? 'Optimized' : 'Compiling'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
