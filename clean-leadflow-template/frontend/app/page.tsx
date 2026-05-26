import { LeadForm } from "@/components/LeadForm";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans selection:bg-blue-200 dark:selection:bg-blue-900">
      {/* Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="font-bold text-xl tracking-tight text-zinc-900 dark:text-white flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black">
              L
            </div>
            <span>LeadFlow</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            <a href="#features" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-zinc-900 dark:hover:text-white transition-colors">How it works</a>
            <a href="/dashboard" className="hover:text-zinc-900 dark:hover:text-white transition-colors">Dashboard (Internal)</a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-20 lg:py-32 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-8 animate-in slide-in-from-left duration-700">
          <div className="inline-flex items-center rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 text-sm text-blue-600 dark:text-blue-400 font-medium">
            <span className="flex w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-500 mr-2 animate-pulse"></span>
            Instant WhatsApp Follow-ups
          </div>
          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-zinc-900 dark:text-white leading-[1.1]">
            Turn cold traffic into <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">warm conversations.</span>
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-lg">
            Stop losing leads to slow response times. Our intelligent intake system captures B2B prospects and instantly engages them via WhatsApp, right when their intent is highest.
          </p>
          <div className="flex items-center space-x-4 pt-4">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-white dark:border-zinc-950 bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}&backgroundColor=e2e8f0`} alt="Avatar" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <div className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              <span className="text-zinc-900 dark:text-white font-bold">500+</span> teams closing faster.
            </div>
          </div>
        </div>

        <div className="relative animate-in slide-in-from-right duration-700 delay-150">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-3xl blur opacity-20 dark:opacity-30"></div>
          <div className="relative">
            <LeadForm />
          </div>
        </div>
      </main>
    </div>
  );
}
