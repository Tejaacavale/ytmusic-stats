import { NextRequest, NextResponse } from "next/server";
import { parseTakeoutZip } from "@/lib/parsers";
import { computeStats } from "@/lib/stats/computeStats";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const parsed = await parseTakeoutZip(buffer);
    const stats = computeStats(parsed);

    return NextResponse.json({ parsed, stats });
  } catch (err) {
    console.error("Processing error:", err);
    return NextResponse.json(
      { error: "Failed to process ZIP. Make sure it is a valid Google Takeout archive." },
      { status: 500 }
    );
  }
}
