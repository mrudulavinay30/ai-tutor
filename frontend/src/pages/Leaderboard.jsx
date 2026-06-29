import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getLeaderboard } from '../api';
import { 
  Trophy, 
  Crown, 
  Flame, 
  Target, 
  ChevronLeft, 
  ChevronRight,
  User as UserIcon,
  Zap,
  Award,
  Search
} from 'lucide-react';

export default function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    fetchLeaderboard(page);
  }, [page]);

  const fetchLeaderboard = async (targetPage) => {
    setLoading(true);
    setError('');
    try {
      const res = await getLeaderboard({ page: targetPage, limit: 10 });
      setUsers(res.data.users);
      setTotalPages(res.data.totalPages);
      setPage(res.data.currentPage);
    } catch (err) {
      setError('Neural data link failed.');
    } finally {
      setLoading(false);
    }
  };

  // Client-side search filter
  const filteredUsers = searchQuery.trim()
    ? users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : users;

  const getRankStyle = (rank) => {
    if (rank === 1) return { color: 'text-amber-400', icon: Crown, bg: 'bg-amber-400/10', border: 'border-amber-400/20' };
    if (rank === 2) return { color: 'text-slate-300', icon: Award, bg: 'bg-slate-300/10', border: 'border-slate-300/20' };
    if (rank === 3) return { color: 'text-orange-500', icon: Award, bg: 'bg-orange-500/10', border: 'border-orange-500/20' };
    return { color: 'text-slate-500', icon: null, bg: 'bg-white/5', border: 'border-white/5' };
  };

  return (
    <div className="min-h-screen nebula-grid p-6 lg:p-12">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Header */}
        <header className="text-center space-y-4 pt-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-black uppercase tracking-[0.3em]"
          >
            <Trophy className="w-3 h-3" />
            Hall of Sentience
          </motion.div>
          <h1 className="text-5xl font-extrabold tracking-tight">
            Elite<span className="gradient-heading ml-3">Rankings</span>
          </h1>
          <p className="text-slate-400 font-medium max-w-lg mx-auto leading-relaxed">
            The most proficient neural architects in the system, ranked by cumulative XP and logic mastery.
          </p>
        </header>

        {/* Podium / Top 3 (Mental representation, but we'll use enhanced rows for first 3) */}
        
        {/* Search & Filter bar if needed, here just decoration/layout */}
        <div className="flex justify-center mb-8">
          <div className="relative group w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-700 group-focus-within:text-violet-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Locate user signature..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-slate-700 focus:outline-none focus:border-violet-500/50 transition-all text-sm font-medium"
            />
          </div>
        </div>

        {/* Leaderboard Table Container */}
        <div className="glass-card rounded-[40px] overflow-hidden border-white/5 shadow-2xl">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="py-32 flex justify-center"
              >
                <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
              </motion.div>
            ) : (
              <motion.div
                key="table"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="overflow-x-auto"
              >
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-white/2">
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Rank</th>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500">Neural Entity</th>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Magnitude (Lv)</th>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Persistence (🔥)</th>
                      <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">XP Accumulation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="py-20 text-center">
                          <div className="flex flex-col items-center gap-3 text-slate-600">
                            <Trophy className="w-10 h-10 opacity-20" />
                            <p className="font-bold text-sm">
                              {searchQuery ? `No results for "${searchQuery}"` : 'No ranked users yet.'}
                            </p>
                            <p className="text-xs">Complete challenges to appear on the leaderboard.</p>
                          </div>
                        </td>
                      </tr>
                    ) : filteredUsers.map((user, index) => {
                      const actualRank = (page - 1) * 10 + index + 1;
                      const style = getRankStyle(actualRank);
                      const isMe = currentUser?.id === user.id;

                      return (
                        <motion.tr 
                          key={user.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={`group hover:bg-white/[0.04] transition-all cursor-default ${isMe ? 'bg-violet-600/5' : ''}`}
                        >
                          <td className="px-8 py-6">
                            <div className={`w-10 h-10 rounded-xl ${style.bg} ${style.border} border flex items-center justify-center font-black text-sm ${style.color}`}>
                              {style.icon ? <style.icon className="w-5 h-5" /> : actualRank}
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 font-bold group-hover:border-violet-500/50 transition-colors">
                                {user.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className={`font-bold text-base transition-colors ${isMe ? 'text-violet-400' : 'text-slate-100'}`}>
                                  {user.name}
                                  {isMe && <span className="ml-2 px-2 py-0.5 rounded-full bg-violet-600/20 border border-violet-500/20 text-[8px] font-black uppercase text-violet-400">You</span>}
                                </div>
                                <div className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">Signature Hash: {user.id.slice(0, 8)}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <div className="inline-flex px-3 py-1 rounded-full bg-cyan-500/5 border border-cyan-500/10 text-xs font-black text-cyan-400 uppercase tracking-widest">
                              Lv.{user.level || 1}
                            </div>
                          </td>
                          <td className="px-8 py-6 text-center">
                            {user.currentStreak > 0 ? (
                              <div className="flex items-center justify-center gap-1 text-orange-500 font-black">
                                <Flame className="w-4 h-4 fill-orange-500" />
                                {user.currentStreak}
                              </div>
                            ) : (
                              <span className="text-slate-700">—</span>
                            )}
                          </td>
                          <td className="px-8 py-6 text-right">
                            <div className="flex flex-col items-end">
                              <span className="text-lg font-black text-white leading-none mb-1">{user.totalScore || 0}</span>
                              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">Total XP</span>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Pagination HUD */}
        <div className="flex justify-center items-center gap-6">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="p-4 rounded-2xl bg-white/5 border border-white/5 text-slate-500 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex flex-col items-center">
            <div className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1">Index</div>
            <div className="text-sm font-bold text-white tracking-widest">PAGE {page} <span className="text-slate-700 mx-2">/</span> {totalPages}</div>
          </div>
          <button 
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
            className="p-4 rounded-2xl bg-white/5 border border-white/5 text-slate-500 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
