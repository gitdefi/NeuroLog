import AgentDashboard from '@/components/AgentDashboard';
import WalletConnect from '@/components/WalletConnect';

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-800 pb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-white flex items-center gap-3">
              <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                NeuroLog
              </span>
            </h1>
            <p className="mt-2 text-zinc-400 max-w-2xl">
              High-frequency AI agent memory and execution logs. Powered by the Shelby Hot Storage Network and Aptos.
            </p>
          </div>
          <div className="flex flex-col items-end gap-4">
            <WalletConnect />
            <div className="flex items-center gap-3 text-sm font-medium">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                <span className="text-zinc-300">Phase 1: Mock Data</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 opacity-50">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-zinc-600"></span>
                <span className="text-zinc-500">Shelby Integration Pending</span>
              </div>
            </div>
          </div>
        </header>

        <AgentDashboard />
      </div>
    </main>
  );
}
