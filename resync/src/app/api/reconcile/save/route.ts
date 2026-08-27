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
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validated = saveSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const { fileNameA, fileNameB, totalRows, discrepancies } = validated.data;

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

    return NextResponse.json({ success: true, reconciliation }, { status: 201 });
  } catch (error) {
    console.error("Error saving reconciliation:", error);
    return NextResponse.json(
      { error: "Failed to save reconciliation" },
      { status: 500 }
    );
  }
}