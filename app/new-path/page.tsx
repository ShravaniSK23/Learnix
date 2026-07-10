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
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-800";

const labelClassName =
  "mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300";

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
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-lg">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Create a learning path
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Tell us what you want to learn and we&apos;ll build a personalized
              plan with curated videos.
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
                placeholder="e.g. React, Python, UI Design"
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
                  Select your pace
                </option>
                {PACE_OPTIONS.map((option) => (
                  <option key={option.label} value={option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-950">
                <div className="flex items-center gap-3">
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-600 dark:border-t-zinc-100" />
                  <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Generating your learning path...
                  </p>
                </div>
                <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                  This usually takes 10-20 seconds while we plan modules and find
                  videos.
                </p>
              </div>
            ) : null}

            {error ? (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {loading ? "Generating your learning path..." : "Generate path"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            <Link
              href="/"
              className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
            >
              Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
