export interface YouTubeVideoResult {
  title: string;
  url: string;
  thumbnail: string;
  duration: string;
  viewCount: number;
}

interface YouTubeSearchItem {
  id: { videoId?: string };
  snippet: {
    title: string;
    publishedAt: string;
    thumbnails: {
      medium?: { url: string };
      high?: { url: string };
      default?: { url: string };
    };
  };
}

interface YouTubeVideoItem {
  id: string;
  snippet: {
    title: string;
    publishedAt: string;
    thumbnails: {
      medium?: { url: string };
      high?: { url: string };
      default?: { url: string };
    };
  };
  contentDetails: {
    duration: string;
  };
  statistics: {
    viewCount?: string;
  };
}

function parseIso8601Duration(iso: string): string {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);

  if (!match) {
    return "0:00";
  }

  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function relevanceScore(viewCount: number, publishedAt: string): number {
  const ageInDays =
    (Date.now() - new Date(publishedAt).getTime()) / (1000 * 60 * 60 * 24);
  const viewScore = Math.log10(viewCount + 1);
  const recencyScore = 1 / (1 + ageInDays / 30);

  return viewScore * 0.6 + recencyScore * 0.4;
}

export async function searchYouTubeVideos(query: string): Promise<YouTubeVideoResult[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    throw new Error("YouTube API key is not configured.");
  }

  const searchParams = new URLSearchParams({
    part: "snippet",
    type: "video",
    q: query,
    maxResults: "10",
    key: apiKey,
  });

  const searchResponse = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${searchParams.toString()}`
  );

  if (!searchResponse.ok) {
    throw new Error("Failed to search YouTube.");
  }

  const searchData = (await searchResponse.json()) as {
    items?: YouTubeSearchItem[];
  };

  const videoIds = (searchData.items ?? [])
    .map((item) => item.id.videoId)
    .filter((id): id is string => Boolean(id));

  if (videoIds.length === 0) {
    return [];
  }

  const videoParams = new URLSearchParams({
    part: "snippet,contentDetails,statistics",
    id: videoIds.join(","),
    key: apiKey,
  });

  const videosResponse = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?${videoParams.toString()}`
  );

  if (!videosResponse.ok) {
    throw new Error("Failed to fetch video details.");
  }

  const videosData = (await videosResponse.json()) as {
    items?: YouTubeVideoItem[];
  };

  const results: (YouTubeVideoResult & { score: number })[] = (videosData.items ?? []).map(
    (video) => {
      const viewCount = Number(video.statistics.viewCount ?? 0);
      const thumbnail =
        video.snippet.thumbnails.medium?.url ??
        video.snippet.thumbnails.high?.url ??
        video.snippet.thumbnails.default?.url ??
        "";

      return {
        title: video.snippet.title,
        url: `https://www.youtube.com/watch?v=${video.id}`,
        thumbnail,
        duration: parseIso8601Duration(video.contentDetails.duration),
        viewCount,
        score: relevanceScore(viewCount, video.snippet.publishedAt),
      };
    }
  );

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ title, url, thumbnail, duration, viewCount }) => ({
      title,
      url,
      thumbnail,
      duration,
      viewCount,
    }));
}
