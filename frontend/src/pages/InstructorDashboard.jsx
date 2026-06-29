import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getInstructorAnalytics, createInstructorChallenge } from '../api';
import { 
  ShieldAlert, 
  Users, 
  Zap, 
  Target, 
  Plus, 
  Activity, 
  Terminal, 
  FileEdit,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

export default function InstructorDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [challengeForm, setChallengeForm] = useState({
    title: '',
    description: '',
    difficulty: 1,
    language: 'javascript',
    rubric: ''
  });
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState({ type: '', text: '' });

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    // Allow access even if role isn't 'instructor' in local storage yet
    // The backend will reject with 403 if not authorized
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getInstructorAnalytics();
      setAnalytics(res.data);
    } catch (err) {
      setError('System authority link failure.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChallenge = async (e) => {
    e.preventDefault();
    setCreating(true);
    setCreateMsg({ type: '', text: '' });
    try {
      await createInstructorChallenge(challengeForm);
      setCreateMsg({ type: 'success', text: 'Operation successful: Challenge broadcasted.' });
      setChallengeForm({ title: '', description: '', difficulty: 1, language: 'javascript', rubric: '' });
      fetchData();
    } catch (err) {
      setCreateMsg({ type: 'error', text: err.response?.data?.error || 'Execution failed: Challenge rejection.' });
    } finally {
      setCreating(false);
    }
  };

  if (loading) return (
    <div className="h-screen bg-[#050510] flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
    </div>
  );

  if (error && !analytics) return (
    <div className="h-screen bg-[#050510] flex flex-col items-center justify-center gap-4">
      <AlertCircle className="w-12 h-12 text-red-400" />
      <p className="text-red-400 font-bold">{error}</p>
      <p className="text-slate-500 text-sm">Make sure you have instructor privileges.</p>
      <button onClick={() => navigate('/challenges')} className="btn-primary mt-2">Return to Portal</button>
    </div>
  );

  const stats = [
    { label: 'Active Subjects', value: analytics?.totalUsers ?? 0, icon: Users, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
    { label: 'Interactions', value: analytics?.totalSubmissions ?? 0, icon: Zap, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Deployed Missions', value: analytics?.totalChallenges ?? 0, icon: Target, color: 'text-violet-400', bg: 'bg-violet-400/10' },
    { label: 'Global Accuracy', value: `${analytics?.averageScore ?? 0}%`, icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-400/10' }
  ];

  return (
    <div className="min-h-screen nebula-grid p-6 lg:p-12 overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-[0.2em]">
              <ShieldAlert className="w-3 h-3" />
              Administrative Root Access
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight">
              Command<span className="gradient-heading ml-3">Center</span>
            </h1>
            <p className="text-slate-400 font-medium max-w-xl">
              Monitor platform performance and deploy new neural coding missions to the Sentience network.
            </p>
          </motion.div>
        </header>

        {/* Analytics Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 rounded-3xl border-white/5 flex flex-col justify-between"
            >
              <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center mb-6`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <div className="text-3xl font-black text-white mb-1">{stat.value}</div>
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </section>

        {/* Main Interface Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* New Challenge Form */}
          <section className="lg:col-span-2 space-y-8">
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
              <Plus className="w-4 h-4 text-violet-500" />
              Initialize New Mission
            </div>
            
            <div className="glass-card p-10 rounded-[40px] border-white/5 bg-white/[0.01]">
              <AnimatePresence>
                {createMsg.text && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`mb-8 p-4 rounded-2xl border flex items-center gap-3 text-sm font-bold ${
                      createMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}
                  >
                    {createMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    {createMsg.text}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleCreateChallenge} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Mission Identifier</label>
                    <div className="relative group">
                      <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 transition-colors group-focus-within:text-violet-400" />
                      <input 
                        required 
                        value={challengeForm.title} 
                        onChange={e => setChallengeForm({ ...challengeForm, title: e.target.value })} 
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-white placeholder:text-slate-700 focus:outline-none focus:border-violet-500/30 transition-all"
                        placeholder="e.g. Recursive Descent Parser"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Magnitude</label>
                      <input 
                        required type="number" min="1" max="5" 
                        value={challengeForm.difficulty} 
                        onChange={e => setChallengeForm({ ...challengeForm, difficulty: parseInt(e.target.value) })} 
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-3.5 px-4 text-sm text-white focus:outline-none focus:border-violet-500/30 transition-all font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Protocol</label>
                      <select 
                        value={challengeForm.language} 
                        onChange={e => setChallengeForm({ ...challengeForm, language: e.target.value })} 
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-3.5 px-4 text-sm text-white focus:outline-none focus:border-violet-500/30 transition-all appearance-none"
                      >
                        <option value="javascript">JAVASCRIPT</option>
                        <option value="python">PYTHON</option>
                        <option value="c">C</option>
                        <option value="c++">C++</option>
                        <option value="java">JAVA</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Mission Directives</label>
                  <textarea 
                    required 
                    value={challengeForm.description} 
                    onChange={e => setChallengeForm({ ...challengeForm, description: e.target.value })} 
                    className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-4 text-sm text-white placeholder:text-slate-700 focus:outline-none focus:border-violet-500/30 transition-all min-h-[140px]"
                    placeholder="Define the primary and secondary objectives..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Scoring Neuro-Logic (Rubric)</label>
                  <textarea 
                    required 
                    value={challengeForm.rubric} 
                    onChange={e => setChallengeForm({ ...challengeForm, rubric: e.target.value })} 
                    className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-4 text-sm text-violet-400 font-mono placeholder:text-slate-800 focus:outline-none focus:border-violet-500/30 transition-all min-h-[100px]"
                    placeholder="100pts: O(log n) efficiency..."
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={creating}
                  className="w-full btn-primary h-14 flex items-center justify-center gap-3 group mt-4"
                >
                  {creating ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full" />
                  ) : (
                    <>
                      <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      <span className="font-bold uppercase tracking-[0.1em]">Deploy Mission</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </section>

          {/* Right: Side Info / Help */}
          <section className="space-y-8">
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
              <FileEdit className="w-4 h-4" />
              Operational Notes
            </div>
            
            <div className="space-y-6">
              {[
                { title: 'Calibration', text: 'Level 1-3 missions are suitable for trainees. Level 4-5 require expert-level neural links.' },
                { title: 'Validation', text: 'AI rubrics must be precise. Clear point allocations ensure objective scoring.' },
                { title: 'Security', text: 'Avoid exposing internal system hashes in public challenge descriptions.' }
              ].map((note, idx) => (
                <div key={idx} className="p-6 rounded-[24px] bg-white/[0.02] border border-white/5">
                  <h4 className="text-xs font-bold text-white mb-2 uppercase tracking-wide">{note.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">{note.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
