import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Code2, ArrowRight, Zap, Target } from 'lucide-react';

export default function ChallengeCard({ challenge, index = 0 }) {
  const navigate = useNavigate();

  const difficultyLabels = ['', 'Beginner', 'Easy', 'Medium', 'Hard', 'Expert'];
  const colors = [
    '', 
    { main: '#10b981', glow: 'shadow-emerald-500/20' }, // Emerald
    { main: '#06b6d4', glow: 'shadow-cyan-500/20' },    // Cyan
    { main: '#f59e0b', glow: 'shadow-amber-500/20' },   // Amber
    { main: '#ef4444', glow: 'shadow-red-500/20' },     // Red
    { main: '#d946ef', glow: 'shadow-pink-500/20' },    // Pink
  ];

  const color = colors[challenge.difficulty] || colors[1];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={() => navigate(`/challenges/${challenge.id}`)}
      className="glass-card p-6 rounded-[32px] cursor-pointer group hover:border-violet-500/30 transition-all relative overflow-hidden flex flex-col h-full"
    >
      {/* Glow Effect */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-violet-600/5 blur-[60px] group-hover:bg-violet-600/10 transition-colors" />

      {/* Header Info */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5">
          <Shield className="w-3 h-3 text-violet-400" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {difficultyLabels[challenge.difficulty]}
          </span>
        </div>
        <div className="p-2 rounded-xl bg-white/5 text-slate-500 group-hover:text-violet-400 transition-colors">
          <Code2 className="w-5 h-5" />
        </div>
      </div>

      {/* Title & Description */}
      <div className="flex-1">
        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-violet-400 transition-colors leading-tight">
          {challenge.title}
        </h3>
        <p className="text-sm text-slate-500 leading-relaxed line-clamp-3 font-medium">
          {challenge.description}
        </p>
      </div>

      {/* Metadata Footer */}
      <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-cyan-400" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
              {challenge.language}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Target className="w-3 h-3 text-emerald-400" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
              {challenge.topic || 'General'}
            </span>
          </div>
        </div>
        
        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-violet-600 transition-all">
          <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
        </div>
      </div>
    </motion.div>
  );
}
