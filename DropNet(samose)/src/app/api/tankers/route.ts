import { NextResponse } from "next/server";
import { db } from "@/db";
import { tankers, depots } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const allTankers = await db
      .select({
        id: tankers.id,
        vehicleNumber: tankers.vehicleNumber,
        driverName: tankers.driverName,
        driverPhone: tankers.driverPhone,
        capacityLiters: tankers.capacityLiters,
        currentLat: tankers.currentLat,
        currentLng: tankers.currentLng,
        status: tankers.status,
        depotId: tankers.depotId,
        tripsToday: tankers.tripsToday,
        depotName: depots.name,
      })
      .from(tankers)
      .leftJoin(depots, eq(tankers.depotId, depots.id));

    return NextResponse.json(allTankers);
  } catch (error) {
    console.error("Error fetching tankers:", error);
    return NextResponse.json([], { status: 500 });
  }
}
