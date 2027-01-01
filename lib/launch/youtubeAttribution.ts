export interface AttributionParams {
  source?: string | null;
  medium?: string | null;
  campaign?: string | null;
  videoId?: string | null;
}

export function readYouTubeAttribution(search: string): AttributionParams {
  const params = new URLSearchParams(search);
  return {
    source: params.get("utm_source"),
    medium: params.get("utm_medium"),
    campaign: params.get("utm_campaign"),
    videoId: params.get("v") ?? params.get("yt_video"),
  };
}
