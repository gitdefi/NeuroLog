'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Database, Server, Cpu, Clock, TerminalSquare, ShieldCheck, Download } from 'lucide-react';
import { writeAgentLogToShelby, readAgentLogsFromShelby } from '@/lib/shelbyStorage';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { useUploadBlobs, useAccountBlobs } from '@shelby-protocol/react';
import { shelbyClient } from '@/lib/shelby';

type LogEntry = {
  id: string;
  agentId: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  metadata?: any;
};

const AGENTS = [
  { id: 'agent-alpha-01', name: 'Alpha Trader', role: 'DeFi Arbitrage' },
  { id: 'agent-beta-02', name: 'Beta Analyst', role: 'Social Sentiment' },
  { id: 'agent-gamma-03', name: 'Gamma Node', role: 'DePIN Validator' },
];

const LOG_MESSAGES = [
  { level: 'info', message: 'Analyzing market depth on Aptos DEX...' },
  { level: 'success', message: 'Arbitrage opportunity identified. Executing swap.' },
  { level: 'warn', message: 'High latency detected on RPC node.' },
  { level: 'info', message: 'Fetching latest sentiment data from Twitter API.' },
  { level: 'info', message: 'Validating proof of physical work for node 0x8f...' },
  { level: 'success', message: 'State updated and committed to memory.' },
  { level: 'error', message: 'Failed to parse JSON response from oracle.' },
  { level: 'info', message: 'Recalculating optimal pathing algorithm.' },
];

