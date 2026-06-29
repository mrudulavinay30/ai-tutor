import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getArchivedChallenges } from '../api';
import { 
  Bookmark,
  Terminal,
  Clock,
  ChevronRight,
  ShieldCheck,
  Zap
} from 'lucide-react';

export default function Archives() {
  const [archives, setArchives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchArchives();
  }, []);

  const fetchArchives = async () => {
    try {
      const res = await getArchivedChallenges();
      setArchives(res.data);
    } catch (err) {
      setError('Neural archive retrieval failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen nebula-grid p-6 lg:p-10 text-slate-300">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-4xl font-extrabold tracking-tight mb-2 flex items-center gap-3 text-white">
              <div className="w-12 h-12 bg-violet-600/20 rounded-2xl flex items-center justify-center">
                <Bookmark className="w-6 h-6 text-violet-400" />
              </div>
              Saved <span className="gradient-heading">Archives</span>
            </h1>
            <p className="text-slate-400 font-medium">Your bookmarked missions and unresolved tasks.</p>
          </motion.div>
        </header>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="glass-card p-10 text-center rounded-[32px] border-red-500/20">
            <p className="text-red-400 font-bold">{error}</p>
          </div>
        ) : archives.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-20 flex flex-col items-center justify-center text-center rounded-[32px] border-white/5"
          >
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <Bookmark className="w-10 h-10 text-slate-600" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Archives Found</h3>
            <p className="text-slate-500 max-w-sm mb-8">
              You haven't saved any missions to your archives yet. Click the bookmark icon in any challenge to save it here for later.
            </p>
            <button 
              onClick={() => navigate('/challenges')}
              className="btn-primary"
            >
              Explore Missions
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {archives.map((challenge, index) => (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => navigate(`/challenges/${challenge.id}`)}
                className="glass-card rounded-[32px] p-8 cursor-pointer group hover:bg-white/[0.04] transition-all relative overflow-hidden flex flex-col h-full"
              >
                {/* Deco elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 blur-[80px] group-hover:bg-violet-500/20 transition-all pointer-events-none" />
                
                <div className="flex items-start justify-between mb-6 relative z-10">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 group-hover:border-violet-500/30 transition-colors">
                    <Terminal className="w-5 h-5 text-slate-400 group-hover:text-violet-400 transition-colors" />
                  </div>
                  <div className="flex gap-2">
                    <div className="px-3 py-1 bg-violet-500/10 text-violet-400 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1 border border-violet-500/20">
                      <ShieldCheck className="w-3 h-3" />
                      LV.{challenge.difficulty}
                    </div>
                  </div>
                </div>

                <div className="flex-1 relative z-10">
                  <h3 className="text-lg font-bold text-white mb-2 leading-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-violet-400 transition-all">
                    {challenge.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">
                    {challenge.description}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    <span>{challenge.language.toUpperCase()}</span>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-violet-600 transition-colors">
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
