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
    "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  in_progress:
    "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  completed:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
};

function StatusBadge({ status }: { status: ModuleStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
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
      className="flex gap-3 rounded-lg border border-zinc-200 p-3 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/50"
    >
      {resource.thumbnail ? (
        <img
          src={resource.thumbnail}
          alt=""
          className="h-16 w-28 shrink-0 rounded-md object-cover"
        />
      ) : (
        <div className="flex h-16 w-28 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          No image
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-medium text-zinc-900 dark:text-zinc-50">
          {resource.title}
        </p>
        {resource.duration ? (
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {resource.duration}
          </p>
        ) : null}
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
    <div className="px-4 py-8">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {path.topic}
        </h1>

        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">
              Overall progress
            </span>
            <span className="font-medium text-zinc-900 dark:text-zinc-50">
              {progress}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {error ? (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
            {error}
          </p>
        ) : null}

        <div className="mt-8 space-y-3">
          <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Modules
          </h2>

          {sortedModules.map((module) => (
            <details
              key={module.moduleId}
              className="group rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-zinc-900 dark:text-zinc-50">
                    {module.title}
                  </p>
                  <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                    {module.estimatedHours} hr
                    {module.estimatedHours === 1 ? "" : "s"} estimated
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={module.status} />
                  <span className="text-zinc-400 transition group-open:rotate-180 dark:text-zinc-500">
                    ▾
                  </span>
                </div>
              </summary>

              <div className="border-t border-zinc-200 px-4 py-4 dark:border-zinc-800">
                {module.resources.length > 0 ? (
                  <div className="space-y-2">
                    {module.resources.map((resource) => (
                      <ResourceCard
                        key={resource.url}
                        resource={resource}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    No resources available for this module.
                  </p>
                )}

                {module.status !== "completed" ? (
                  <button
                    type="button"
                    disabled={updatingModuleId === module.moduleId}
                    onClick={() => handleMarkComplete(module.moduleId)}
                    className="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  >
                    {updatingModuleId === module.moduleId
                      ? "Updating..."
                      : "Mark as complete"}
                  </button>
                ) : null}

                {/* Module Notes Section */}
                <div className="mt-6 border-t border-zinc-200 pt-6 dark:border-zinc-800">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Module Notes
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
