import { NextResponse } from "next/server";

export async function POST() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const redirectUri = process.env.GOOGLE_REDIRECT_URI?.trim();
  const scopes = process.env.GOOGLE_SCOPES?.trim();
  const state = process.env.GOOGLE_STATE?.trim();

  if (!clientId || !redirectUri || !scopes) {
    return NextResponse.json(
      {
        error:
          "Google Ads connection is not configured. Please contact your administrator.",
      },
      { status: 500 }
    );
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: scopes,
    access_type: "offline",
    prompt: "consent",
    state,
  });

  return NextResponse.json(
    {
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      state,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
