import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Sparkles, AlertCircle, Lightbulb, Code2, Send, MessageSquare, X } from 'lucide-react';

export default function AITutorPanel({ code, challenge, onGetHint, hintResponse, loading }) {
  const [hintLevel, setHintLevel] = useState(1);
  const [question, setQuestion] = useState('');
  const [localHint, setLocalHint] = useState(null); // tracks current displayed hint

  const levels = [
    { id: 1, name: 'Conceptual', icon: BrainCircuit, desc: 'High-level theory & approach.' },
    { id: 2, name: 'Logic', icon: Code2, desc: 'Step-by-step algorithm breakdown.' },
    { id: 3, name: 'Edge Cases', icon: AlertCircle, desc: 'Identify potential failure points.' },
    { id: 4, name: 'Solution', icon: Sparkles, desc: 'Targeted code correction.' }
  ];

  // When level changes, clear the current hint so user sees fresh guidance
  const handleLevelChange = (levelId) => {
    setHintLevel(levelId);
    setLocalHint(null);
    setQuestion('');
  };

  // Invoke guidance button
  const handleInvoke = () => {
    setLocalHint(null);
    onGetHint(hintLevel, null);
  };

  // Send a specific question
  const handleSendQuestion = () => {
    if (!question.trim()) return;
    setLocalHint(null);
    onGetHint(hintLevel, question.trim());
    setQuestion('');
  };

  // Update localHint when hintResponse arrives
  React.useEffect(() => {
    if (hintResponse) {
      setLocalHint(hintResponse);
    }
  }, [hintResponse]);

  return (
    <div className="flex flex-col h-full bg-[#050510] text-slate-300">
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-600/20 flex items-center justify-center">
            <BrainCircuit className="w-5 h-5 text-violet-400" />
          </div>
          <h3 className="font-bold text-white tracking-tight">Neural Assistant</h3>
        </div>
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/40" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
        {/* Guidance Intensity Selector */}
        <section>
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4 ml-1">Guidance Intensity</div>
          <div className="grid grid-cols-2 gap-3">
            {levels.map((level) => (
              <button
                key={level.id}
                onClick={() => handleLevelChange(level.id)}
                className={`flex flex-col items-start p-4 rounded-2xl border transition-all text-left group ${
                  hintLevel === level.id
                    ? 'bg-violet-600/10 border-violet-500/50 ring-1 ring-violet-500/20'
                    : 'bg-white/5 border-white/5 hover:bg-white/[0.08] hover:border-white/10'
                }`}
              >
                <level.icon className={`w-5 h-5 mb-3 transition-colors ${hintLevel === level.id ? 'text-violet-400' : 'text-slate-500 group-hover:text-slate-400'}`} />
                <div className={`text-xs font-bold mb-1 ${hintLevel === level.id ? 'text-white' : 'text-slate-400'}`}>
                  {level.name}
                </div>
                <div className="text-[10px] text-slate-500 leading-relaxed line-clamp-2">{level.desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Invoke Guidance Button */}
        <button
          onClick={handleInvoke}
          disabled={loading}
          className="w-full btn-primary h-12 flex items-center justify-center gap-3 relative overflow-hidden group"
        >
          {loading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full"
            />
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span className="font-bold text-sm">Invoke Guidance</span>
            </>
          )}
        </button>

        {/* Hint Response Area */}
        <AnimatePresence mode="wait">
          {(localHint || loading) && (
            <motion.div
              key={loading ? 'loading' : 'hint'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-card rounded-2xl p-6 border-violet-500/10 relative"
            >
              {!loading && localHint && (
                <button
                  onClick={() => setLocalHint(null)}
                  className="absolute top-3 right-3 p-1 rounded-lg hover:bg-white/10 text-slate-600 hover:text-slate-300 transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {loading ? (
                <div className="space-y-3">
                  <div className="h-3 w-3/4 bg-white/5 rounded-full animate-pulse" />
                  <div className="h-3 w-full bg-white/5 rounded-full animate-pulse" />
                  <div className="h-3 w-5/6 bg-white/5 rounded-full animate-pulse" />
                  <div className="h-3 w-2/3 bg-white/5 rounded-full animate-pulse" />
                </div>
              ) : (
                <div className="prose prose-invert prose-sm max-w-none text-slate-300 prose-code:text-violet-300 prose-code:bg-violet-900/20 prose-code:rounded prose-code:px-1">
                  <ReactMarkdown>{localHint?.hint || ''}</ReactMarkdown>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!localHint && !loading && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Lightbulb className="w-7 h-7 text-slate-600" />
            </div>
            <p className="text-sm text-slate-500 max-w-[200px] leading-relaxed">
              Select an intensity and invoke the neural assistant, or ask a specific question below.
            </p>
          </div>
        )}
      </div>

      {/* Ask a Specific Question — now fully functional */}
      <div className="p-4 bg-white/[0.02] border-t border-white/5 flex-shrink-0">
        <div className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-600 mb-2 ml-1 flex items-center gap-1.5">
          <MessageSquare className="w-3 h-3" />
          Ask a specific question
        </div>
        <div className="relative group">
          <input
            type="text"
            placeholder="e.g. Why is my loop off by one?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendQuestion();
              }
            }}
            disabled={loading}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-violet-500/40 transition-all disabled:opacity-50"
          />
          <button
            onClick={handleSendQuestion}
            disabled={loading || !question.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
