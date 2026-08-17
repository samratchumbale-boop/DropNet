import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { waterRequests, communityTanks, tankers } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSessionFromCookie } from "@/lib/auth";

export async function GET() {
  try {
    const allRequests = await db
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
      })
      .from(waterRequests)
      .leftJoin(communityTanks, eq(waterRequests.tankId, communityTanks.id))
      .leftJoin(tankers, eq(waterRequests.assignedTankerId, tankers.id))
      .orderBy(desc(waterRequests.createdAt));

    return NextResponse.json(allRequests);
  } catch (error) {
    console.error("Error fetching requests:", error);
    return NextResponse.json([], { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromCookie();
    const body = await request.json();
    const { tankId, reportedBy, phone, reportedLevel, notes } = body;

    if (!tankId || !reportedBy || !reportedLevel) {
      return NextResponse.json(
        { error: "tankId, reportedBy, and reportedLevel are required" },
        { status: 400 }
      );
    }

    const levelToPercent: Record<string, number> = {
      full: 100, three_quarter: 75, half: 50, quarter: 25, empty: 10, critical: 0,
    };
    const priorityMap: Record<string, "low" | "medium" | "high" | "critical"> = {
      critical: "critical", empty: "high", quarter: "medium", half: "low", three_quarter: "low", full: "low",
    };

    // Create the request with user ID from session
    // Log session for debugging
    console.log("Session in POST /api/requests:", session ? { userId: session.user.id, userName: session.user.name } : "No session");
    
    const newRequest = await db
      .insert(waterRequests)
      .values({
        tankId,
        userId: session?.user?.id ?? null,
        reportedBy,
        phone: phone || null,
        reportedLevel,
        reportedLevelPercent: levelToPercent[reportedLevel] ?? 50,
        priority: priorityMap[reportedLevel] ?? "medium",
        status: "pending",
        notes: notes || null,
      })
      .returning();

    // Update the tank level
    await db
      .update(communityTanks)
      .set({
        currentLevel: reportedLevel,
        currentLevelPercent: levelToPercent[reportedLevel] ?? 50,
        updatedAt: new Date(),
      })
      .where(eq(communityTanks.id, tankId));

    return NextResponse.json(newRequest[0], { status: 201 });
  } catch (error) {
    console.error("Error creating request:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
