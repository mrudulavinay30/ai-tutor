import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getChallenges, getLanguages } from '../api';
import ChallengeCard from '../components/ChallengeCard';
import { Terminal, Filter, Search, RefreshCw, Cpu, Layers } from 'lucide-react';

export default function Challenges() {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [languages, setLanguages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchChallenges();
    getLanguages()
      .then((res) => setLanguages(res.data))
      .catch(() => {});
  }, []);

  const fetchChallenges = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (selectedDifficulty !== 'all') filters.difficulty = parseInt(selectedDifficulty);
      if (selectedLanguage !== 'all') filters.language = selectedLanguage;

      const res = await getChallenges(filters);
      setChallenges(res.data);
    } catch (err) {
      setError('Neural network synchronisation failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, [selectedDifficulty, selectedLanguage]);

  const filtered = challenges.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen nebula-grid p-6 lg:p-12 overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header Section */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-black uppercase tracking-[0.2em]">
              <Terminal className="w-3 h-3" />
              Available Operations
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight">
              Mission<span className="gradient-heading ml-3">Portal</span>
            </h1>
            <p className="text-slate-400 font-medium max-w-xl">
              Initialize a neural uplink with available coding challenges. Each mission is calibrated to your current proficiency level.
            </p>
          </motion.div>

          {/* Search bar */}
          <div className="relative group w-full lg:w-[350px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 group-focus-within:text-violet-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Search data streams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500/50 shadow-2xl shadow-black/40 transition-all font-medium"
            />
          </div>
        </header>

        {/* Filters HUD */}
        <section className="glass-card p-4 rounded-[28px] flex flex-wrap items-center gap-4 border-white/5">
          <div className="flex items-center gap-4 px-4 py-2 bg-white/5 rounded-2xl border border-white/5 text-slate-500">
            <Filter className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Filters</span>
          </div>

          <div className="h-8 w-px bg-white/5 mx-2 hidden md:block" />

          <div className="flex flex-wrap gap-3">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold text-slate-400 outline-none focus:border-violet-500/50 hover:bg-white/10 transition-all"
            >
              <option value="all">All Magnitude Levels</option>
              <option value="1">Level 01: Beginner</option>
              <option value="2">Level 02: Novice</option>
              <option value="3">Level 03: Intermediate</option>
              <option value="4">Level 04: Advanced</option>
              <option value="5">Level 05: Master</option>
            </select>

            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold text-slate-400 outline-none focus:border-violet-500/50 hover:bg-white/10 transition-all"
            >
              <option value="all">Global Matrix (All)</option>
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang.toUpperCase()} Stream
                </option>
              ))}
            </select>
          </div>

          <button 
            onClick={fetchChallenges}
            className="ml-auto p-3 rounded-xl bg-violet-600/10 text-violet-400 hover:bg-violet-600/20 transition-all"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </section>

        {/* Main Grid */}
        <section>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-[280px] bg-white/5 rounded-[32px] animate-pulse" />
                ))}
              </motion.div>
            ) : filtered.length === 0 ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-32 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                  <Cpu className="w-10 h-10 text-slate-700" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No Data Streams Found</h3>
                <p className="text-slate-500 max-w-sm">Adjust your magnitude filters to find active missions.</p>
              </motion.div>
            ) : (
              <motion.div 
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20"
              >
                {filtered.map((challenge, index) => (
                  <ChallengeCard key={challenge.id} challenge={challenge} index={index} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Footer decoration */}
        <div className="flex items-center justify-center gap-4 text-slate-800 py-10">
          <Layers className="w-6 h-6" />
          <div className="h-px w-20 bg-white/5" />
          <span className="text-[10px] font-black uppercase tracking-widest">End of Stream</span>
          <div className="h-px w-20 bg-white/5" />
          <Cpu className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
