import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();

const saveSchema = z.object({
  fileNameA: z.string().min(1),
  fileNameB: z.string().min(1),
  totalRows: z.number().int().positive(),
  discrepancies: z.number().int().min(0),
});

export async function POST(req: NextRequest) {
  try {
    console.log("[Save API] Starting save request");
    
    const session = await auth();
    console.log("[Save API] Session:", session ? "Found" : "Not found");

    if (!session?.user?.id) {
      console.error("[Save API] No user ID in session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    console.log("[Save API] Request body:", body);
    
    const validated = saveSchema.safeParse(body);

    if (!validated.success) {
      console.error("[Save API] Validation failed:", validated.error.flatten());
      return NextResponse.json(
        { error: "Invalid data", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const { fileNameA, fileNameB, totalRows, discrepancies } = validated.data;

    console.log("[Save API] Creating reconciliation record...");
    
    const reconciliation = await prisma.reconciliation.create({
      data: {
        userId: session.user.id,
        fileNameA,
        fileNameB,
        totalRows,
        discrepancies,
        status: "completed",
      },
    });

    console.log("[Save API] Successfully saved:", reconciliation.id);
    
    return NextResponse.json({ success: true, reconciliation }, { status: 201 });
  } catch (error) {
    console.error("[Save API] Error:", error);
    return NextResponse.json(
      { error: "Failed to save reconciliation", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}