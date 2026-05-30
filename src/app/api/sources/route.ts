import { NextResponse } from "next/server";
import { SOURCE_METADATA } from "@/lib/filters-meta";

/** Returns metadata for integrated sources and supported filters */
export async function GET() {
  return NextResponse.json({
    sources: SOURCE_METADATA,
    note: "PaperFront currently uses free public APIs only. Paid sources (Scopus, WoS, Google Scholar) can be added when API keys are configured.",
  });
}
