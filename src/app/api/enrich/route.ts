import { NextRequest, NextResponse } from "next/server";
import { enrichVideos } from "@/lib/enrichVideos";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { videoIds, apiKey } = await req.json();

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json({ error: "API key required" }, { status: 400 });
    }

    if (!Array.isArray(videoIds) || videoIds.length === 0) {
      return NextResponse.json({ enrichments: {} });
    }

    const ids = (videoIds as unknown[])
      .filter((v) => typeof v === "string")
      .slice(0, 500) as string[];

    const enrichments = await enrichVideos(ids, apiKey);
    return NextResponse.json({ enrichments });
  } catch (err) {
    console.error("Enrich error:", err);
    return NextResponse.json({ error: "Enrichment failed" }, { status: 500 });
  }
}
