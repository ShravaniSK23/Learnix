import Groq from "groq-sdk";

export interface GeneratedModule {
  title: string;
  order: number;
  estimatedHours: number;
  searchQueries: string[];
}

export interface GeneratedPlan {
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

function extractJson(text: string): string {
  const trimmed = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  return jsonMatch ? jsonMatch[0] : trimmed;
}

function buildUserPrompt(topic: string, pace: string, hoursAvailablePerDay: number): string {
  return `Create a structured learning plan for the topic "${topic}".

The learner's pace is "${pace}" with approximately ${hoursAvailablePerDay} hours available per day.`;
}

export async function generateLearningPlan(
  topic: string,
  pace: string,
  hoursAvailablePerDay: number
): Promise<GeneratedPlan> {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("Groq API key is not configured.");
  }

  const groq = new Groq({ apiKey });

  const modelsToTry = [
    "groq/compound",
    "qwen/qwen3.8-27b",
    "groq/compound-mini",
    "openai/gpt-oss-120b",
  ];

  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildUserPrompt(topic, pace, hoursAvailablePerDay) },
        ],
      });

      const rawText = completion.choices[0]?.message?.content;
      if (!rawText) {
        continue;
      }

      const jsonStr = extractJson(rawText);
      const parsed = JSON.parse(jsonStr) as GeneratedPlan;

      if (parsed && Array.isArray(parsed.modules) && parsed.modules.length > 0) {
        return parsed;
      }
    } catch (err: any) {
      console.warn(`[generateLearningPlan] Model ${model} failed:`, err?.message || err);
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError || new Error("Failed to generate a learning plan with available AI models.");
}

