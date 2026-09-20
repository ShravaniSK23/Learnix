"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { usePathname } from "next/navigation";

interface AppNavbarProps {
  userLabel: string;
}

export function AppNavbar({ userLabel }: AppNavbarProps) {
  const pathname = usePathname();
  const initial = (userLabel || "A").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/75 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/75 transition-colors">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 py-3">
        <div className="flex items-center gap-6 sm:gap-8">
          {/* Logo & Name */}
          <Link
            href="/paths"
            className="group flex items-center gap-2.5 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 focus:outline-none"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-sm transition-transform group-hover:scale-105 dark:bg-zinc-100 dark:text-zinc-900">
              <svg
                className="h-4.5 w-4.5"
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
            <span className="font-bold text-zinc-900 dark:text-zinc-100">Learnix</span>
          </Link>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-1.5">
            <Link
              href="/paths"
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                pathname === "/paths"
                  ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800/90 dark:text-zinc-50 font-semibold"
                  : "text-zinc-600 hover:bg-zinc-100/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-200"
              }`}
            >
              My Paths
            </Link>
            <Link
              href="/new-path"
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                pathname === "/new-path"
                  ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800/90 dark:text-zinc-50 font-semibold"
                  : "text-zinc-600 hover:bg-zinc-100/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-200"
              }`}
            >
              + New Path
            </Link>
          </nav>
        </div>

        {/* User profile & Logout */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden items-center gap-2 sm:flex">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50">
              {initial}
            </div>
            <span className="max-w-[10rem] truncate text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {userLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="shrink-0 rounded-lg border border-zinc-200/80 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-sm transition hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
