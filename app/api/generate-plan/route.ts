import { NextResponse } from "next/server";
import { generateLearningPlan } from "@/lib/generate-plan";

interface GeneratePlanRequest {
  topic?: string;
  pace?: string;
  hoursAvailablePerDay?: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GeneratePlanRequest;
    const topic = String(body.topic ?? "").trim();
    const pace = String(body.pace ?? "").trim();
    const hoursAvailablePerDay = Number(body.hoursAvailablePerDay);

    if (!topic || !pace || !Number.isFinite(hoursAvailablePerDay) || hoursAvailablePerDay <= 0) {
      return NextResponse.json(
        { error: "topic, pace, and hoursAvailablePerDay are required." },
        { status: 400 }
      );
    }

    const parsed = await generateLearningPlan(topic, pace, hoursAvailablePerDay);

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Generate plan error:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Failed to parse the generated learning plan." },
        { status: 500 }
      );
    }

    if (error instanceof Error && error.message === "Groq API key is not configured.") {
      return NextResponse.json(
        { error: "Groq API key is not configured." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
