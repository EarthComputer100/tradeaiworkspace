import { NextRequest, NextResponse } from "next/server";

function extractVideoId(input: string): string | null {
  const trimmed = input.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?.*?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";
    const videoId = extractVideoId(rawUrl);

    if (!videoId) {
      return NextResponse.json(
        { error: "Please provide a valid YouTube video URL." },
        { status: 400 }
      );
    }

    const pageRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!pageRes.ok) {
      return NextResponse.json(
        { error: "Could not load YouTube video page. Try pasting the transcript manually." },
        { status: 502 }
      );
    }

    const html = await pageRes.text();
    const playerMatch = html.match(/ytInitialPlayerResponse\s*=\s*(\{[\s\S]+?\});\s*(?:var\s|<\/script>)/);
    if (!playerMatch?.[1]) {
      return NextResponse.json(
        { error: "Transcript unavailable for this video. Copy the transcript and paste it below." },
        { status: 422 }
      );
    }

    let playerData: {
      videoDetails?: { title?: string };
      captions?: {
        playerCaptionsTracklistRenderer?: {
          captionTracks?: Array<{ baseUrl?: string; languageCode?: string; kind?: string }>;
        };
      };
    };

    try {
      playerData = JSON.parse(playerMatch[1]);
    } catch {
      return NextResponse.json(
        { error: "Failed to read YouTube caption metadata." },
        { status: 422 }
      );
    }

    const tracks =
      playerData.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [];
    if (tracks.length === 0) {
      return NextResponse.json(
        { error: "This video has no captions available. Paste the strategy rules manually." },
        { status: 422 }
      );
    }

    const preferred =
      tracks.find((t) => t.languageCode === "en" && t.kind !== "asr") ||
      tracks.find((t) => t.languageCode?.startsWith("en")) ||
      tracks[0];

    if (!preferred?.baseUrl) {
      return NextResponse.json(
        { error: "No readable caption track found." },
        { status: 422 }
      );
    }

    const captionRes = await fetch(preferred.baseUrl, {
      signal: AbortSignal.timeout(10000),
    });
    if (!captionRes.ok) {
      return NextResponse.json(
        { error: "Could not fetch YouTube captions." },
        { status: 502 }
      );
    }

    const xml = await captionRes.text();
    const segments = [...xml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)]
      .map((m) => decodeXmlEntities(m[1]).replace(/\s+/g, " ").trim())
      .filter(Boolean);

    const transcript = segments.join(" ").slice(0, 12000).trim();
    if (!transcript) {
      return NextResponse.json(
        { error: "Caption track was empty. Paste the strategy text manually." },
        { status: 422 }
      );
    }

    return NextResponse.json({
      videoId,
      title: playerData.videoDetails?.title || "",
      language: preferred.languageCode || "unknown",
      transcript,
    });
  } catch (err) {
    console.error("YouTube transcript error:", err);
    return NextResponse.json(
      { error: "Timed out or failed while fetching captions. Try pasting the transcript manually." },
      { status: 500 }
    );
  }
}