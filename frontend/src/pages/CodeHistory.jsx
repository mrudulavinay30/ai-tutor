import React, { useState, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSubmissionHistory } from '../api';
import EditorSkeleton from '../components/EditorSkeleton';
import { 
  History, 
  Terminal, 
  Clock, 
  ChevronRight, 
  FileCode, 
  Database,
  Search,
  Zap,
  ShieldCheck,
  XCircle
} from 'lucide-react';

const Editor = lazy(() => import('@monaco-editor/react'));

export default function CodeHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await getSubmissionHistory();
      setHistory(res.data);
      if (res.data.length > 0) {
        setSelectedSubmission(res.data[0]);
      }
    } catch (err) {
      setError('Neural archive retrieval failed.');
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(sub => 
    sub.challenge.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEditorDidMount = (editor, monaco) => {
    monaco.editor.defineTheme('sentience-dark-history', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#050510',
        'editor.foreground': '#f8fafc',
      }
    });
    monaco.editor.setTheme('sentience-dark-history');
  };

  if (loading) return (
    <div className="h-screen bg-[#050510] flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="h-screen bg-[#050510] flex flex-col items-center justify-center text-red-400 gap-4">
      <XCircle className="w-12 h-12" />
      <span className="font-bold uppercase tracking-widest">{error}</span>
    </div>
  );

  return (
    <div className="h-[calc(100vh-80px)] bg-[#050510] flex overflow-hidden">
      
      {/* Sidebar: Transmission Stream */}
      <aside className="w-[380px] border-r border-white/5 bg-white/[0.01] flex flex-col">
        <div className="p-6 border-b border-white/5 space-y-6">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-violet-400">
            <Database className="w-3 h-3" />
            Neural Archive
          </div>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-violet-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Search archive..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-xs text-white placeholder:text-slate-700 focus:outline-none focus:border-violet-500/30 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-white/5">
          {filteredHistory.length === 0 ? (
            <div className="p-12 text-center text-slate-600 space-y-4">
              <History className="w-10 h-10 mx-auto opacity-20" />
              <p className="text-xs font-bold uppercase tracking-widest">No transmissions found</p>
            </div>
          ) : (
            filteredHistory.map((sub, index) => (
              <button
                key={sub.id}
                onClick={() => setSelectedSubmission(sub)}
                className={`w-full text-left p-6 transition-all relative group flex gap-4 ${
                  selectedSubmission?.id === sub.id ? 'bg-violet-600/10' : 'hover:bg-white/[0.03]'
                }`}
              >
                {selectedSubmission?.id === sub.id && (
                  <motion.div layoutId="active-bg" className="absolute inset-y-0 left-0 w-1 bg-violet-500 shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
                )}
                
                <div className="flex-1 space-y-3">
                  <div className="flex justify-between items-start">
                    <span className={`text-sm font-bold transition-colors ${selectedSubmission?.id === sub.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>
                      {sub.challenge.title}
                    </span>
                    <span className={`text-xs font-black ${sub.score >= 70 ? 'text-emerald-400' : 'text-orange-400'}`}>
                      {sub.score}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-bold text-slate-600 uppercase tracking-tighter">
                    <div className="flex items-center gap-1">
                      <Terminal className="w-3 h-3" />
                      {sub.language || 'JS'}
                    </div>
                    <div className="w-1 h-1 rounded-full bg-white/10" />
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(sub.submittedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 self-center transition-transform ${selectedSubmission?.id === sub.id ? 'translate-x-1 text-violet-500' : 'text-slate-700'}`} />
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Primary View: Solution Replay */}
      <main className="flex-1 flex flex-col bg-black/40">
        <AnimatePresence mode="wait">
          {selectedSubmission ? (
            <motion.div 
              key={selectedSubmission.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col h-full"
            >
              {/* Submission Header */}
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
                    <FileCode className="w-3 h-3 text-cyan-500" />
                    Solution Blueprint
                  </div>
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                    {selectedSubmission.challenge.title}
                  </h2>
                </div>

                <div className="flex gap-4">
                  <div className="glass-card px-6 py-3 rounded-2xl flex items-center gap-4 border-violet-500/10">
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Magnitude</span>
                      <span className={`text-xl font-black leading-none ${selectedSubmission.score >= 70 ? 'text-emerald-400' : 'text-orange-400'}`}>
                        {selectedSubmission.score}%
                      </span>
                    </div>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedSubmission.score >= 70 ? 'bg-emerald-500/10' : 'bg-orange-500/10'}`}>
                      <ShieldCheck className={`w-6 h-6 ${selectedSubmission.score >= 70 ? 'text-emerald-400' : 'text-orange-400'}`} />
                    </div>
                  </div>

                  {selectedSubmission.durationMs > 0 && (
                    <div className="glass-card px-6 py-3 rounded-2xl flex items-center gap-4 border-white/5 bg-white/[0.02]">
                       <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Processing Time</span>
                        <span className="text-xl font-black text-slate-300 leading-none">
                          {Math.floor(selectedSubmission.durationMs / 1000)}s
                        </span>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                        <Zap className="w-6 h-6 text-cyan-400" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Code Viewer */}
              <div className="flex-1 relative">
                <Suspense fallback={<EditorSkeleton />}>
                  <Editor
                    height="100%"
                    language={selectedSubmission.language || selectedSubmission.challenge.language}
                    value={selectedSubmission.code}
                    onMount={handleEditorDidMount}
                    theme="vs-dark"
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      fontSize: 15,
                      fontFamily: "'JetBrains Mono', monospace",
                      padding: { top: 32, bottom: 32 },
                      lineNumbers: 'on',
                      glyphMargin: true,
                      folding: true,
                      automaticLayout: true,
                      lineHeight: 1.6,
                      letterSpacing: 0.5,
                      renderLineHighlight: 'all',
                    }}
                  />
                </Suspense>
                
                {/* Decorative gradients */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/5 blur-[100px] pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-600/5 blur-[100px] pointer-events-none" />
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-slate-700">
              <History className="w-20 h-20 mb-6 opacity-20" />
              <h3 className="text-xl font-bold uppercase tracking-widest">Select an entry from the archive</h3>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
