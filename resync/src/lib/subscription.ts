import { auth } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const FREE_TIER_ROW_LIMIT = 100;

export interface SubscriptionCheck {
  isPro: boolean;
  totalRows: number;
  isAllowed: boolean;
  limit: number;
}

export async function checkSubscriptionLimit(totalRows: number): Promise<SubscriptionCheck> {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isPro: true },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const isPro = user.isPro;
  const isAllowed = isPro || totalRows <= FREE_TIER_ROW_LIMIT;

  return {
    isPro,
    totalRows,
    isAllowed,
    limit: FREE_TIER_ROW_LIMIT,
  };
}