"use client";

import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import KnowledgeGraph from '@/components/KnowledgeGraph';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

type Holding = {
  symbol: string;
  name: string;
  type: string;
  quantity: number;
};

const DEFAULT_INDIAN_PORTFOLIO: Holding[] = [
  { symbol: "RELIANCE.NS", name: "Reliance Industries", type: "Stock", quantity: 50 },
  { symbol: "TCS.NS", name: "Tata Consultancy Services", type: "Stock", quantity: 20 },
  { symbol: "INFY.NS", name: "Infosys", type: "Stock", quantity: 45 },
  { symbol: "GOLDBEES.NS", name: "Nippon India ETF Gold", type: "ETF", quantity: 100 },
];

export default function DashboardPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'System Initialized. Portfolio linked. How can I assist you with your geopolitical analysis today?' }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'default' | 'graph-focus'>('default');
  const [graphRefreshCounter, setGraphRefreshCounter] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auth and Portfolio state
  const [user, setUser] = useState<any>(null);
  const [portfolio, setPortfolio] = useState<Holding[]>(DEFAULT_INDIAN_PORTFOLIO);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, viewMode]);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchPortfolio(session.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchPortfolio(session.user.id);
      else setPortfolio(DEFAULT_INDIAN_PORTFOLIO);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchPortfolio = async (userId: string) => {
    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
      
    if (data && data.length > 0) {
      setPortfolio(data);
    } else {
      setPortfolio([]);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages.filter((m, i) => i !== 0), userMsg],
          portfolio: portfolio,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch analysis");
      }

      const result = await response.json();
      if (result.status === "success") {
        setMessages(prev => [...prev, { role: 'assistant', content: result.data.message }]);
        setGraphRefreshCounter(prev => prev + 1);
      } else {
        throw new Error(result.message || "Analysis failed");
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `**Error:** ${err.message || "An unexpected error occurred"}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#050505] text-[#e0e0e0] font-mono flex flex-col p-4 md:p-6 overflow-hidden">
      
      {/* Header Section */}
      <div className="flex-none border-b border-[#333] pb-4 mb-4 flex justify-between items-end relative">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tighter text-[#ff6600] flex items-center gap-3">
            <span className="w-3 h-3 md:w-4 md:h-4 bg-[#ff6600] inline-block animate-pulse"></span>
            PORTFOLIOGUARD
          </h1>
          <p className="text-[#888] mt-1 uppercase tracking-widest text-xs md:text-sm">
            Terminal / Active Session
          </p>
        </div>
        
        {/* Auth controls */}
        <div className="flex flex-col items-end gap-2">
          {user ? (
            <div className="text-xs text-[#888] uppercase tracking-widest flex items-center gap-4">
              <Link href="/portfolio" className="text-[#ff6600] border border-[#ff6600] px-2 py-1 rounded hover:bg-[#ff6600] hover:text-black transition-colors">[MANAGE PORTFOLIO]</Link>
              <span>OP: {user.email}</span>
              <button onClick={handleLogout} className="text-[#ff6600] hover:text-[#ff8533]">[LOGOUT]</button>
            </div>
          ) : (
            <Link href="/auth" className="text-xs text-[#ff6600] hover:text-[#ff8533] uppercase tracking-widest border border-[#ff6600] px-3 py-1 rounded transition-colors">
              [SYSTEM LOGIN]
            </Link>
          )}

          <div className="text-xs text-[#555] uppercase tracking-widest text-right hidden sm:block">
            <span className="text-[#0f0]">●</span> SECURE UPLINK <br/>
            MODEL: GROQ LLAMA3-70B
          </div>
        </div>
      </div>

      <div className={`flex-1 flex gap-6 min-h-0 ${viewMode === 'default' ? 'flex-col' : 'flex-col md:flex-row'}`}>
        
        {/* Top Half: Portfolio & Graph (Default Mode) */}
        {viewMode === 'default' && (
          <div className="flex flex-col md:flex-row gap-6 h-1/3 min-h-[200px] shrink-0">
            
            {/* Top Left: Active Portfolio */}
            <div className="bg-[#111] border border-[#333] rounded-xl p-5 shadow-[0_0_15px_rgba(255,102,0,0.05)] w-full md:w-1/3 flex flex-col min-h-0">
              <h2 className="text-[#ff6600] text-xs uppercase tracking-widest mb-4 border-b border-[#333] pb-2 flex justify-between shrink-0">
                <span>Active Portfolio {user ? '(Saved)' : '(Mock)'}</span>
                <span className="text-[#888] animate-pulse">Live</span>
              </h2>
              <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                {portfolio.map((item) => (
                  <div key={item.symbol} className="flex justify-between items-center text-sm border-b border-[#222] pb-2">
                    <div>
                      <div className="text-[#e0e0e0] font-bold">{item.symbol}</div>
                      <div className="text-[#555] text-xs">{item.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[#888]">{item.quantity} units</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Right: Knowledge Graph */}
            <div className="bg-[#111] border border-[#333] rounded-xl p-5 shadow-[0_0_15px_rgba(255,102,0,0.05)] w-full md:w-2/3 flex flex-col relative overflow-hidden group min-h-0">
              <div className="flex justify-between items-center mb-4 border-b border-[#333] pb-2 z-10 shrink-0">
                <h2 className="text-[#ff6600] text-xs uppercase tracking-widest">
                  Geopolitical Knowledge Graph
                </h2>
                <button 
                  onClick={() => setViewMode('graph-focus')}
                  className="text-xs text-[#888] hover:text-[#ff6600] uppercase tracking-widest flex items-center gap-2 transition-colors border border-[#333] hover:border-[#ff6600] px-3 py-1 rounded"
                >
                  Expand ⤢
                </button>
              </div>
              <div className="flex-1 w-full h-full relative z-20">
                <KnowledgeGraph refreshTrigger={graphRefreshCounter} />
              </div>
            </div>

          </div>
        )}

        {/* Graph Focus Mode (Right Side) */}
        {viewMode === 'graph-focus' && (
          <div className="bg-[#111] border border-[#333] rounded-xl p-5 shadow-[0_0_15px_rgba(255,102,0,0.05)] flex-1 flex flex-col relative overflow-hidden group min-h-0 order-1 md:order-2">
            <div className="flex justify-between items-center mb-4 border-b border-[#333] pb-2 z-10 shrink-0">
              <h2 className="text-[#ff6600] text-xs uppercase tracking-widest">
                Geopolitical Knowledge Graph
              </h2>
              <button 
                onClick={() => setViewMode('default')}
                className="text-xs text-[#888] hover:text-[#ff6600] uppercase tracking-widest flex items-center gap-2 transition-colors border border-[#333] hover:border-[#ff6600] px-3 py-1 rounded"
              >
                Collapse ⤡
              </button>
            </div>
            <div className="flex-1 w-full h-full relative z-20">
              <KnowledgeGraph refreshTrigger={graphRefreshCounter} />
            </div>
          </div>
        )}

        {/* Bottom / Left Side: Chat Interface */}
        <div className={`flex flex-col bg-[#111] border border-[#333] rounded-xl shadow-[0_0_15px_rgba(255,102,0,0.05)] overflow-hidden ${viewMode === 'default' ? 'flex-1 min-h-[300px]' : 'w-full md:w-1/3 h-full order-2 md:order-1'}`}>
          <div className="bg-[#1a1a1a] border-b border-[#333] px-5 py-3 flex justify-between items-center text-[10px] sm:text-xs uppercase tracking-widest text-[#888] shrink-0">
            <span>Terminal Uplink</span>
            <span className={isLoading ? "text-[#ff6600] animate-pulse" : ""}>{isLoading ? "Processing Analysis..." : "Idle"}</span>
          </div>
          
          <div className="flex-1 p-5 overflow-y-auto space-y-6 custom-scrollbar">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] md:max-w-[80%] rounded-xl p-4 ${msg.role === 'user' ? 'bg-[#ff6600]/10 border border-[#ff6600]/30 text-[#e0e0e0]' : 'bg-[#1a1a1a] border border-[#333] text-[#ccc]'}`}>
                  <div className={`text-[10px] uppercase tracking-widest mb-3 ${msg.role === 'user' ? 'text-[#ff6600]' : 'text-[#888]'}`}>
                    {msg.role === 'user' ? 'Operator Input' : 'AI Analysis'}
                  </div>
                  <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-[#000] prose-pre:border prose-pre:border-[#333] prose-h3:text-[#ff6600] prose-a:text-[#ff6600] prose-table:border prose-table:border-[#333] prose-th:bg-[#222] prose-th:p-2 prose-td:p-2 prose-td:border-t prose-td:border-[#333] max-w-none text-sm font-sans">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-[#1a1a1a] border-t border-[#333] shrink-0">
            <form onSubmit={handleSend} className="relative flex items-center">
              <span className="absolute left-4 text-[#ff6600] font-bold text-lg pointer-events-none">›</span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about geopolitical events..."
                disabled={isLoading}
                className="w-full bg-[#0a0a0a] border border-[#333] rounded-lg py-4 pl-10 pr-24 text-[#e0e0e0] placeholder-[#555] focus:outline-none focus:border-[#ff6600] focus:ring-1 focus:ring-[#ff6600] transition-all disabled:opacity-50 text-sm"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="absolute right-2 bg-[#ff6600] hover:bg-[#ff8533] disabled:bg-[#333] disabled:text-[#555] text-black font-bold uppercase tracking-widest text-xs px-6 py-2 rounded transition-all"
              >
                Send
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
