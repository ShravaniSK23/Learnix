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
    <div className="px-4 py-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              My Learning Paths
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Track your progress across all your learning journeys.
            </p>
          </div>
          <Link
            href="/new-path"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            New Learning Path
          </Link>
        </div>

        {paths.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-8 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
              No learning paths yet
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
              Start your first learning journey — we&apos;ll build a personalized
              plan with curated resources just for you.
            </p>
            <Link
              href="/new-path"
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Create your first path
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {paths.map((path) => {
              const progress = calculateProgress(path.modules);
              return (
                <Link
                  key={String(path._id)}
                  href={`/paths/${path._id}`}
                  className="block rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:scale-[1.02] hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:shadow-zinc-900/50"
                >
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                    {path.topic}
                  </h2>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="text-zinc-600 dark:text-zinc-400">
                        Progress
                      </span>
                      <span className="font-medium text-zinc-900 dark:text-zinc-50">
                        {progress}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
                    Target completion:{" "}
                    <span className="font-medium text-zinc-900 dark:text-zinc-50">
                      {formatDate(path.targetCompletionDate)}
                    </span>
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
