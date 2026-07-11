"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";

interface AppNavbarProps {
  userLabel: string;
}

export function AppNavbar({ userLabel }: AppNavbarProps) {
  return (
    <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/paths"
          className="text-sm font-semibold tracking-tight text-zinc-900 transition hover:text-zinc-600 dark:text-zinc-50 dark:hover:text-zinc-300"
        >
          Learnix
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <span className="max-w-[12rem] truncate text-sm text-zinc-600 dark:text-zinc-400 sm:max-w-xs">
            {userLabel}
          </span>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="shrink-0 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
