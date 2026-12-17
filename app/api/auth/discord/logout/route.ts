import { NextResponse } from "next/server";
import { DISCORD_SESSION_COOKIE } from "@/utils/discordAuth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(DISCORD_SESSION_COOKIE);
  return response;
}
