import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { DISCORD_STATE_COOKIE } from "@/utils/discordAuth";

export async function GET(request: NextRequest) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) {
    return NextResponse.redirect(
      new URL("/register?discord_error=missing_config", request.nextUrl.origin)
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const redirectUri = `${request.nextUrl.origin}/api/auth/discord/callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: "identify",
    state,
    prompt: "consent",
  });

  const response = NextResponse.redirect(
    `https://discord.com/oauth2/authorize?${params.toString()}`
  );

  response.cookies.set(DISCORD_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });

  return response;
}
