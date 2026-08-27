import Link from "next/link";
import { ArrowRight, ShieldCheck, Zap, FileSpreadsheet } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">R</span>
            </div>
            <span className="font-bold text-xl tracking-tight">ReSync</span>
          </div>
          <Link 
            href="/dashboard"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="py-20 md:py-32 px-6">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-medium border border-border">
              <Zap className="w-4 h-4 text-accent" />
              <span>100% Client-Side Processing</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground leading-tight">
              Reconcile Financial Files in <span className="text-primary">Seconds</span>, Not Hours.
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Drop your bank statements and ledgers. Our intelligent engine instantly matches transactions, highlights discrepancies, and exports clean reports. Your sensitive data never leaves your browser.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link 
                href="/dashboard"
                className="inline-flex h-12 items-center justify-center rounded-lg bg-accent px-8 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 shadow-sm gap-2"
              >
                Start Reconciling for Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link 
                href="#features"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-border bg-background px-8 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Learn More
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 px-6 bg-muted/30 border-y border-border">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight mb-4">Why Choose ReSync?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Built for freelancers, accountants, and small business owners who value speed and privacy.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Zero Data Uploads</h3>
                <p className="text-muted-foreground">
                  All CSV parsing and matching happens directly in your browser. Your financial data never touches our servers.
                </p>
              </div>
              
              {/* Feature 2 */}
              <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Instant Matching</h3>
                <p className="text-muted-foreground">
                  Our O(n) algorithm automatically cleans currency symbols, handles case mismatches, and finds discrepancies in milliseconds.
                </p>
              </div>
              
              {/* Feature 3 */}
              <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mb-4">
                  <FileSpreadsheet className="w-6 h-6 text-secondary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">One-Click Export</h3>
                <p className="text-muted-foreground">
                  Instantly download a color-coded, filtered CSV report of all mismatches and missing records for your records.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border bg-card">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} ReSync. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}