import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] font-mono flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background Decorative Grid */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" 
        style={{
          backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      ></div>

      <div className="z-10 text-center space-y-8 max-w-3xl">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-[#ff6600] flex flex-col md:flex-row items-center justify-center gap-4">
            <span className="w-6 h-6 md:w-8 md:h-8 bg-[#ff6600] inline-block animate-pulse shadow-[0_0_20px_rgba(255,102,0,0.8)]"></span>
            PORTFOLIOGUARD
          </h1>
          <p className="text-[#888] md:text-xl uppercase tracking-widest mt-4">
            AI-Driven Geopolitical Impact Terminal
          </p>
        </div>

        <p className="text-[#aaa] text-lg max-w-xl mx-auto leading-relaxed border-l-2 border-[#ff6600] pl-6 text-left">
          Analyze real-time geopolitical events and their immediate financial impact on your portfolio using advanced AI agents. Stay ahead of the curve.
        </p>

        <div className="pt-8">
          <Link href="/dashboard"
            className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-black uppercase tracking-widest bg-[#ff6600] hover:bg-[#ff8533] transition-all rounded-xl shadow-[0_0_20px_rgba(255,102,0,0.3)] hover:shadow-[0_0_30px_rgba(255,102,0,0.6)] overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2">
              Enter Terminal 
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </span>
          </Link>
        </div>
      </div>

      {/* Footer minimal info */}
      <div className="absolute bottom-8 text-[#555] text-xs uppercase tracking-widest text-center w-full">
        System Status: <span className="text-[#ff6600] animate-pulse">Online</span> | SECURE CONNECTION ESTABLISHED
      </div>

    </div>
  );
}
