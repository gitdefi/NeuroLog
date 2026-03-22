import type {Metadata} from 'next';
import './globals.css'; // Global styles
import { WalletProvider } from '@/components/WalletProvider';

export const metadata: Metadata = {
  title: 'NeuroLog - AI Agent Logs',
  description: 'High-frequency AI agent memory and execution logs powered by Shelby Hot Storage.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <WalletProvider>
          {children}
        </WalletProvider>
      </body>
    </html>
  );
}
