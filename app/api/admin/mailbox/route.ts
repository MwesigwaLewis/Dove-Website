import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { getMailboxThreads } from "@/lib/mailboxStore";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("admin_token")?.value;
  if (!token || !(await verifyToken(token))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const threads = await getMailboxThreads();
    return NextResponse.json({ threads });
  } catch (error) {
    console.error("[mailbox] Failed to load threads:", error);
    return NextResponse.json({ error: "The mailbox is temporarily unavailable" }, { status: 503 });
  }
}
