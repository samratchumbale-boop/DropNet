import { NextResponse } from "next/server";
import { db } from "@/db";
import { communityTanks, wards } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const allTanks = await db
      .select({
        id: communityTanks.id,
        wardId: communityTanks.wardId,
        name: communityTanks.name,
        address: communityTanks.address,
        lat: communityTanks.lat,
        lng: communityTanks.lng,
        capacityLiters: communityTanks.capacityLiters,
        currentLevel: communityTanks.currentLevel,
        currentLevelPercent: communityTanks.currentLevelPercent,
        householdsServed: communityTanks.householdsServed,
        lastRefilled: communityTanks.lastRefilled,
        wardName: wards.name,
        zoneNumber: wards.zoneNumber,
      })
      .from(communityTanks)
      .leftJoin(wards, eq(communityTanks.wardId, wards.id));
    return NextResponse.json(allTanks);
  } catch (error) {
    console.error("Error fetching tanks:", error);
    return NextResponse.json([], { status: 500 });
  }
}
