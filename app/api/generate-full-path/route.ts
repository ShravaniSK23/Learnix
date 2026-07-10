import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { auth } from "@/auth";
import { generateLearningPlan } from "@/lib/generate-plan";
import { searchYouTubeVideos } from "@/lib/youtube-search";
import { connectMongoDB } from "@/lib/mongodb";
import LearningPath, { IModule, IResource } from "@/models/LearningPath";

interface GenerateFullPathRequest {
  topic?: string;
  pace?: string;
  hoursAvailablePerDay?: number;
}

function calculateTargetCompletionDate(
  totalEstimatedHours: number,
  hoursAvailablePerDay: number
): Date {
  const days = Math.ceil(totalEstimatedHours / hoursAvailablePerDay);
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + days);
  return targetDate;
}

async function fetchModuleResources(searchQueries: string[]): Promise<IResource[]> {
  const resources: IResource[] = [];
  const seenUrls = new Set<string>();

  for (const query of searchQueries) {
    const results = await searchYouTubeVideos(query);

    for (const video of results) {
      if (seenUrls.has(video.url)) {
        continue;
      }

      seenUrls.add(video.url);
      resources.push({
        type: "video",
        url: video.url,
        title: video.title,
        duration: video.duration,
        thumbnail: video.thumbnail,
      });

      if (resources.length >= 3) {
        return resources;
      }
    }
  }

  return resources;
}

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = (await request.json()) as GenerateFullPathRequest;
    const topic = String(body.topic ?? "").trim();
    const pace = String(body.pace ?? "").trim();
    const hoursAvailablePerDay = Number(body.hoursAvailablePerDay);

    if (!topic || !pace || !Number.isFinite(hoursAvailablePerDay) || hoursAvailablePerDay <= 0) {
      return NextResponse.json(
        { error: "topic, pace, and hoursAvailablePerDay are required." },
        { status: 400 }
      );
    }

    let plan;

    try {
      plan = await generateLearningPlan(topic, pace, hoursAvailablePerDay);
    } catch {
      return NextResponse.json(
        { error: "Failed to generate a learning plan." },
        { status: 500 }
      );
    }

    const modules: IModule[] = await Promise.all(
      plan.modules.map(async (module) => {
        const resources = await fetchModuleResources(module.searchQueries);

        return {
          moduleId: randomUUID(),
          title: module.title,
          order: module.order,
          estimatedHours: module.estimatedHours,
          status: "not_started" as const,
          resources,
        };
      })
    );

    await connectMongoDB();

    const learningPath = await LearningPath.create({
      userId: new Types.ObjectId(session.user.id),
      topic: plan.topic,
      pace,
      targetCompletionDate: calculateTargetCompletionDate(
        plan.totalEstimatedHours,
        hoursAvailablePerDay
      ),
      totalEstimatedHours: plan.totalEstimatedHours,
      modules,
    });

    return NextResponse.json(learningPath, { status: 201 });
  } catch (error) {
    console.error("Generate full path error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
