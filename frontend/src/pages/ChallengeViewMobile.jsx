import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getChallenge, getHint, toggleArchive } from '../api';
import { useStreamingEvaluation } from '../hooks/useStreamingEvaluation';
import CodeEditor from '../components/Editor';
import FeedbackPanel from '../components/FeedbackPanel';
import AITutorPanel from '../components/AITutorPanel';
import { SUPPORTED_LANGUAGES, LANGUAGE_TEMPLATES } from '../utils/languages';
import { 
  ChevronLeft, 
  Play, 
  Clock, 
  Terminal, 
  BrainCircuit, 
  MessageSquare, 
  ShieldCheck,
  PanelTop,
  Bookmark
} from 'lucide-react';

export default function ChallengeViewMobile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(LANGUAGE_TEMPLATES['javascript']);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { streamedResponse, finalResult, isStreaming, error: streamError, evaluateStream } = useStreamingEvaluation();

  const [activeSheet, setActiveSheet] = useState(null); // 'info' | 'tutor' | 'feedback'
  const [elapsedMs, setElapsedMs] = useState(0);
  const lastActiveRef = useRef(Date.now());
  const [timerActive, setTimerActive] = useState(false);

  const [hintText, setHintText] = useState(null);
  const [requestingHint, setRequestingHint] = useState(false);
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
      if (finalResult.feedback.score >= 0) {
        setActiveSheet('feedback');
      }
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
      setError('Empty transmission.');
      return;
    }

    setTimerActive(false);
    setError('');
    setFeedback(null);
    setActiveSheet('feedback');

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
      console.error('Hint error:', err);
    } finally {
      setRequestingHint(false);
    }
  };

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (loading) return (
    <div className="h-screen bg-[#050510] flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="h-screen bg-[#050510] flex flex-col overflow-hidden text-slate-300">
      
      {/* HUD Header */}
      <header className="h-14 border-b border-white/5 bg-white/[0.02] flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/challenges')} className="p-1 text-slate-500 hover:text-white">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-white leading-none mb-0.5">
              {challenge?.title || 'Mission'}
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-bold text-violet-500 uppercase tracking-tighter flex items-center gap-1">
                <ShieldCheck className="w-2 h-2" /> LV.{challenge?.difficulty}
              </span>
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter flex items-center gap-1">
                <Clock className="w-2 h-2 text-cyan-500" /> {formatTime(elapsedMs)}
              </span>
            </div>
          </div>
        </div>

        <button 
          onClick={handleSubmit} 
          disabled={isStreaming}
          className="bg-violet-600 hover:bg-violet-500 text-white rounded-xl px-4 py-1.5 text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50"
        >
          {isStreaming ? 'Analysing...' : 'Submit'}
        </button>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 relative overflow-hidden flex flex-col">
        <div className="flex-1">
          <CodeEditor code={code} onChange={setCode} language={language} />
        </div>

        {/* Floating Action HUD - Mobile Specific */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-2 py-2 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
          <button 
            onClick={() => setActiveSheet('info')}
            className={`p-3 rounded-xl transition-all ${activeSheet === 'info' ? 'bg-violet-600/20 text-violet-400' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
          >
            <PanelTop className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setActiveSheet('tutor')}
            className={`p-3 rounded-xl transition-all ${activeSheet === 'tutor' ? 'bg-violet-600/20 text-violet-400' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
          >
            <BrainCircuit className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setActiveSheet('feedback')}
            className={`p-3 rounded-xl transition-all ${activeSheet === 'feedback' ? 'bg-violet-600/20 text-violet-400' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
          >
            <MessageSquare className="w-5 h-5" />
          </button>
        </div>
      </main>

      {/* Slide-up Interaction Sheets */}
      <AnimatePresence>
        {activeSheet && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveSheet(null)}
              className="absolute inset-0 bg-black/60 z-30"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="absolute bottom-0 left-0 right-0 max-h-[80vh] bg-[#050510] border-t border-white/10 rounded-t-[40px] z-40 flex flex-col overflow-hidden"
            >
              <div className="w-12 h-1 bg-white/10 rounded-full mx-auto my-4 flex-shrink-0" />
              
              <div className="flex-1 overflow-y-auto px-6 pb-12">
                {activeSheet === 'info' && (
                  <div className="space-y-6 pt-2">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">
                      <Terminal className="w-3 h-3" /> Mission Data
                    </div>
                    <h3 className="text-xl font-bold text-white">{challenge?.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed font-medium">{challenge?.description}</p>
                    
                    {challenge?.constraints && (
                      <div className="space-y-3">
                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Constraints</div>
                        <div className="grid grid-cols-1 gap-2">
                          {JSON.parse(challenge.constraints || '[]').map((c, i) => (
                            <div key={i} className="text-xs text-slate-500 border-l border-violet-500/30 pl-3">{c}</div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                {activeSheet === 'tutor' && (
                  <AITutorPanel
                    code={code}
                    challenge={challenge}
                    onGetHint={handleGetHint}
                    hintResponse={hintText}
                    loading={requestingHint}
                  />
                )}
                
                {activeSheet === 'feedback' && (
                  <FeedbackPanel feedback={feedback} isStreaming={isStreaming} streamedResponse={streamedResponse} />
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
