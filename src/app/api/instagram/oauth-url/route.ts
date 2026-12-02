import { NextResponse } from "next/server";

const INSTAGRAM_GRAPH_VERSION = "v25.0";

export async function POST(request: Request) {
  const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
  const scopes = process.env.NEXT_PUBLIC_INSTAGRAM_SCOPES;

  const { state } = (await request.json()) as {
    state?: string;
  };

  const redirectUri = process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI;

  if (!appId || !redirectUri || !scopes) {
    return NextResponse.json(
      { error: "Instagram OAuth is not configured." },
      { status: 500 }
    );
  }

  if (!state) {
    return NextResponse.json(
      { error: "OAuth state is required." },
      { status: 400 }
    );
  }

  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: scopes,
    state,
  });

  return NextResponse.json({
    url: `https://www.facebook.com/${INSTAGRAM_GRAPH_VERSION}/dialog/oauth?${params.toString()}`,
  });
}
