"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalErrorBoundary({ error, reset }: GlobalErrorProps) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    // Log the error to standard error outputs
    console.error("Application error boundary caught:", error);

    // Fetch session dynamically to decide navigation
    fetch("/api/auth/session")
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        setIsLoggedIn(!!data?.user?.id);
      })
      .catch(() => {
        setIsLoggedIn(false);
      });
  }, [error]);

  const backPath = isLoggedIn === true ? "/paths" : "/";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-50 px-4 py-24 dark:bg-zinc-950">
      {/* Dynamic Background Gradients */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-red-500/10 blur-[120px] dark:bg-red-500/5" />
        <div className="absolute top-[20%] right-[10%] -z-10 h-[400px] w-[400px] rounded-full bg-amber-500/5 blur-[100px]" />
      </div>

      <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
        {/* Animated Warning Badge */}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 shadow-sm dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
          <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          Application Error
        </span>

        {/* Warning Icon */}
        <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-xl dark:bg-zinc-100 dark:text-zinc-900">
          <svg
            className="h-8 w-8 text-red-500 dark:text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          Something went wrong
        </h1>
        
        <p className="mt-4 text-base font-medium text-zinc-600 dark:text-zinc-400">
          An unexpected error occurred. Don&apos;t worry, your learning progress is safe!
        </p>

        <div className="mt-4 w-full text-left">
          <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1">
            Error details:
          </p>
          <div className="max-h-32 overflow-y-auto text-xs text-zinc-500 dark:text-zinc-400 font-mono break-words bg-zinc-100 dark:bg-zinc-900/50 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800/80">
            {error.message || "Unknown error occurred"}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-10 flex w-full flex-col gap-3 px-6 sm:flex-row sm:justify-center sm:px-0">
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Try again
          </button>
          
          <Link
            href={backPath}
            className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white px-6 py-3 text-sm font-semibold text-zinc-700 shadow-sm transition hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/80"
          >
            Go back home
          </Link>
        </div>
      </div>
    </div>
  );
}
