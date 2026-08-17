import { NextResponse } from "next/server";
import { db } from "@/db";
import { waterRequests, communityTanks, tankers } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSessionFromCookie } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSessionFromCookie();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const myRequests = await db
      .select({
        id: waterRequests.id,
        tankId: waterRequests.tankId,
        userId: waterRequests.userId,
        reportedBy: waterRequests.reportedBy,
        phone: waterRequests.phone,
        reportedLevel: waterRequests.reportedLevel,
        reportedLevelPercent: waterRequests.reportedLevelPercent,
        priority: waterRequests.priority,
        status: waterRequests.status,
        assignedTankerId: waterRequests.assignedTankerId,
        notes: waterRequests.notes,
        createdAt: waterRequests.createdAt,
        updatedAt: waterRequests.updatedAt,
        resolvedAt: waterRequests.resolvedAt,
        tankName: communityTanks.name,
        tankAddress: communityTanks.address,
        tankLat: communityTanks.lat,
        tankLng: communityTanks.lng,
        tankerVehicle: tankers.vehicleNumber,
        tankerDriver: tankers.driverName,
        tankerPhone: tankers.driverPhone,
        tankerStatus: tankers.status,
        tankerLat: tankers.currentLat,
        tankerLng: tankers.currentLng,
        tankerCapacity: tankers.capacityLiters,
      })
      .from(waterRequests)
      .leftJoin(communityTanks, eq(waterRequests.tankId, communityTanks.id))
      .leftJoin(tankers, eq(waterRequests.assignedTankerId, tankers.id))
      .where(eq(waterRequests.userId, session.user.id))
      .orderBy(desc(waterRequests.createdAt));

    return NextResponse.json(myRequests);
  } catch (error) {
    console.error("Error fetching user requests:", error);
    return NextResponse.json([], { status: 500 });
  }
}
