import { NextRequest, NextResponse } from "next/server";

const TRANSCRIPT_HOST = "faimahis.blob.core.windows.net";
const TRANSCRIPT_PATH_PREFIX = "/crm-ai/transcripts/";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("url");

  if (!source) {
    return NextResponse.json(
      { message: "Transcript URL is required." },
      { status: 400, headers: corsHeaders }
    );
  }

  let transcriptUrl: URL;

  try {
    transcriptUrl = new URL(source);
  } catch {
    return NextResponse.json(
      { message: "Transcript URL is invalid." },
      { status: 400, headers: corsHeaders }
    );
  }

  if (
    transcriptUrl.protocol !== "https:" ||
    transcriptUrl.hostname !== TRANSCRIPT_HOST ||
    !transcriptUrl.pathname.startsWith(TRANSCRIPT_PATH_PREFIX) ||
    !transcriptUrl.pathname.toLowerCase().endsWith(".txt")
  ) {
    return NextResponse.json(
      { message: "Transcript URL is not allowed." },
      { status: 400, headers: corsHeaders }
    );
  }

  try {
    const response = await fetch(transcriptUrl, { cache: "no-store" });

    if (!response.ok) {
      return NextResponse.json(
        { message: `Transcript storage returned ${response.status}.` },
        { status: response.status, headers: corsHeaders }
      );
    }

    const transcript = await response.text();

    if (!transcript.trim()) {
      return NextResponse.json(
        { message: "The transcript file exists, but it is empty." },
        { status: 422, headers: corsHeaders }
      );
    }

    return new NextResponse(transcript, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to retrieve the transcript." },
      { status: 502, headers: corsHeaders }
    );
  }
}
