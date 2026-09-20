import { auth } from "@/auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  // Redirect to paths if already logged in
  if (session?.user?.id) {
    redirect("/paths");
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-50/80 px-4 py-16 dark:bg-zinc-950">
      {/* Dynamic Background Gradients */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 left-1/2 -z-10 h-[650px] w-[650px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[140px] dark:bg-indigo-500/5" />
        <div className="absolute top-[30%] right-[10%] -z-10 h-[450px] w-[450px] rounded-full bg-emerald-500/5 blur-[120px]" />
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        {/* Animated Badge */}
        <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white/80 px-3.5 py-1 text-xs font-semibold text-zinc-700 shadow-sm backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/80 dark:text-zinc-300">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Intelligent Curriculum Generator
        </span>

        {/* Logo & Main Title */}
        <Link href="/" className="group mt-8 flex flex-col items-center gap-4 focus:outline-none">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-xl transition-transform group-hover:scale-105 dark:bg-zinc-100 dark:text-zinc-900">
            <svg
              className="h-9 w-9"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight text-zinc-900 transition group-hover:text-zinc-700 dark:text-zinc-50 dark:group-hover:text-zinc-300 sm:text-6xl">
            Learnix
          </h1>
        </Link>
        <p className="mt-4 text-xl font-medium text-zinc-700 dark:text-zinc-300 max-w-lg">
          Your AI-powered personalized learning paths companion.
        </p>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 max-w-md leading-relaxed">
          Design structured study plans dynamically, search and attach YouTube materials, write rich markdown notes per module, and track your progress in real-time.
        </p>

        {/* Call to Actions */}
        <div className="mt-8 flex w-full flex-col gap-3 px-6 sm:flex-row sm:justify-center sm:px-0">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-zinc-800 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Create Free Account
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-xl border border-zinc-200/80 bg-white/90 px-6 py-3 text-sm font-semibold text-zinc-700 shadow-sm transition hover:bg-zinc-50 focus:outline-none dark:border-zinc-800/80 dark:bg-zinc-900/90 dark:text-zinc-300 dark:hover:bg-zinc-800/80"
          >
            Sign In
          </Link>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-14 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200/80 bg-white/60 p-5 shadow-sm backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/40">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
              <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Dynamic AI Planning</h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Instant structured module breakdown tailored to your pace and goals.</p>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white/60 p-5 shadow-sm backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/40">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Curated Video Tutorials</h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Hand-selected YouTube resources with real duration and metadata.</p>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white/60 p-5 shadow-sm backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/40">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
              <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Rich Module Notes</h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Built-in TipTap editor with auto-save for continuous learning notes.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
