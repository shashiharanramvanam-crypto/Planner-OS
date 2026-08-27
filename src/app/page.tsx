import Link from 'next/link';
import { ArrowRight, CheckCircle2, BookOpen, GitBranch } from 'lucide-react';

export default function RootPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-background text-foreground">
      <div className="max-w-3xl w-full text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Planner OS v1.0 Production Kernel
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
          Micro-Execution meets <br />
          <span className="text-primary">Macro-Visibility</span>
        </h1>

        <p className="text-muted-foreground text-lg sm:text-xl max-w-xl mx-auto">
          The unified productivity operating system for builders. Master coursework, scale skill trees, and execute daily missions.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/home"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
          >
            Launch Command Center
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/academics"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border bg-card hover:bg-accent text-foreground font-medium transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Academics Vault
          </Link>
          <Link
            href="/skills"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border bg-card hover:bg-accent text-foreground font-medium transition-colors"
          >
            <GitBranch className="w-4 h-4" />
            Skill Roadmap
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-12 text-left">
          <div className="p-4 rounded-xl border border-border bg-card/50 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Daily Telemetry
            </div>
            <p className="text-xs text-muted-foreground">
              Mathematical scoring and automated midnight rollover urgency for overdue tasks.
            </p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-card/50 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold">
              <BookOpen className="w-4 h-4" />
              Resource Vault
            </div>
            <p className="text-xs text-muted-foreground">
              Direct S3 pre-signed uploads with strict 25MB validation and course syllabi.
            </p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-card/50 space-y-2">
            <div className="flex items-center gap-2 text-primary font-semibold">
              <GitBranch className="w-4 h-4" />
              Skill Tree Sync
            </div>
            <p className="text-xs text-muted-foreground">
              Interactive serpentine node-path roadmaps bidirectionally synced to daily tasks.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
