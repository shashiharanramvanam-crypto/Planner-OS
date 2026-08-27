import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Planner OS — Unified Productivity & Execution System',
  description: 'Connect micro-execution daily tasks with macro-visibility academic vaults and skill progression trees.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background font-sans antialiased text-foreground">
        {children}
      </body>
    </html>
  );
}
