import React from 'react';
import { motion } from 'framer-motion';
import { Target, Zap, Shield, Microscope, MessageSquare, ArrowRight } from 'lucide-react';

export default function FeedbackPanel({ feedback, isStreaming, streamedResponse }) {
  if (isStreaming) {
    return (
      <div className="p-8 space-y-8 bg-[#050510] h-full overflow-y-auto">
        <div className="flex items-center gap-4 text-violet-400">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          >
            <Microscope className="w-6 h-6" />
          </motion.div>
          <span className="font-bold tracking-tight">Neural Engine Analyzing...</span>
        </div>
        
        {/* Shimmer loading skeleton */}
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 bg-white/5 rounded-2xl animate-pulse" style={{ width: `${100 - i * 10}%` }} />
          ))}
        </div>

        {streamedResponse && (
          <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[24px] font-mono text-[11px] text-slate-500 leading-relaxed overflow-x-auto whitespace-pre-wrap">
            <span className="text-violet-500 mr-2">$</span>
            {streamedResponse}
          </div>
        )}
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-12 text-center bg-[#050510]">
        <div className="w-20 h-20 rounded-[24px] bg-white/5 flex items-center justify-center mb-6">
          <Target className="w-10 h-10 text-slate-700" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Awaiting Transmission</h3>
        <p className="text-sm text-slate-500 max-w-[240px] leading-relaxed">
          Submit your code to initialize the neural review process.
        </p>
      </div>
    );
  }

  const skills = feedback.skills_assessment || { logic: 0, syntax: 0, optimization: 0, cleanliness: 0 };

  return (
    <div className="p-8 space-y-10 bg-[#050510] h-full overflow-y-auto scrollbar-thin">
      {/* Score Header */}
      <section className="glass-card p-6 rounded-[32px] flex items-center gap-6 border-violet-500/10">
        <div className="relative flex-shrink-0">
          <svg className="w-20 h-20 -rotate-90">
            <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
            <motion.circle 
              cx="40" cy="40" r="36" fill="none" 
              stroke={feedback.score > 70 ? '#8b5cf6' : feedback.score > 40 ? '#06b6d4' : '#f43f5e'} 
              strokeWidth="8" 
              strokeDasharray={2 * Math.PI * 36}
              initial={{ strokeDashoffset: 2 * Math.PI * 36 }}
              animate={{ strokeDashoffset: (2 * Math.PI * 36) * (1 - feedback.score / 100) }}
              transition={{ duration: 1, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-xl font-black text-white">
            {feedback.score}
          </div>
        </div>
        <div>
          <h4 className="text-lg font-extrabold text-white mb-1">
            {feedback.score >= 80 ? 'Mastery Achieved' : feedback.score >= 50 ? 'Successful Iteration' : 'Refinement Required'}
          </h4>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Neural Proficiency Score</p>
        </div>
      </section>

      {/* Skills Assessment */}
      <section className="space-y-4">
        <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Core Competencies</div>
        <div className="grid grid-cols-1 gap-4">
          {Object.entries(skills).map(([skill, value]) => (
            <div key={skill} className="space-y-2">
              <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
                <span className="text-slate-400">{skill}</span>
                <span className="text-violet-400">{value}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  className="h-full bg-gradient-to-r from-violet-600 to-cyan-500" 
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Summary */}
      <section className="space-y-4">
        <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Synthesis</div>
        <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 text-sm text-slate-300 leading-relaxed italic">
          "{feedback.summary}"
        </div>
      </section>

      {/* Insights / Line Comments */}
      {feedback.line_comments?.length > 0 && (
        <section className="space-y-4">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Line-by-Line Insights</div>
          <div className="space-y-3">
            {feedback.line_comments.map((comment, idx) => (
              <div key={idx} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-violet-500/20 transition-colors group">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-violet-600/10 flex items-center justify-center text-[10px] font-bold text-violet-400">
                  L{comment.line}
                </div>
                <div className="text-xs text-slate-400 leading-relaxed group-hover:text-slate-200 transition-colors">
                  {comment.comment}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Evolution Path / Next Steps */}
      {feedback.next_steps?.length > 0 && (
        <section className="space-y-4">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Evolution Protocols</div>
          <div className="space-y-3">
            {feedback.next_steps.map((step, idx) => (
              <div key={idx} className="flex items-center gap-3 text-xs text-slate-400">
                <ArrowRight className="w-3 h-3 text-violet-500" />
                <span>{step}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
