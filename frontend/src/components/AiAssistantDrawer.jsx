import React, { useState, useRef, useEffect, useCallback } from 'react';
import api from '../lib/api';
import ReactMarkdown from 'react-markdown';
import { Bot, Send, X, Sparkles, AlertCircle, Zap, Users, ShieldAlert, Copy, Check } from 'lucide-react';

// ─── Typing indicator dots ───────────────────────────────────────────────────
// Three modern stagger-bouncing dots with CSS keyframe animation
const TypingIndicator = () => (
  <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl rounded-tl-none bg-[#121824]/90 backdrop-blur-md border border-slate-800/80 shadow-[0_0_20px_rgba(99,102,241,0.12)] w-fit animate-slide-in-bubble">
    <div className="flex gap-1.5 items-end">
      {[0, 200, 400].map((delay) => (
        <div
          key={delay}
          className="w-2 h-2 rounded-full bg-gradient-to-b from-indigo-400 to-violet-500 animate-bounce-dot shadow-[0_0_6px_rgba(99,102,241,0.6)]"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
    <span className="text-xs text-slate-400 font-medium tracking-wide">WorkPulse AI is thinking...</span>
  </div>
);

// ─── Quick Prompt Button ────────────────────────────────────────────────────
const QuickPromptButton = ({ icon: Icon, label, prompt, onClick, disabled }) => (
  <button
    onClick={() => onClick(prompt)}
    disabled={disabled}
    title={prompt}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-500/20 hover:border-indigo-500/80 bg-[#121824]/60 hover:bg-indigo-500/10 text-slate-350 hover:text-indigo-200 text-[11px] font-medium transition-all duration-300 ease-in-out hover:shadow-[0_0_15px_rgba(99,102,241,0.25)] hover:scale-[1.02] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
  >
    <Icon className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
    {label}
  </button>
);

// ─── Main AI Assistant Drawer ──────────────────────────────────────────────────
const AiAssistantDrawer = ({ isOpen, onClose, selectedWeek }) => {
  const [messages, setMessages] = useState([
    {
      id: 0,
      sender: 'ai',
      text: `## 👋 Welcome to WorkPulse AI

I'm your **executive project intelligence assistant**. I have real-time access to your team's weekly report database.

Ask me anything about:
- **Report submissions** and compliance
- **Blocker analysis** and risk assessment  
- **Workload distribution** and hours logged
- **Team performance** summaries

Use the quick buttons below to get started instantly.`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const messageIdRef = useRef(1);

  // Auto-scroll to bottom whenever messages or loading state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Focus input when drawer opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const quickPrompts = [
    {
      icon: Zap,
      label: "Summarize this week's blockers",
      prompt: "Summarize this week's blockers",
      endpoint: 'blockers',
    },
    {
      icon: Users,
      label: 'Generate overall team summary',
      prompt: 'Generate overall team summary',
      endpoint: 'summary',
    },
    {
      icon: ShieldAlert,
      label: 'Who has missing reports?',
      prompt: 'Which team members have not submitted their weekly report yet?',
      endpoint: 'chat',
    },
  ];

  const sendMessage = useCallback(async (textToSend, endpoint = 'chat') => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    if (!textToSend) setInput('');

    const userMsgId = messageIdRef.current++;
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, sender: 'user', text, timestamp: new Date() },
    ]);
    setLoading(true);
    setError('');

    try {
      let responseText;

      if (endpoint === 'summary') {
        const weekQuery = selectedWeek ? `?week_start_date=${selectedWeek}` : '';
        const data = await api.get(`/ai/summary${weekQuery}`);
        responseText = data.response;
      } else if (endpoint === 'blockers') {
        const weekQuery = selectedWeek ? `?week_start_date=${selectedWeek}` : '';
        const data = await api.get(`/ai/blockers${weekQuery}`);
        responseText = data.response;
      } else {
        // Default: POST /api/ai/chat (api helper prepends /api)
        const data = await api.post('/ai/chat', {
          prompt: text,
          week_start_date: selectedWeek || undefined,
        });
        responseText = data.response;
      }

      const aiMsgId = messageIdRef.current++;
      setMessages((prev) => [
        ...prev,
        { id: aiMsgId, sender: 'ai', text: responseText, timestamp: new Date() },
      ]);
    } catch (err) {
      console.error('AI request failed:', err);
      const errMsg = err.message || 'Request failed. Please try again.';
      setError(errMsg);
      const aiMsgId = messageIdRef.current++;
      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          sender: 'ai',
          text: `## ⚠️ Error\n\n${errMsg}\n\nPlease verify your **GEMINI_API_KEY** is correctly set in \`/backend/.env\`.`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, selectedWeek]);

  const handleQuickPrompt = useCallback((qp) => {
    sendMessage(qp.prompt, qp.endpoint);
  }, [sendMessage]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearHistory = () => {
    setMessages([{
      id: 0,
      sender: 'ai',
      text: "Chat cleared. How can I help you with this week's reports?",
      timestamp: new Date(),
    }]);
    setError('');
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay on mobile */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 sm:hidden"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div className="fixed top-0 right-0 w-full sm:w-[450px] lg:w-[500px] h-full bg-[#0B0F17]/95 backdrop-blur-md border-l border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col z-50 animate-slide-in-right">

        {/* ── HEADER ─────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-800/60 bg-[#0B0F17]/60 backdrop-blur-md shrink-0 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#584bf7] to-indigo-700 flex items-center justify-center shadow-lg shadow-indigo-950/50 border border-indigo-500/20">
                <Bot className="w-5 h-5 text-white" />
              </div>
              {/* Live status dot with ambient emerald glow pulse */}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#0B0F17] animate-emerald-glow" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                WorkPulse AI
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              </h3>
              <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-emerald-glow" />
                AI Online · {selectedWeek ? `Week of ${selectedWeek}` : 'All recent reports'} · Gemini 1.5 Flash
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              id="ai-clear-btn"
              name="ai-clear-btn"
              onClick={clearHistory}
              className="px-2.5 py-1 rounded-lg text-[10px] text-slate-400 hover:text-slate-205 hover:bg-slate-800/40 border border-transparent hover:border-slate-800 transition-all duration-200"
              title="Clear chat history"
            >
              Clear
            </button>
            <button
              id="ai-close-btn"
              name="ai-close-btn"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent hover:border-slate-800 transition-all duration-200"
              title="Close AI Assistant"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* ── QUICK PROMPT STRIP ──────────────────────────────────────────── */}
        <div className="px-4 py-3 border-b border-slate-800/40 bg-[#121824]/40 backdrop-blur-sm shrink-0">
          <p className="text-[9px] uppercase tracking-widest text-slate-505 font-semibold mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,1)]"></span>
            Quick Actions
          </p>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((qp, idx) => (
              <QuickPromptButton
                key={idx}
                icon={qp.icon}
                label={qp.label}
                prompt={qp.prompt}
                onClick={() => handleQuickPrompt(qp)}
                disabled={loading}
              />
            ))}
          </div>
        </div>

        {/* ── MESSAGES SCROLL AREA ────────────────────────────────────────── */}
        <div
          className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-smooth bg-gradient-to-b from-[#0B0F17] to-[#121824]/30"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#1e293b transparent' }}
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end ml-6' : 'items-start mr-4'}`}
            >
              {msg.sender === 'user' ? (
                <div className="px-4 py-3 rounded-2xl rounded-tr-none bg-gradient-to-br from-indigo-600 to-indigo-800 text-white text-sm shadow-lg shadow-indigo-950/50 hover:shadow-[0_0_18px_rgba(99,102,241,0.35)] transition-all duration-300 max-w-full border border-indigo-500/20 animate-slide-in-bubble">
                  <p className="whitespace-pre-wrap leading-relaxed font-medium">{msg.text}</p>
                </div>
              ) : (
                <div className="relative group w-full animate-slide-in-bubble">
                  <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                    <button
                      onClick={() => copyToClipboard(msg.text, msg.id)}
                      className="p-1 rounded bg-[#0b0f17]/90 border border-slate-805 hover:border-indigo-500 hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-400 transition-all duration-200 shadow-lg cursor-pointer"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-450 animate-pulse" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="px-4 py-3.5 rounded-2xl rounded-tl-none bg-[#121824]/90 backdrop-blur-md border border-slate-800 shadow-[0_0_15px_rgba(99,102,241,0.15)] max-w-full">
                    <ReactMarkdown
                      components={{
                        h1: ({node, ...props}) => <h1 className="text-sm font-bold text-white mt-3 mb-2 pb-1.5 border-b border-slate-800" {...props} />,
                        h2: ({node, ...props}) => <h2 className="text-sm font-bold text-white mt-3 mb-1.5" {...props} />,
                        h3: ({node, ...props}) => <h3 className="text-xs font-semibold text-slate-200 mt-2.5 mb-1" {...props} />,
                        p: ({node, ...props}) => <div className="text-base text-slate-300 leading-relaxed my-1.5" {...props} />,
                        pre: ({node, ...props}) => <pre className="bg-[#0B0F17]/90 border border-slate-800 p-3 rounded-lg overflow-x-auto my-2 w-full block" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-1.5 my-2" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal pl-4 space-y-1.5 my-2" {...props} />,
                        li: ({node, ...props}) => <li className="text-xs text-slate-300 leading-relaxed" {...props} />,
                        strong: ({node, ...props}) => <strong className="font-bold text-indigo-300" {...props} />,
                        hr: ({node, ...props}) => <hr className="border-slate-800/60 my-2.5" {...props} />,
                        code: ({node, inline, ...props}) => inline ? (
                          <code className="bg-[#0b0f17] px-1.5 py-0.5 rounded text-indigo-400 font-mono text-[11px] border border-slate-800/60" {...props} />
                        ) : (
                          <code className="text-[11px] font-mono text-indigo-300 select-all" {...props} />
                        ),
                      }}
                    >
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
              <span className="text-[9px] text-slate-550 mt-1.5 px-1 font-medium">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}

          {loading && (
            <div className="flex items-start mr-4">
              <TypingIndicator />
            </div>
          )}

          {error && !loading && (
            <div className="flex items-start gap-2 px-3 py-2.5 bg-red-950/40 border border-red-800/40 rounded-xl text-xs text-red-400 animate-slide-in-bubble shadow-[0_0_15px_rgba(239,68,68,0.15)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ── INPUT FORM ──────────────────────────────────────────────────── */}
        <div className="px-4 py-4 border-t border-slate-800/60 bg-[#0B0F17]/80 backdrop-blur-md shrink-0 shadow-[0_-4px_20px_rgba(0,0,0,0.3)]">
          <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                id="ai-chat-input"
                name="ai-chat-input"
                type="text"
                placeholder="Ask about reports, hours, blockers..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                autoComplete="off"
                className="w-full h-10 px-4 rounded-xl bg-[#121824]/60 border border-slate-800 text-slate-200 text-xs placeholder-slate-600 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/30 transition-all duration-300 disabled:opacity-50 hover:border-slate-700 shadow-inner"
              />
            </div>
            <button
              id="ai-send-btn"
              name="ai-send-btn"
              type="submit"
              disabled={loading || !input.trim()}
              className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 hover:from-indigo-500 hover:to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-950/50 hover:shadow-[0_0_18px_rgba(99,102,241,0.45)] transition-all duration-300 ease-in-out hover:scale-[1.05] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 border border-indigo-500/20 cursor-pointer"
              title="Send message"
            >
              {loading ? (
                <div className="animate-dual-ring w-4 h-4" style={{ borderWidth: '2px' }} />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
          <p className="text-[9px] text-slate-600 text-center mt-2.5 uppercase tracking-wider">
            Responses generated from live database context · Powered by Google Gemini
          </p>
        </div>

      </div>
    </>
  );
};

export default AiAssistantDrawer;
