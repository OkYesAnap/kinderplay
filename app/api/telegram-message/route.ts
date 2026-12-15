import { NextResponse } from "next/server";
import { getLatestTelegramMessage } from "@/lib/telegram";

export async function GET() {
  const message = await getLatestTelegramMessage();
  return NextResponse.json(message ?? { error: "no message" });
}
