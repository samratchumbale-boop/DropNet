import { NextResponse } from "next/server";
import { db } from "@/db";
import { communityTanks, waterRequests, tankers, deliveryLogs, wards } from "@/db/schema";
import { eq, count, sql, sum } from "drizzle-orm";

export async function GET() {
  try {
    const [
      totalTanksRes,
      totalTankersRes,
      totalWardsRes,
      pendingRequestsRes,
      criticalTanksRes,
      availableTankersRes,
      totalDeliveriesRes,
      totalLitersRes,
    ] = await Promise.all([
      db.select({ count: count() }).from(communityTanks),
      db.select({ count: count() }).from(tankers),
      db.select({ count: count() }).from(wards),
      db.select({ count: count() }).from(waterRequests).where(eq(waterRequests.status, "pending")),
      db.select({ count: count() }).from(communityTanks).where(
        sql`${communityTanks.currentLevel} IN ('critical', 'empty')`
      ),
      db.select({ count: count() }).from(tankers).where(eq(tankers.status, "available")),
      db.select({ count: count() }).from(deliveryLogs),
      db.select({ total: sum(deliveryLogs.litersDelivered) }).from(deliveryLogs),
    ]);

    // Tank level distribution
    const levelDistribution = await db
      .select({
        level: communityTanks.currentLevel,
        count: count(),
      })
      .from(communityTanks)
      .groupBy(communityTanks.currentLevel);

    // Tanker status distribution
    const tankerDistribution = await db
      .select({
        status: tankers.status,
        count: count(),
      })
      .from(tankers)
      .groupBy(tankers.status);

    return NextResponse.json({
      totalTanks: totalTanksRes[0]?.count ?? 0,
      totalTankers: totalTankersRes[0]?.count ?? 0,
      totalWards: totalWardsRes[0]?.count ?? 0,
      pendingRequests: pendingRequestsRes[0]?.count ?? 0,
      criticalTanks: criticalTanksRes[0]?.count ?? 0,
      availableTankers: availableTankersRes[0]?.count ?? 0,
      totalDeliveries: totalDeliveriesRes[0]?.count ?? 0,
      totalLitersDelivered: Number(totalLitersRes[0]?.total ?? 0),
      levelDistribution,
      tankerDistribution,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
