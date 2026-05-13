import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Newspaper, LayoutDashboard, Image as ImageIcon, ShieldCheck, AlertTriangle, CheckCircle, Info, Mail, Menu } from 'lucide-react';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-slate-200 font-sans flex">
      <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-4 text-white">
        <Menu />
      </button>

      <aside className={`${menuOpen ? 'block' : 'hidden'} md:block w-full md:w-64 bg-[#161B2B] border-r border-slate-800 p-6 flex flex-col absolute md:static h-full z-10`}>
          <h1 className="text-xl font-bold text-white mb-10 flex items-center gap-2"><Newspaper className="text-indigo-500" /> AI Fake News Detector</h1>
          <nav className="space-y-4">
              {[
                {id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard},
                {id: 'screenshot', name: 'Screenshot Verification', icon: ImageIcon},
                {id: 'trusted', name: 'Trusted News', icon: ShieldCheck},
              ].map(item => (
                <button key={item.id} onClick={() => {setView(item.id); setMenuOpen(false);}} className={`w-full flex items-center gap-3 p-3 rounded-xl transition ${view === item.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
                    <item.icon size={20} /> {item.name}
                </button>
              ))}
          </nav>
      </aside>

      <main className="flex-1 p-4 md:p-12">
        <AnimatePresence mode="wait">
             <motion.div key={view} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                {view === 'dashboard' && <Dashboard />}
                {view === 'screenshot' && <ScreenshotVerification />}
                {view === 'trusted' && <TrustedNewsVerification />}
             </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function Dashboard() {
  return (
      <div>
          <h2 className="text-3xl font-bold text-white mb-8">Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[ {label: 'Total Scans', value: '12.4k'}, {label: 'Fake Rate', value: '18%'}, {label: 'Accuracy', value: '98.4%'} ].map(stat => (
                  <div key={stat.label} className="bg-[#161B2B] p-6 rounded-2xl border border-slate-800">
                      <p className="text-slate-400 text-sm">{stat.label}</p>
                      <p className="text-3xl font-bold text-white">{stat.value}</p>
                  </div>
              ))}
          </div>
      </div>
  );
}

function ScreenshotVerification() {
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if(!e.target.files) return;
    const file = e.target.files[0];
    setImage(file);
    setLoading(true);
    
    const formData = new FormData();
    formData.append('image', file);
    
    try {
        const res = await fetch('/api/upload-image', { method: 'POST', body: formData });
        setResult(await res.json());
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  return (
      <div className="bg-[#161B2B] p-8 rounded-2xl border border-slate-800">
          <h2 className="text-2xl font-bold text-white mb-6">Screenshot Verification</h2>
          <input type="file" onChange={handleUpload} className="block w-full text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-indigo-600 file:text-white" />
          {loading && <p className="mt-4 text-indigo-400">Scanning screenshot...</p>}
          {result && <div className="mt-6 p-4 rounded-xl border border-slate-700 bg-slate-900">{result.prediction} - {result.confidence}</div>}
      </div>
  );
}

function TrustedNewsVerification() {
    const [headline, setHeadline] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleVerify = async () => {
        setLoading(true);
        setResult(null);
        setError(null);
        try {
            const res = await fetch('/api/verify-news', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ headline }) });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Verification failed');
            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-[#161B2B] p-8 rounded-2xl border border-slate-800">
            <h2 className="text-2xl font-bold text-white mb-6">Trusted News Verification</h2>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="flex-1 bg-slate-900 border border-slate-700 rounded-xl p-3 text-white" placeholder="Enter headline..."/>
                <button onClick={handleVerify} disabled={loading} className="bg-indigo-600 text-white px-6 py-3 rounded-xl disabled:opacity-50">
                    {loading ? 'Verifying...' : 'Verify'}
                </button>
            </div>
            {error && <p className="text-red-500 mt-2">{error}</p>}
            {result && (
                <div className="mt-6 p-4 rounded-xl border border-slate-700 bg-slate-900 text-slate-300">
                    <p>Status: {result.verified ? 'Verified' : 'Unverified'}</p>
                    <p>Credibility: {result.credibility_score}</p>
                </div>
            )}
        </div>
    );
}
