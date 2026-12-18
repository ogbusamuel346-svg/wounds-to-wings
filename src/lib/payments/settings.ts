import "server-only";
import { db } from "@/lib/db";

export const DEFAULT_ANNUAL_PASS_PRICE = 700;

export async function getAnnualPassPrice() {
  const settings = await db.appSetting.upsert({
    where: { id: "global" },
    create: { id: "global", annualPassPrice: DEFAULT_ANNUAL_PASS_PRICE },
    update: {},
    select: { annualPassPrice: true },
  });
  return settings.annualPassPrice;
}
