"use client";

import { IModule, IResource, ModuleStatus } from "@/models/LearningPath";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { NoteEditor } from "@/components/NoteEditor";


export type SerializedLearningPath = {
  _id: string;
  topic: string;
  modules: IModule[];
};

function calculateProgress(modules: IModule[]): number {
  if (modules.length === 0) return 0;
  const completed = modules.filter((m) => m.status === "completed").length;
  return Math.round((completed / modules.length) * 100);
}

const STATUS_LABELS: Record<ModuleStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

const STATUS_STYLES: Record<ModuleStatus, string> = {
  not_started:
    "bg-zinc-100 text-zinc-600 border border-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-400 dark:border-zinc-700/80",
  in_progress:
    "bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50",
  completed:
    "bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50",
};

function StatusBadge({ status }: { status: ModuleStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {status === "completed" && (
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
      {STATUS_LABELS[status]}
    </span>
  );
}

function ResourceCard({ resource }: { resource: IResource }) {
  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-3.5 rounded-xl border border-zinc-200/80 bg-white p-3 transition-all duration-200 hover:border-indigo-300 hover:bg-zinc-50/80 hover:shadow-sm dark:border-zinc-800/80 dark:bg-zinc-950/50 dark:hover:border-indigo-800/60 dark:hover:bg-zinc-900/80"
    >
      <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
        {resource.thumbnail ? (
          <img
            src={resource.thumbnail}
            alt=""
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-zinc-400">
            No image
          </div>
        )}
        {/* Play Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-zinc-900 shadow">
            <svg className="h-3.5 w-3.5 fill-current ml-0.5" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>
      <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
        <p className="line-clamp-2 text-sm font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-50 dark:group-hover:text-indigo-400 transition-colors">
          {resource.title}
        </p>
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
            <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
            YouTube
          </span>
          {resource.duration ? (
            <>
              <span>•</span>
              <span>{resource.duration}</span>
            </>
          ) : null}
        </div>
      </div>
    </a>
  );
}

interface PathDetailProps {
  path: SerializedLearningPath;
}

export function PathDetail({ path: initialPath }: PathDetailProps) {
  const router = useRouter();
  const [path, setPath] = useState(initialPath);
  const [updatingModuleId, setUpdatingModuleId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const sortedModules = [...path.modules].sort((a, b) => a.order - b.order);
  const progress = calculateProgress(path.modules);
  const completedCount = path.modules.filter((m) => m.status === "completed").length;

  async function handleMarkComplete(moduleId: string) {
    const previousModules = path.modules;
    const optimisticModules = path.modules.map((module) =>
      module.moduleId === moduleId
        ? { ...module, status: "completed" as const }
        : module
    );

    setError("");
    setUpdatingModuleId(moduleId);
    setPath((current) => ({ ...current, modules: optimisticModules }));

    try {
      const response = await fetch(
        `/api/paths/${path._id}/modules/${moduleId}`,
        { method: "PATCH" }
      );

      if (!response.ok) {
        const data = await response.json();
        setPath((current) => ({ ...current, modules: previousModules }));
        setError(data.error ?? "Failed to mark module as complete.");
        return;
      }

      router.refresh();
    } catch {
      setPath((current) => ({ ...current, modules: previousModules }));
      setError("Something went wrong. Please try again.");
    } finally {
      setUpdatingModuleId(null);
    }
  }

  return (
    <div className="px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-4xl">
        {/* Path Header Banner */}
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/90">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 mb-2">
                Learning Path
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
                {path.topic}
              </h1>
              <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {path.modules.length} modules breakdown • {completedCount} of {path.modules.length} completed
              </p>
            </div>

            <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
              <span className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                {progress}%
              </span>
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Overall Progress
              </span>
            </div>
          </div>

          <div className="mt-6">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {error ? (
          <div className="mt-4 rounded-xl border border-red-200/80 bg-red-50/80 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
            {error}
          </div>
        ) : null}

        {/* Modules Accordions */}
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Curriculum Modules ({sortedModules.length})
            </h2>
          </div>

          {sortedModules.map((module, index) => (
            <details
              key={module.moduleId}
              className="group rounded-2xl border border-zinc-200/80 bg-white shadow-sm transition-all dark:border-zinc-800/80 dark:bg-zinc-900/90"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-100 font-mono text-xs font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-50 dark:group-hover:text-indigo-400 transition-colors">
                      {module.title}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {module.estimatedHours} hr
                      {module.estimatedHours === 1 ? "" : "s"} estimated study time
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={module.status} />
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-transform group-open:rotate-180 dark:text-zinc-500">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </summary>

              <div className="border-t border-zinc-100/80 px-5 py-5 dark:border-zinc-800/80">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Curated Learning Resources
                  </h4>
                </div>

                {module.resources.length > 0 ? (
                  <div className="space-y-2.5">
                    {module.resources.map((resource) => (
                      <ResourceCard
                        key={resource.url}
                        resource={resource}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">
                    No video resources available for this module.
                  </p>
                )}

                {module.status !== "completed" ? (
                  <button
                    type="button"
                    disabled={updatingModuleId === module.moduleId}
                    onClick={() => handleMarkComplete(module.moduleId)}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  >
                    {updatingModuleId === module.moduleId ? (
                      <>
                        <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Updating...
                      </>
                    ) : (
                      <>
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        Mark as complete
                      </>
                    )}
                  </button>
                ) : null}

                {/* Module Notes Section */}
                <div className="mt-6 border-t border-zinc-100/80 pt-6 dark:border-zinc-800/80">
                  <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <svg className="h-3.5 w-3.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Module Notes &amp; Summary
                  </h3>
                  <NoteEditor moduleId={module.moduleId} learningPathId={path._id} />
                </div>
              </div>

            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
