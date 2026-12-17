import { NextRequest, NextResponse } from "next/server";
import { DISCORD_SESSION_COOKIE, verifyDiscordSession } from "@/utils/discordAuth";
import { AgentRole, DemoSubmissionReceipt, ValorantRank } from "@/types/registration";

interface SoloRegisterBody {
  teamLeaderName?: string;
  email?: string;
  contactNumber?: string;
  inGameId?: string;
  currentRank?: ValorantRank;
  role?: AgentRole;
  agreedToRules?: boolean;
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(DISCORD_SESSION_COOKIE)?.value;
  const session = verifyDiscordSession(token);

  if (!session) {
    return NextResponse.json(
      { error: "Discord role verification is required before submitting." },
      { status: 401 }
    );
  }

  let body: SoloRegisterBody;
  try {
    body = (await request.json()) as SoloRegisterBody;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const playerName = body.teamLeaderName?.trim() || "";
  const email = body.email?.trim() || "";
  const contactNumber = body.contactNumber?.trim() || "";
  const inGameId = body.inGameId?.trim() || "";

  if (!playerName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Valid player name and email are required." }, { status: 400 });
  }
  if (contactNumber.replace(/\D/g, "").length < 7) {
    return NextResponse.json({ error: "Valid contact number is required." }, { status: 400 });
  }
  if (!inGameId) {
    return NextResponse.json({ error: "Valorant Riot ID & Tag is required." }, { status: 400 });
  }
  if (!body.agreedToRules) {
    return NextResponse.json({ error: "You must agree to the tournament rules." }, { status: 400 });
  }

  const receipt: DemoSubmissionReceipt = {
    registrationCode: `PAAV-S6-${Math.floor(100000 + Math.random() * 900000)}`,
    submittedAt: new Date().toLocaleString(),
    entryType: "solo",
    membershipType: session.eligibilityType,
    teamName: `Solo Queue (${playerName})`,
    teamTag: "SOLO",
    teamLeaderName: playerName,
    email,
    contactNumber,
    discordId: `${session.username} (${session.discordId})`,
    gameDiscipline: "Valorant (Paav Showdown)",
    roster: [
      {
        id: "p1",
        fullName: playerName,
        inGameId,
        currentRank: body.currentRank || "Silver",
        role: body.role || "Duelist",
        isCaptain: true,
      },
    ],
    status: "DEMO_VERIFIED",
    disclaimer: `Discord Verified (${session.matchedRoleLabel}): Your Solo Queue entry has passed server-side role verification and schema validation.`,
  };

  return NextResponse.json({ ok: true, receipt });
}
