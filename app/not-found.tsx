import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-50/80 px-4 py-24 dark:bg-zinc-950">
      {/* Background Glow */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 left-1/2 -z-10 h-[550px] w-[550px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[130px] dark:bg-indigo-500/5" />
      </div>

      <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
        {/* Badge */}
        <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white/80 px-3.5 py-1 text-xs font-semibold text-zinc-700 shadow-sm backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/80 dark:text-zinc-300">
          <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
          404 Page Not Found
        </span>

        {/* 404 Visual Icon */}
        <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-xl dark:bg-zinc-100 dark:text-zinc-900">
          <svg
            className="h-8 w-8 text-zinc-100 dark:text-zinc-900"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          Page not found
        </h1>
        
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          Sorry, we couldn&apos;t find the page you are looking for. It might have been moved or deleted.
        </p>

        {/* Actions */}
        <div className="mt-8">
          <Link
            href="/paths"
            className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 focus:outline-none dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Back to My Paths
          </Link>
        </div>
      </div>
    </div>
  );
}
