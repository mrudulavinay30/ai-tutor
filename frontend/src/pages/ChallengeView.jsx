import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  getChallenge, 
  getHint,
  toggleArchive
} from '../api';
import { useStreamingEvaluation } from '../hooks/useStreamingEvaluation';
import CodeEditor from '../components/Editor';
import FeedbackPanel from '../components/FeedbackPanel';
import AITutorPanel from '../components/AITutorPanel';
import { SUPPORTED_LANGUAGES, LANGUAGE_TEMPLATES } from '../utils/languages';
import { 
  ChevronLeft, 
  Play, 
  Activity, 
  Layout, 
  MessageSquare, 
  Clock, 
  ShieldCheck,
  Share2,
  Terminal,
  Cpu,
  History,
  CheckCircle2,
  Bookmark
} from 'lucide-react';

export default function ChallengeView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(LANGUAGE_TEMPLATES['javascript']);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { streamedResponse, finalResult, isStreaming, error: streamError, evaluateStream } = useStreamingEvaluation();

  const [hintText, setHintText] = useState(null);
  const [requestingHint, setRequestingHint] = useState(false);
  const [activeTab, setActiveTab] = useState('tutor'); // 'tutor' | 'feedback'

  const [elapsedMs, setElapsedMs] = useState(0);
  const lastActiveRef = useRef(Date.now());
  const [timerActive, setTimerActive] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const [isArchived, setIsArchived] = useState(user?.archivedChallenges?.includes(id) || false);

  const handleToggleArchive = async () => {
    try {
      const res = await toggleArchive({ challengeId: id });
      setIsArchived(res.data.archivedChallenges.includes(id));
      const updatedUser = { ...user, archivedChallenges: res.data.archivedChallenges };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      console.error('Failed to toggle archive:', err);
    }
  };

  useEffect(() => {
    fetchChallenge();
  }, [id]);

  useEffect(() => {
    if (finalResult && finalResult.feedback) {
      setFeedback(finalResult.feedback);
      // Always stop the timer when feedback arrives — score doesn't matter
      setTimerActive(false);
    }
  }, [finalResult]);

  useEffect(() => {
    let interval;
    if (timerActive) {
      interval = setInterval(() => {
        const now = Date.now();
        const delta = now - lastActiveRef.current;
        lastActiveRef.current = now;
        setElapsedMs(prev => prev + delta);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const fetchChallenge = async () => {
    setLoading(true);
    try {
      const res = await getChallenge(id);
      setChallenge(res.data);
      if (res.data.language && SUPPORTED_LANGUAGES.find(l => l.value === res.data.language)) {
        setLanguage(res.data.language);
        setCode(res.data.starterCode || LANGUAGE_TEMPLATES[res.data.language]);
      }
      lastActiveRef.current = Date.now();
      setTimerActive(true);
    } catch (err) {
      setError('Neural link synchronization failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!code.trim() || code.trim() === '// Write your solution here') {
      setError('Empty transmission. Please provide logic.');
      return;
    }

    setTimerActive(false);
    setError('');
    setFeedback(null);
    setActiveTab('feedback');

    await evaluateStream({
      userId: user.id,
      challengeId: id,
      code,
      language,
      durationMs: elapsedMs,
      timezoneOffset: new Date().getTimezoneOffset()
    }, localStorage.getItem('token'));
  };

  const handleGetHint = async (level, question = null) => {
    setRequestingHint(true);
    try {
      const res = await getHint(id, { code, level, question });
      setHintText(res.data);
    } catch (err) {
      if (err.response?.status === 429) {
        setError(err.response.data.error || 'Please wait before requesting another hint.');
      } else {
        setError('Communication with neural assistant interrupted.');
      }
    } finally {
      setRequestingHint(false);
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(() => {
          setShareCopied(true);
          setTimeout(() => setShareCopied(false), 2500);
        });
      } else {
        // Fallback for non-secure contexts (http://localhost)
        const el = document.createElement('textarea');
        el.value = url;
        el.style.position = 'fixed';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.focus();
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2500);
      }
    } catch (e) {
      // Last resort - show URL in alert
      window.prompt('Copy this link:', url);
    }
  };

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (loading) return (
    <div className="h-screen bg-[#050510] flex flex-col items-center justify-center space-y-4">
      <div className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Initializing Environment</span>
    </div>
  );

  return (
    <div className="h-screen bg-[#050510] flex flex-col overflow-hidden selection:bg-violet-500/30">
      
      {/* HUD Header */}
      <header className="h-16 flex-shrink-0 border-b border-white/5 bg-white/[0.02] backdrop-blur-md flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/challenges')}
            className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="flex flex-col">
            <h1 className="text-sm font-black text-white uppercase tracking-tight leading-none mb-1">
              {challenge?.title || 'Unknown Script'}
            </h1>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                <ShieldCheck className="w-3 h-3 text-violet-500" />
                Level {challenge?.difficulty || 1}
              </div>
              <div className="w-1 h-1 rounded-full bg-white/10" />
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                <Clock className="w-3 h-3 text-cyan-500" />
                {formatTime(elapsedMs)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleToggleArchive}
            title={isArchived ? "Remove from Archives" : "Save to Archives"}
            className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white relative group"
          >
            <Bookmark className={`w-5 h-5 ${isArchived ? 'fill-violet-500 text-violet-500' : ''}`} />
            <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[9px] font-bold uppercase tracking-widest text-slate-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">Archive</span>
          </button>
          
          {/* Archive / History shortcut — Navbar is hidden on this page */}
          <button
            onClick={() => navigate('/history')}
            title="View submission history"
            className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white relative group"
          >
            <History className="w-5 h-5" />
            <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[9px] font-bold uppercase tracking-widest text-slate-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">History</span>
          </button>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold text-slate-400 outline-none focus:border-violet-500/50 transition-all hover:bg-white/10"
          >
            {SUPPORTED_LANGUAGES.map(lang => (
              <option key={lang.value} value={lang.value}>{lang.label}</option>
            ))}
          </select>
          
          <div className="h-8 w-px bg-white/5 mx-2" />
          
          <button 
            onClick={handleSubmit}
            disabled={isStreaming}
            className="btn-primary h-10 px-6 flex items-center gap-3 group relative overflow-hidden"
          >
            {isStreaming ? (
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Play className="w-4 h-4 fill-white group-hover:scale-110 transition-transform" />
                <span className="text-xs uppercase tracking-tighter">Initialize Execution</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Share Toast Notification */}
      {shareCopied && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl backdrop-blur-md shadow-xl">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Link Copied to Clipboard!</span>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left: Mission Intel */}
        <aside className="w-[320px] 2xl:w-[400px] border-r border-white/5 flex flex-col bg-white/[0.01]">
          <div className="p-6 overflow-y-auto flex-1 space-y-10 scrollbar-thin">
            <section>
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">
                <Terminal className="w-3 h-3" />
                Primary Objective
              </div>
              <p className="text-sm font-medium text-slate-300 leading-relaxed text-balance">
                {challenge?.description}
              </p>
            </section>

            {challenge?.constraints && (
              <section>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">
                  <Activity className="w-3 h-3" />
                  System Constraints
                </div>
                <div className="space-y-2">
                  {JSON.parse(challenge.constraints || '[]').map((c, i) => (
                    <div key={i} className="flex gap-3 text-xs text-slate-400 font-medium">
                      <div className="w-1 h-1 rounded-full bg-violet-600 mt-1.5 flex-shrink-0" />
                      {c}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {challenge?.examples && (
              <section>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">
                  <Layout className="w-3 h-3" />
                  Pattern Samples
                </div>
                <div className="space-y-4">
                  {JSON.parse(challenge.examples || '[]').map((ex, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-white/2 border border-white/5 space-y-2">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Example {i+1}</div>
                      <div className="font-mono text-[11px] text-cyan-400 bg-black/20 p-2 rounded-lg break-all">
                        <span className="text-slate-600 mr-2">IN:</span>{ex.input}
                      </div>
                      <div className="font-mono text-[11px] text-emerald-400 bg-black/20 p-2 rounded-lg break-all">
                        <span className="text-slate-600 mr-2">OUT:</span>{ex.output}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
          
          <div className="p-4 border-t border-white/5 bg-white/[0.02] relative">
            <button
              onClick={handleShare}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all group"
            >
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-white transition-colors">
                {shareCopied ? '✓ Link Copied!' : 'Share Mission'}
              </span>
              <Share2 className={`w-4 h-4 transition-colors ${shareCopied ? 'text-emerald-400' : 'text-slate-500 group-hover:text-white'}`} />
            </button>
          </div>
        </aside>

        {/* Center: Neural IDE */}
        <section className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 relative">
            <CodeEditor
              code={code}
              onChange={setCode}
              language={language}
            />
            
            {/* Corner Deco */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 blur-[80px] pointer-events-none" />
          </div>
          
          {/* Terminal / Status Bar */}
          <div className="h-10 border-t border-white/5 bg-black flex items-center justify-between px-6 text-[10px] font-bold uppercase tracking-widest text-slate-600">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Cpu className="w-3 h-3" />
                Neural Processor Active
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-emerald-500" />
                </div>
                Link Stabilized
              </div>
            </div>
            <div>UTF-8 | {language.toUpperCase()}</div>
          </div>
        </section>

        {/* Right: Analysis Panel */}
        <aside className="w-[400px] 2xl:w-[480px] border-l border-white/5 flex flex-col bg-white/[0.01]">
          <div className="flex border-b border-white/5 bg-white/[0.02]">
            <button 
              onClick={() => setActiveTab('tutor')}
              className={`flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === 'tutor' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Neural Assistant
              {activeTab === 'tutor' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-[2px] bg-violet-500" />}
            </button>
            <button 
              onClick={() => setActiveTab('feedback')}
              className={`flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === 'feedback' ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Logical Analysis
              {feedback && <div className="absolute top-3 right-10 w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />}
              {activeTab === 'feedback' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-[2px] bg-violet-500" />}
            </button>
          </div>

          <div className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {activeTab === 'tutor' ? (
                <motion.div 
                  key="tutor"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full"
                >
                  <AITutorPanel
                    code={code}
                    challenge={challenge}
                    onGetHint={handleGetHint}
                    hintResponse={hintText}
                    loading={requestingHint}
                  />
                </motion.div>
              ) : (
                <motion.div 
                  key="feedback"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full"
                >
                  <FeedbackPanel feedback={feedback} isStreaming={isStreaming} streamedResponse={streamedResponse} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </aside>
      </main>
    </div>
  );
}
