export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type VideoItem = {
  id: string;
  title: string;
  author: string;
};

const TOPIC_QUERIES: Record<string, string> = {
  funny: "funny fails memes comedy clips",
  rl: "rocket league freestyle clips highlights",
  chess: "chess blitz blunder puzzle highlights",
};

const FALLBACK_VIDEOS: Record<string, VideoItem[]> = {
  funny: [
    { id: "7318493029184933163", title: "Funny clip #1", author: "@funny" },
    { id: "7329104829104923946", title: "Funny clip #2", author: "@memes" },
  ],
  rl: [
    { id: "7334829104829105450", title: "Rocket League Flip Reset", author: "@rocketleague" },
    { id: "7340192837465019691", title: "Rocket League Freestyle", author: "@rlclips" },
  ],
  chess: [
    { id: "7325192837465193259", title: "GothamChess Brilliant Move", author: "@gothamchess" },
    { id: "7331928374651923243", title: "Chess Blitz Checkmate", author: "@chess" },
  ],
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tab = (searchParams.get("tab") || "funny").toLowerCase();
  const customQuery = (searchParams.get("q") || "").trim();
  const query = customQuery || TOPIC_QUERIES[tab] || TOPIC_QUERIES.funny;

  try {
    const apiUrl =
      "https://" +
      "tikwm.com" +
      "/api/feed/search?keywords=" +
      encodeURIComponent(query) +
      "&count=15&cursor=0";

    const res = await fetch(apiUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const json = (await res.json().catch(() => ({}))) as {
      data?: {
        videos?: {
          video_id?: string;
          title?: string;
          author?: { unique_id?: string };
        }[];
      };
    };

    const rawList = json?.data?.videos ?? [];
    const videos: VideoItem[] = rawList
      .filter((v) => v && v.video_id)
      .map((v) => ({
        id: String(v.video_id),
        title: (v.title || "TikTok Video").slice(0, 90),
        author: v.author?.unique_id ? `@${v.author.unique_id}` : "@tiktok",
      }));

    if (videos.length > 0) {
      return Response.json({ videos });
    }
  } catch {}

  return Response.json({
    videos: FALLBACK_VIDEOS[tab] || FALLBACK_VIDEOS.funny,
  });
}
