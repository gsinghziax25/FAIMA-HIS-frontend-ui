import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export async function POST() {
  const clientId = process.env.SNAPCHAT_CLIENT_ID?.trim();
  const redirectUri = process.env.NEXT_PUBLIC_SNAP_REDIRECT_URI?.trim();
  const scopes = process.env.NEXT_PUBLIC_SNAPCHAT_SCOPES?.trim();

  if (!clientId || !redirectUri || !scopes) {
    return NextResponse.json(
      {
        error:
          "Snapchat connection is unavailable. Please contact your administrator.",
      },
      { status: 500 }
    );
  }

  const state = randomUUID();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: scopes,
    state,
  });

  return NextResponse.json(
    {
      url: `https://accounts.snapchat.com/accounts/oauth2/auth?${params.toString()}`,
      state,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
