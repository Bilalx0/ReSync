import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    console.log("[History API] Fetching history");
    
    const session = await auth();
    console.log("[History API] Session:", session ? "Found" : "Not found");

    if (!session?.user?.id) {
      console.error("[History API] No user ID in session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[History API] User ID:", session.user.id);

    const reconciliations = await prisma.reconciliation.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    console.log("[History API] Found", reconciliations.length, "reconciliations");

    return NextResponse.json({ reconciliations });
  } catch (error) {
    console.error("[History API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch history", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}