import Groq from "groq-sdk";
import { NextResponse } from "next/server";

interface GeneratePlanRequest {
  topic?: string;
  pace?: string;
  hoursAvailablePerDay?: number;
}

interface GeneratedModule {
  title: string;
  order: number;
  estimatedHours: number;
  searchQueries: string[];
}

interface GeneratedPlan {
  topic: string;
  totalEstimatedHours: number;
  modules: GeneratedModule[];
}

const SYSTEM_PROMPT = `You are a learning path planner. Return ONLY valid JSON with no markdown fences, no preamble, and no explanation. Use this exact shape:

{
  "topic": string,
  "totalEstimatedHours": number,
  "modules": [
    {
      "title": string,
      "order": number,
      "estimatedHours": number,
      "searchQueries": string[]
    }
  ]
}

Requirements:
- Break the topic into 5-10 logical modules ordered from beginner to advanced
- Each module must have order starting at 1 and incrementing by 1
- estimatedHours should reflect realistic time to complete each module
- totalEstimatedHours must equal the sum of all module estimatedHours
- searchQueries must contain 2-3 specific YouTube search phrases per module that would help find good tutorial videos
- Return ONLY the JSON object, nothing else`;

function stripMarkdownFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function buildUserPrompt(topic: string, pace: string, hoursAvailablePerDay: number): string {
  return `Create a structured learning plan for the topic "${topic}".

The learner's pace is "${pace}" with approximately ${hoursAvailablePerDay} hours available per day.`;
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

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Groq API key is not configured." },
        { status: 500 }
      );
    }

    const groq = new Groq({ apiKey });

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(topic, pace, hoursAvailablePerDay) },
      ],
    });

    const rawText = completion.choices[0]?.message?.content;

    if (!rawText) {
      return NextResponse.json(
        { error: "Failed to generate a learning plan." },
        { status: 500 }
      );
    }

    let parsed: GeneratedPlan;

    try {
      parsed = JSON.parse(stripMarkdownFences(rawText)) as GeneratedPlan;
    } catch {
      return NextResponse.json(
        { error: "Failed to parse the generated learning plan." },
        { status: 500 }
      );
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Generate plan error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
