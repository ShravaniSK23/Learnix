import { auth } from "@/auth";
import { connectMongoDB } from "@/lib/mongodb";
import LearningPath, { IModule } from "@/models/LearningPath";
import Link from "next/link";
import { Types } from "mongoose";

function calculateProgress(modules: IModule[]): number {
  if (modules.length === 0) return 0;
  const completed = modules.filter((m) => m.status === "completed").length;
  return Math.round((completed / modules.length) * 100);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export default async function PathsPage() {
  const session = await auth();

  await connectMongoDB();

  const paths = await LearningPath.find({
    userId: new Types.ObjectId(session!.user!.id),
  })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-5xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              My Learning Paths
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Track your progress and access curated modules across all your study paths.
            </p>
          </div>
          <Link
            href="/new-path"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 hover:shadow dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Learning Path
          </Link>
        </div>

        {paths.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-zinc-300/80 bg-white/70 px-8 py-16 text-center backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/40">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              No learning paths yet
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
              Start your first learning journey — we&apos;ll generate a structured curriculum with hand-curated resources for you.
            </p>
            <Link
              href="/new-path"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Create your first path
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {paths.map((path) => {
              const progress = calculateProgress(path.modules);
              const completedCount = path.modules.filter((m) => m.status === "completed").length;

              return (
                <Link
                  key={String(path._id)}
                  href={`/paths/${path._id}`}
                  className="group relative flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/80 dark:bg-zinc-900/80 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-50 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                        {path.topic}
                      </h2>
                      <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {path.pace || "Flexible"}
                      </span>
                    </div>

                    <p className="mt-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
                      <span>{path.modules.length} modules</span>
                      <span>•</span>
                      <span>{completedCount} completed</span>
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-5">
                      <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                        <span className="text-zinc-600 dark:text-zinc-400">
                          Progress
                        </span>
                        <span className="text-zinc-900 dark:text-zinc-100">
                          {progress}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800/60 dark:text-zinc-400">
                    <span className="flex items-center gap-1.5 font-medium">
                      <svg className="h-3.5 w-3.5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Target: {formatDate(path.targetCompletionDate)}
                    </span>
                    <span className="font-semibold text-zinc-900 group-hover:translate-x-0.5 transition-transform dark:text-zinc-200">
                      View path &rarr;
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
