import { NextResponse } from "next/server";
import { searchYouTubeVideos } from "@/lib/youtube-search";

interface YouTubeSearchRequest {
  query?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as YouTubeSearchRequest;
    const query = String(body.query ?? "").trim();

    if (!query) {
      return NextResponse.json({ error: "query is required." }, { status: 400 });
    }

    const results = await searchYouTubeVideos(query);

    return NextResponse.json(results);
  } catch (error) {
    console.error("YouTube search error:", error);

    if (error instanceof Error && error.message === "YouTube API key is not configured.") {
      return NextResponse.json(
        { error: "YouTube API key is not configured." },
        { status: 500 }
      );
    }

    if (error instanceof Error && error.message.startsWith("Failed to")) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
