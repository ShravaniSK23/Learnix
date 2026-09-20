"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const PACE_OPTIONS = [
  { label: "30min/day", pace: "30min/day", hoursAvailablePerDay: 0.5 },
  { label: "1hr/day", pace: "1hr/day", hoursAvailablePerDay: 1 },
  { label: "2hr/day", pace: "2hr/day", hoursAvailablePerDay: 2 },
  {
    label: "Weekends only",
    pace: "Weekends only",
    hoursAvailablePerDay: 1,
  },
] as const;

const inputClassName =
  "w-full rounded-xl border border-zinc-300/80 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700/80 dark:bg-zinc-950/50 dark:text-zinc-50 dark:focus:border-indigo-400 dark:focus:bg-zinc-950 dark:focus:ring-indigo-400/20";

const labelClassName =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300";

export default function NewPathPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const topic = String(formData.get("topic") ?? "").trim();
    const paceValue = String(formData.get("pace") ?? "");
    const selectedPace = PACE_OPTIONS.find((option) => option.label === paceValue);

    if (!topic || !selectedPace) {
      setError("Please enter a topic and select your learning pace.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/generate-full-path", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          pace: selectedPace.pace,
          hoursAvailablePerDay: selectedPace.hoursAvailablePerDay,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          setError("Please sign in to create a learning path.");
        } else {
          setError(data.error ?? "Failed to generate your learning path.");
        }
        setLoading(false);
        return;
      }

      router.push(`/paths/${data._id}`);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-8 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/90 backdrop-blur-sm">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              Create a learning path
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Tell us what you want to learn and we&apos;ll build a structured module plan with hand-curated tutorial videos.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="topic" className={labelClassName}>
                What do you want to learn?
              </label>
              <input
                id="topic"
                name="topic"
                type="text"
                required
                disabled={loading}
                className={inputClassName}
                placeholder="e.g. React 19, Python Data Science, UI/UX Systems"
              />
            </div>

            <div>
              <label htmlFor="pace" className={labelClassName}>
                How much time can you study?
              </label>
              <select
                id="pace"
                name="pace"
                required
                disabled={loading}
                defaultValue=""
                className={inputClassName}
              >
                <option value="" disabled>
                  Select your learning pace
                </option>
                {PACE_OPTIONS.map((option) => (
                  <option key={option.label} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-indigo-900/40 dark:bg-indigo-950/30">
                <div className="flex items-center gap-3">
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-indigo-700 dark:border-indigo-600 dark:border-t-indigo-200" />
                  <p className="text-sm font-semibold text-indigo-950 dark:text-indigo-200">
                    AI is designing your curriculum...
                  </p>
                </div>
                <p className="mt-2 text-xs text-indigo-700/80 dark:text-indigo-300/80">
                  Structuring module topics, estimating study hours, and matching hand-curated YouTube video tutorials.
                </p>
              </div>
            ) : null}

            {error ? (
              <div className="rounded-xl border border-red-200/80 bg-red-50/80 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {loading ? "Generating your path..." : "Generate path"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            <Link
              href="/paths"
              className="font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
            >
              &larr; Back to paths
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
