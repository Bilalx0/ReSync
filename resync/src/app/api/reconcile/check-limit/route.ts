import { NextRequest, NextResponse } from "next/server";
import { checkSubscriptionLimit } from "@/lib/subscription";
import { z } from "zod";

const checkSchema = z.object({
  totalRows: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = checkSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const result = await checkSubscriptionLimit(validated.data.totalRows);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error checking limit:", error);
    return NextResponse.json({ error: "Failed to check limit" }, { status: 500 });
  }
}