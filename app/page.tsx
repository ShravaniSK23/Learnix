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
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-50 px-4 py-24 dark:bg-zinc-950">
      {/* Dynamic Background Gradients */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[120px] dark:bg-indigo-500/5" />
        <div className="absolute top-[20%] right-[10%] -z-10 h-[400px] w-[400px] rounded-full bg-emerald-500/5 blur-[100px]" />
      </div>

      <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
        {/* Animated Badge */}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Intelligent Curriculum Generator
        </span>

        {/* Logo & Title Link */}
        <Link href="/" className="group mt-8 flex flex-col items-center gap-4 focus:outline-none">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-xl transition group-hover:scale-105 dark:bg-zinc-100 dark:text-zinc-900">
            <svg
              className="h-9 w-9"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 transition group-hover:text-zinc-600 dark:text-zinc-50 dark:group-hover:text-zinc-300 sm:text-5xl">
            Learnix
          </h1>
        </Link>
        <p className="mt-4 text-lg font-medium text-zinc-600 dark:text-zinc-400 sm:text-xl">
          Your AI-powered personalized learning paths companion.
        </p>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-500 max-w-md">
          Design structured study plans dynamically, search and attach YouTube materials, write rich markdown notes per module, and track your progress in real-time.
        </p>

        {/* Call to Actions */}
        <div className="mt-10 flex w-full flex-col gap-3 px-6 sm:flex-row sm:justify-center sm:px-0">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Create Free Account
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white px-6 py-3 text-sm font-semibold text-zinc-700 shadow-sm transition hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/80"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