export default function AgentDashboard() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeAgent, setActiveAgent] = useState(AGENTS[0].id);
  const [isStreaming, setIsStreaming] = useState(true);
  const [unsettledLogs, setUnsettledLogs] = useState(0);
  const [isSettling, setIsSettling] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);
  
  const { account, signAndSubmitTransaction, connected } = useWallet();

  const { data: accountBlobs, refetch: refetchBlobs } = useAccountBlobs({
    client: shelbyClient,
    account: account?.address?.toString() || '',
    enabled: !!process.env.NEXT_PUBLIC_SHELBY_API_KEY && !!account?.address,
  });

  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (!process.env.NEXT_PUBLIC_SHELBY_API_KEY) {
      alert('Missing NEXT_PUBLIC_SHELBY_API_KEY. Please configure it in your environment variables.');
      return;
    }
    if (!account) return;
    setIsDownloading(true);
    try {
      await refetchBlobs();
      if (!accountBlobs || accountBlobs.length === 0) {
        alert('No logs found on Shelby Network for this account.');
        setIsDownloading(false);
        return;
      }
      
      // Get the most recent blob
      const latestBlob = accountBlobs.sort((a: any, b: any) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0];

      const response = await fetch(`https://api.shelbynet.shelby.xyz/shelby/v1/blobs/${account.address.toString()}/${latestBlob.name}`);
      if (!response.ok) throw new Error('Failed to fetch blob data');
      
      const blobData = await response.blob();
      const url = window.URL.createObjectURL(blobData);
      const a = document.createElement('a');
      a.href = url;
      a.download = latestBlob.name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      const downloadLog: LogEntry = {
        id: crypto.randomUUID(),
        agentId: activeAgent,
        timestamp: Date.now(),
        level: 'info',
        message: `Successfully downloaded archive: ${latestBlob.name}`,
      };
      setLogs(prev => [downloadLog, ...prev].slice(0, 100));
    } catch (error: any) {
      console.error('Download failed', error);
      alert(`Download failed: ${error.message}`);
    } finally {
      setIsDownloading(false);
    }
  };

  const uploadBlobs = useUploadBlobs({
    client: shelbyClient,
    onSuccess: () => {
      const settlementLog: LogEntry = {
        id: crypto.randomUUID(),
        agentId: activeAgent,
        timestamp: Date.now(),
        level: 'success',
        message: `Successfully uploaded ${unsettledLogs} logs to Shelby Network.`,
      };
      setLogs(prev => [settlementLog, ...prev].slice(0, 100));
      setUnsettledLogs(0);
      setIsSettling(false);
    },
    onError: (error) => {
      console.error('Upload failed', error);
      const errorLog: LogEntry = {
        id: crypto.randomUUID(),
        agentId: activeAgent,
        timestamp: Date.now(),
        level: 'error',
        message: `Upload failed: ${error.message}`,
      };
      setLogs(prev => [errorLog, ...prev].slice(0, 100));
      setIsSettling(false);
    },
  });

  // Simulate high-frequency log generation
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(async () => {
      const randomAgent = AGENTS[Math.floor(Math.random() * AGENTS.length)];
      const randomLog = LOG_MESSAGES[Math.floor(Math.random() * LOG_MESSAGES.length)];
      
      const newLog = await writeAgentLogToShelby(randomAgent.id, {
        id: crypto.randomUUID(),
        level: randomLog.level,
        message: randomLog.message,
        metadata: { cpu: Math.random() * 100, memory: Math.random() * 1024 }
      });

      setLogs(prev => [newLog, ...prev].slice(0, 100)); // Keep last 100 logs in UI
      setUnsettledLogs(prev => prev + 1);
    }, 800); // High frequency

    return () => clearInterval(interval);
  }, [isStreaming]);

  const handleSettle = useCallback(async () => {
    if (!process.env.NEXT_PUBLIC_SHELBY_API_KEY) {
      alert('Missing NEXT_PUBLIC_SHELBY_API_KEY. Please configure it in your environment variables.');
      return;
    }
    if (!connected || !account || !signAndSubmitTransaction) {
      alert('Please connect your wallet first');
      return;
    }
    
    if (unsettledLogs === 0) return;

    setIsSettling(true);
    try {
      // Get the unsettled logs
      const logsToUpload = logs.slice(0, unsettledLogs);
      const blobData = new TextEncoder().encode(JSON.stringify(logsToUpload, null, 2));
      
      const blobs = [{
        blobName: `agent-logs-${Date.now()}.json`,
        blobData,
      }];

      const expirationMicros = (Date.now() * 1000) + (7 * 24 * 60 * 60 * 1000 * 1000);

      uploadBlobs.mutate({
        signer: { account: account.address.toString(), signAndSubmitTransaction },
        blobs,
        expirationMicros,
      });
    } catch (error) {
      console.error('Preparation failed', error);
      setIsSettling(false);
    }
  }, [connected, account, signAndSubmitTransaction, unsettledLogs, logs, uploadBlobs]);

  const filteredLogs = logs.filter(log => log.agentId === activeAgent);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sidebar: Agents */}
      <div className="lg:col-span-1 space-y-4">
        {!process.env.NEXT_PUBLIC_SHELBY_API_KEY && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-sm text-red-400">
            <strong>Missing API Key:</strong> Please configure <code className="bg-red-500/20 px-1 py-0.5 rounded">NEXT_PUBLIC_SHELBY_API_KEY</code> in your environment variables to enable Shelby Network features.
          </div>
        )}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-400" />
            Active Agents
          </h2>
          <div className="space-y-3">
            {AGENTS.map(agent => (
              <button
                key={agent.id}
                onClick={() => setActiveAgent(agent.id)}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 border ${
                  activeAgent === agent.id 
                    ? 'bg-indigo-500/10 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
                    : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium text-zinc-100">{agent.name}</div>
                    <div className="text-xs text-zinc-500 mt-1 font-mono">{agent.id}</div>
                  </div>
                  {activeAgent === agent.id && isStreaming && (
                    <span className="relative flex h-2 w-2 mt-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  )}
                </div>
                <div className="mt-3 text-xs font-medium text-indigo-400 bg-indigo-500/10 inline-block px-2 py-1 rounded-md">
                  {agent.role}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Storage Stats */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            Shelby Hot Storage
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-zinc-400">Status</span>
              <span className="text-sm font-medium text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">Mock Mode</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-zinc-400">Network</span>
              <span className="text-sm font-medium text-zinc-300">Aptos (Settlement)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-zinc-400">Total Logs Written</span>
              <span className="text-sm font-mono text-zinc-300">{logs.length}</span>
            </div>
            <button 
              onClick={() => setIsStreaming(!isStreaming)}
              className="w-full mt-4 py-2 px-4 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm font-medium transition-colors border border-zinc-700"
            >
              {isStreaming ? 'Pause Stream' : 'Resume Stream'}
            </button>
          </div>
        </div>

        {/* Aptos Settlement */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Aptos Settlement
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-zinc-400">Unsettled Logs</span>
              <span className="text-sm font-mono text-zinc-300">{unsettledLogs}</span>
            </div>
            <button 
              onClick={handleSettle}
              disabled={isSettling || unsettledLogs === 0 || !account}
              className="w-full mt-4 py-2 px-4 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-sm font-medium transition-colors border border-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSettling ? 'Uploading...' : !account ? 'Connect Wallet to Upload' : 'Upload Logs to Shelby'}
            </button>
            <button 
              onClick={handleDownload}
              disabled={isDownloading || !account}
              className="w-full mt-2 py-2 px-4 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-sm font-medium transition-colors border border-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              {isDownloading ? 'Downloading...' : 'Download Latest Archive'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Log Stream */}
      <div className="lg:col-span-2">
        <div className="bg-[#0a0a0a] border border-zinc-800 rounded-2xl overflow-hidden h-[600px] flex flex-col shadow-2xl">
          <div className="bg-zinc-900 border-b border-zinc-800 p-4 flex justify-between items-center">
            <h2 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
              <TerminalSquare className="w-4 h-4 text-zinc-400" />
              Live Execution Stream
            </h2>
            <div className="flex items-center gap-4 text-xs font-mono text-zinc-500">
              <span className="flex items-center gap-1"><Server className="w-3 h-3" /> Node: high-perf-01</span>
              <span className="flex items-center gap-1"><Activity className="w-3 h-3" /> Latency: ~12ms</span>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 font-mono text-sm space-y-2">
            <AnimatePresence initial={false}>
              {filteredLogs.map((log) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`p-3 rounded-lg border ${
                    log.level === 'error' ? 'bg-red-500/5 border-red-500/20 text-red-400' :
                    log.level === 'warn' ? 'bg-amber-500/5 border-amber-500/20 text-amber-400' :
                    log.level === 'success' ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' :
                    'bg-zinc-800/30 border-zinc-800/50 text-zinc-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs opacity-50">
                      {new Date(log.timestamp).toISOString().split('T')[1].replace('Z', '')}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider font-bold opacity-70">
                      [{log.level}]
                    </span>
                  </div>
                  <div>{log.message}</div>
                </motion.div>
              ))}
            </AnimatePresence>
            {filteredLogs.length === 0 && (
              <div className="h-full flex items-center justify-center text-zinc-600 italic">
                Waiting for agent logs...
              </div>
            )}
            <div ref={logsEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
