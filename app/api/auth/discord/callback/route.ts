import { NextRequest, NextResponse } from "next/server";
import {
  DISCORD_SESSION_COOKIE,
  DISCORD_STATE_COOKIE,
  signDiscordSession,
} from "@/utils/discordAuth";

interface DiscordTokenResponse {
  access_token: string;
  token_type: string;
}

interface DiscordUserResponse {
  id: string;
  username: string;
  global_name: string | null;
  avatar: string | null;
}

interface DiscordGuildMemberResponse {
  roles: string[];
  nick?: string | null;
}

function redirectWithError(origin: string, code: string) {
  const res = NextResponse.redirect(new URL(`/register?discord_error=${code}`, origin));
  res.cookies.delete(DISCORD_STATE_COOKIE);
  return res;
}

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const searchParams = request.nextUrl.searchParams;

  const oauthError = searchParams.get("error");
  if (oauthError) {
    return redirectWithError(origin, "access_denied");
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const expectedState = request.cookies.get(DISCORD_STATE_COOKIE)?.value;

  if (!code || !state || !expectedState || state !== expectedState) {
    return redirectWithError(origin, "invalid_state");
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const botToken = process.env.DISCORD_BOT_TOKEN;
  const guildId = process.env.DISCORD_GUILD_ID;
  const silverRoleId = process.env.DISCORD_SILVER_ROLE_ID;
  const ytMemberRoleId = process.env.DISCORD_YT_MEMBER_ROLE_ID;

  if (!clientId || !clientSecret || !botToken || !guildId || (!silverRoleId && !ytMemberRoleId)) {
    return redirectWithError(origin, "missing_config");
  }

  try {
    // 1. Exchange code for user's access token
    const redirectUri = `${origin}/api/auth/discord/callback`;
    const tokenRes = await fetch("https://discord.com/api/v10/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenRes.ok) {
      return redirectWithError(origin, "token_exchange_failed");
    }

    const tokenData = (await tokenRes.json()) as DiscordTokenResponse;

    // 2. Fetch authenticated Discord user profile
    const userRes = await fetch("https://discord.com/api/v10/users/@me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      return redirectWithError(origin, "user_fetch_failed");
    }

    const user = (await userRes.json()) as DiscordUserResponse;

    // 3. Check user's membership & roles in the PAAV Discord server via Bot Token
    const memberRes = await fetch(
      `https://discord.com/api/v10/guilds/${guildId}/members/${user.id}`,
      {
        headers: { Authorization: `Bot ${botToken}` },
      }
    );

    if (memberRes.status === 404) {
      return redirectWithError(origin, "not_in_server");
    }

    if (!memberRes.ok) {
      return redirectWithError(origin, "guild_check_failed");
    }

    const member = (await memberRes.json()) as DiscordGuildMemberResponse;
    const roles = member.roles || [];

    const hasSilver = Boolean(silverRoleId && roles.includes(silverRoleId));
    const hasYtMember = Boolean(ytMemberRoleId && roles.includes(ytMemberRoleId));

    if (!hasSilver && !hasYtMember) {
      return redirectWithError(origin, "missing_role");
    }

    const eligibilityType = hasSilver ? "paav_gang_silver" : "youtube_member";
    const matchedRoleLabel =
      hasSilver && hasYtMember
        ? "Paav Gang (Silver) + YouTube Member"
        : hasSilver
          ? "Paav Gang (Silver)"
          : "YouTube Channel Member";

    const avatarUrl = user.avatar
      ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
      : null;

    const signedToken = signDiscordSession({
      discordId: user.id,
      username: user.username,
      globalName: user.global_name,
      avatarUrl,
      eligibilityType,
      matchedRoleLabel,
    });

    const response = NextResponse.redirect(new URL("/register?discord_verified=1", origin));
    response.cookies.delete(DISCORD_STATE_COOKIE);
    response.cookies.set(DISCORD_SESSION_COOKIE, signedToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 2,
    });

    return response;
  } catch {
    return redirectWithError(origin, "unexpected_error");
  }
}
