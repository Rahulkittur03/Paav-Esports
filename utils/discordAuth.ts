import crypto from "crypto";

export const DISCORD_SESSION_COOKIE = "paav_discord_session";
export const DISCORD_STATE_COOKIE = "paav_oauth_state";

export interface DiscordVerificationSession {
  discordId: string;
  username: string;
  globalName: string | null;
  avatarUrl: string | null;
  eligibilityType: "paav_gang_silver" | "youtube_member";
  matchedRoleLabel: string;
  verifiedAt: number;
  exp: number;
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET is missing or too short in environment variables.");
  }
  return secret;
}

export function signDiscordSession(
  payload: Omit<DiscordVerificationSession, "verifiedAt" | "exp">,
  ttlSeconds = 60 * 60 * 2
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: DiscordVerificationSession = {
    ...payload,
    verifiedAt: now,
    exp: now + ttlSeconds,
  };

  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  return `${encoded}.${sig}`;
}

export function verifyDiscordSession(token: string | undefined): DiscordVerificationSession | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(encoded)
      .digest("base64url");

    const a = Buffer.from(providedSig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as DiscordVerificationSession;

    const now = Math.floor(Date.now() / 1000);
    if (!decoded.exp || decoded.exp < now) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}
