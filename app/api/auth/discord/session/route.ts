import { NextRequest, NextResponse } from "next/server";
import { DISCORD_SESSION_COOKIE, verifyDiscordSession } from "@/utils/discordAuth";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(DISCORD_SESSION_COOKIE)?.value;
  const session = verifyDiscordSession(token);

  if (!session) {
    return NextResponse.json({ verified: false, session: null });
  }

  return NextResponse.json({ verified: true, session });
}
