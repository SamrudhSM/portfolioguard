import React from 'react';

export interface Impact {
  symbol: string;
  sentiment: "positive" | "negative" | "neutral";
  rationale: string;
}

export interface AnalysisData {
  summary: string;
  impacts: Impact[];
}

interface ImpactReportProps {
  data: AnalysisData | null;
  isLoading: boolean;
}

export default function ImpactReport({ data, isLoading }: ImpactReportProps) {
  if (isLoading) {
    return (
      <div className="w-full h-64 flex flex-col items-center justify-center border border-[#333] rounded-xl bg-gradient-to-br from-[#111] to-[#0a0a0a] shadow-[0_0_15px_rgba(0,0,0,0.5)]">
        <div className="w-10 h-10 border-4 border-[#ff6600] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-[#888] font-mono animate-pulse">Running Geopolitical Analysis...</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="w-full border border-[#333] rounded-xl bg-gradient-to-br from-[#111] to-[#0a0a0a] shadow-[0_4px_30px_rgba(0,0,0,0.8)] overflow-hidden font-mono">
      <div className="bg-[#1a1a1a] border-b border-[#333] p-4 flex items-center justify-between">
        <h2 className="text-[#ff6600] text-lg font-bold tracking-widest uppercase">Analysis Complete</h2>
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="mb-8">
          <h3 className="text-[#888] text-sm uppercase tracking-wide mb-2">Executive Summary</h3>
          <p className="text-[#e0e0e0] leading-relaxed border-l-2 border-[#ff6600] pl-4">
            {data.summary}
          </p>
        </div>

        <div>
          <h3 className="text-[#888] text-sm uppercase tracking-wide mb-4">Portfolio Impact Map</h3>
          <div className="grid gap-4">
            {data.impacts.map((impact) => {
              const sentimentColor = 
                impact.sentiment.toLowerCase() === 'positive' ? 'text-green-400 border-green-500/30 bg-green-500/5' :
                impact.sentiment.toLowerCase() === 'negative' ? 'text-red-400 border-red-500/30 bg-red-500/5' :
                'text-yellow-400 border-yellow-500/30 bg-yellow-500/5';
                
              const indicator =
                impact.sentiment.toLowerCase() === 'positive' ? '▲' :
                impact.sentiment.toLowerCase() === 'negative' ? '▼' : '◆';

              return (
                <div key={impact.symbol} className={`p-4 border rounded-lg ${sentimentColor} transition-all duration-300 hover:shadow-[0_0_15px_currentColor] hover:-translate-y-1`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-xl tracking-wider text-white">
                      {impact.symbol}
                    </span>
                    <span className="flex items-center gap-2 uppercase text-xs font-bold tracking-widest">
                      {indicator} {impact.sentiment}
                    </span>
                  </div>
                  <p className="text-[#aaa] text-sm leading-relaxed">
                    {impact.rationale}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
