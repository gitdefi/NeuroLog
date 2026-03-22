'use client';

import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function WalletConnect() {
  const { account, connected, connect, disconnect, wallets } = useWallet();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsClient(true);
  }, []);

  const handleConnect = async () => {
    try {
      // Find Petra wallet
      const petraWallet = wallets?.find((w) => w.name === 'Petra');
      if (petraWallet) {
        await connect(petraWallet.name);
      } else {
        alert('Please install Petra Aptos Wallet extension!');
        window.open('https://petra.app/', '_blank');
      }
    } catch (error) {
      console.error('Failed to connect to Petra wallet', error);
    }
  };

  if (!isClient) return null;

  if (connected && account) {
    const addressString = account.address.toString();
    return (
      <button
        onClick={disconnect}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20 transition-colors text-sm font-medium"
        title="Click to disconnect"
      >
        <Wallet className="w-4 h-4" />
        {addressString.slice(0, 6)}...{addressString.slice(-4)}
      </button>
    );
  }

  return (
    <button
      onClick={handleConnect}
      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700 transition-colors text-sm font-medium disabled:opacity-50"
    >
      <Wallet className="w-4 h-4" />
      Connect Petra
    </button>
  );
}
