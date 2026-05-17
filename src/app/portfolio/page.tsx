"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

type Holding = {
  id: string;
  symbol: string;
  name: string;
  type: string;
  quantity: number;
};

const INDIAN_ASSETS = [
  { symbol: "RELIANCE.NS", name: "Reliance Industries", type: "Stock" },
  { symbol: "TCS.NS", name: "Tata Consultancy Services", type: "Stock" },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank", type: "Stock" },
  { symbol: "ICICIBANK.NS", name: "ICICI Bank", type: "Stock" },
  { symbol: "INFY.NS", name: "Infosys", type: "Stock" },
  { symbol: "SBIN.NS", name: "State Bank of India", type: "Stock" },
  { symbol: "BHARTIARTL.NS", name: "Bharti Airtel", type: "Stock" },
  { symbol: "ITC.NS", name: "ITC Limited", type: "Stock" },
  { symbol: "LARSEN.NS", name: "Larsen & Toubro", type: "Stock" },
  { symbol: "BAJFINANCE.NS", name: "Bajaj Finance", type: "Stock" },
  { symbol: "TATAMOTORS.NS", name: "Tata Motors", type: "Stock" },
  { symbol: "SUNPHARMA.NS", name: "Sun Pharmaceutical", type: "Stock" },
  { symbol: "MARUTI.NS", name: "Maruti Suzuki", type: "Stock" },
  { symbol: "M&M.NS", name: "Mahindra & Mahindra", type: "Stock" },
  { symbol: "ASIANPAINT.NS", name: "Asian Paints", type: "Stock" },
  { symbol: "GOLDBEES.NS", name: "Nippon India ETF Gold", type: "ETF" },
  { symbol: "SILVERBEES.NS", name: "Nippon India ETF Silver", type: "ETF" },
  { symbol: "NIFTYBEES.NS", name: "Nippon India ETF Nifty 50", type: "ETF" },
  { symbol: "LIQUIDBEES.NS", name: "Nippon India ETF Liquid", type: "ETF" },
];

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  // Form state
  const [selectedSymbol, setSelectedSymbol] = useState(INDIAN_ASSETS[0].symbol);
  const [quantity, setQuantity] = useState("");

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuantity, setEditQuantity] = useState<string>("");

  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/auth");
    } else {
      setUser(session.user);
      fetchHoldings(session.user.id);
    }
  };

  const fetchHoldings = async (userId: string) => {
    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
      
    if (data) setHoldings(data);
    setLoading(false);
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSymbol || !quantity || !user) return;

    const selectedAsset = INDIAN_ASSETS.find(a => a.symbol === selectedSymbol);
    if (!selectedAsset) return;

    const newAsset = {
      user_id: user.id,
      symbol: selectedAsset.symbol,
      name: selectedAsset.name,
      type: selectedAsset.type,
      quantity: parseFloat(quantity),
    };

    const { data, error } = await supabase
      .from('portfolios')
      .insert([newAsset])
      .select();

    if (error) {
      alert(error.message);
    } else if (data) {
      setHoldings([data[0], ...holdings]);
      setQuantity("");
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editQuantity) return;
    
    const { data, error } = await supabase
      .from('portfolios')
      .update({ quantity: parseFloat(editQuantity) })
      .eq('id', id)
      .select();

    if (error) {
      alert(error.message);
    } else if (data) {
      setHoldings(holdings.map(h => h.id === id ? data[0] : h));
      setEditingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('portfolios')
      .delete()
      .eq('id', id);

    if (!error) {
      setHoldings(holdings.filter(h => h.id !== id));
    }
  };

  if (loading) return <div className="min-h-screen bg-[#050505] text-[#ff6600] flex justify-center items-center font-mono">LOADING SECURE UPLINK...</div>;

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] font-mono p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-end border-b border-[#333] pb-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tighter text-[#ff6600] flex items-center gap-3">
              PORTFOLIO COMMAND
            </h1>
            <p className="text-[#888] mt-1 uppercase tracking-widest text-sm">Asset Management Console</p>
          </div>
          <Link href="/dashboard" className="text-[#ff6600] border border-[#ff6600] hover:bg-[#ff6600] hover:text-black px-4 py-2 rounded text-sm uppercase tracking-widest transition-colors">
            Return to Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Add Asset Form */}
          <div className="md:col-span-1 bg-[#111] p-6 rounded-xl border border-[#333] shadow-[0_0_15px_rgba(255,102,0,0.05)] h-fit">
            <h2 className="text-[#ff6600] text-sm uppercase tracking-widest mb-6 border-b border-[#333] pb-2">Add New Asset</h2>
            <form onSubmit={handleAddAsset} className="space-y-4">
              <div>
                <label className="block text-[#888] text-xs uppercase mb-1">Select Asset</label>
                <select 
                  value={selectedSymbol} 
                  onChange={e => setSelectedSymbol(e.target.value)} 
                  className="w-full bg-[#0a0a0a] border border-[#333] rounded p-2 text-sm text-white focus:border-[#ff6600] outline-none"
                >
                  {INDIAN_ASSETS.map(asset => (
                    <option key={asset.symbol} value={asset.symbol}>
                      {asset.symbol} - {asset.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#888] text-xs uppercase mb-1">Quantity</label>
                <input required type="number" step="any" value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full bg-[#0a0a0a] border border-[#333] rounded p-2 text-sm text-white focus:border-[#ff6600] outline-none" />
              </div>
              <button type="submit" className="w-full bg-[#222] border border-[#ff6600] text-[#ff6600] hover:bg-[#ff6600] hover:text-black font-bold py-2 rounded uppercase tracking-widest transition-colors mt-2 text-sm">
                Register Asset
              </button>
            </form>
          </div>

          {/* Current Holdings List */}
          <div className="md:col-span-2 bg-[#111] p-6 rounded-xl border border-[#333] shadow-[0_0_15px_rgba(255,102,0,0.05)]">
            <h2 className="text-[#ff6600] text-sm uppercase tracking-widest mb-6 border-b border-[#333] pb-2 flex justify-between">
              <span>Active Holdings</span>
              <span className="text-[#888]">{holdings.length} Assets</span>
            </h2>
            
            {holdings.length === 0 ? (
              <div className="text-[#555] text-center py-10 border border-dashed border-[#333] rounded">
                No active assets in secure vault.
              </div>
            ) : (
              <div className="space-y-4">
                {holdings.map(asset => (
                  <div key={asset.id} className="flex justify-between items-center p-4 bg-[#0a0a0a] border border-[#222] rounded hover:border-[#333] transition-colors">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-white font-bold text-lg">{asset.symbol}</span>
                        <span className="text-[#555] text-xs border border-[#333] px-2 py-0.5 rounded uppercase">{asset.type}</span>
                      </div>
                      <div className="text-[#888] text-sm mt-1">{asset.name}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      {editingId === asset.id ? (
                        <div className="text-right">
                          <input 
                            type="number" 
                            step="any"
                            value={editQuantity} 
                            onChange={e => setEditQuantity(e.target.value)} 
                            className="w-24 bg-[#111] border border-[#ff6600] rounded p-1 text-sm text-white focus:outline-none text-right"
                            autoFocus
                          />
                          <div className="flex gap-2 justify-end mt-1">
                            <button onClick={() => handleSaveEdit(asset.id)} className="text-[#0f0] text-xs hover:underline">Save</button>
                            <button onClick={() => setEditingId(null)} className="text-[#888] text-xs hover:underline">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-right">
                          <div className="text-[#888] text-xs uppercase">Quantity</div>
                          <div className="text-white font-mono">{asset.quantity}</div>
                        </div>
                      )}
                      
                      <div className="flex gap-1 border-l border-[#333] pl-4">
                        <button 
                          onClick={() => {
                            setEditingId(asset.id);
                            setEditQuantity(asset.quantity.toString());
                          }}
                          className="text-[#888] hover:text-white hover:bg-[#333] p-2 rounded transition-colors"
                          title="Edit Quantity"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button 
                          onClick={() => handleDelete(asset.id)}
                          className="text-red-500 hover:bg-red-500/20 p-2 rounded transition-colors"
                          title="Remove Asset"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
