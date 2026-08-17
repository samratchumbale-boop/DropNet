import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { waterRequests, tankers, communityTanks, deliveryLogs } from "@/db/schema";
import { eq, and } from "drizzle-orm";

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Auto-dispatch: assign nearest available tanker to a request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { requestId } = body;

    if (!requestId) {
      return NextResponse.json({ error: "requestId is required" }, { status: 400 });
    }

    // Get the request + tank info
    const requestRows = await db
      .select({
        id: waterRequests.id,
        tankId: waterRequests.tankId,
        status: waterRequests.status,
        tankLat: communityTanks.lat,
        tankLng: communityTanks.lng,
        tankCapacity: communityTanks.capacityLiters,
      })
      .from(waterRequests)
      .leftJoin(communityTanks, eq(waterRequests.tankId, communityTanks.id))
      .where(eq(waterRequests.id, requestId));

    if (requestRows.length === 0) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    const req = requestRows[0];

    if (req.status !== "pending") {
      return NextResponse.json({ error: "Request already processed" }, { status: 400 });
    }

    // Find available tankers
    const availableTankers = await db
      .select()
      .from(tankers)
      .where(eq(tankers.status, "available"));

    if (availableTankers.length === 0) {
      return NextResponse.json({ error: "No tankers available" }, { status: 409 });
    }

    // Find nearest tanker
    let nearestTanker = availableTankers[0];
    let minDist = Infinity;

    for (const tanker of availableTankers) {
      if (tanker.currentLat && tanker.currentLng && req.tankLat && req.tankLng) {
        const dist = haversineDistance(
          tanker.currentLat,
          tanker.currentLng,
          req.tankLat,
          req.tankLng
        );
        if (dist < minDist) {
          minDist = dist;
          nearestTanker = tanker;
        }
      }
    }

    // Assign tanker to request
    await db
      .update(waterRequests)
      .set({
        status: "assigned",
        assignedTankerId: nearestTanker.id,
        updatedAt: new Date(),
      })
      .where(eq(waterRequests.id, requestId));

    // Update tanker status
    await db
      .update(tankers)
      .set({
        status: "en_route",
        updatedAt: new Date(),
        tripsToday: (nearestTanker.tripsToday ?? 0) + 1,
      })
      .where(eq(tankers.id, nearestTanker.id));

    // Create delivery log
    await db.insert(deliveryLogs).values({
      requestId,
      tankerId: nearestTanker.id,
      tankId: req.tankId,
      depotId: nearestTanker.depotId,
      litersDelivered: req.tankCapacity ?? 5000,
      startedAt: new Date(),
      distanceKm: minDist === Infinity ? null : Math.round(minDist * 100) / 100,
    });

    return NextResponse.json({
      success: true,
      tanker: {
        id: nearestTanker.id,
        vehicleNumber: nearestTanker.vehicleNumber,
        driverName: nearestTanker.driverName,
        driverPhone: nearestTanker.driverPhone,
      },
      estimatedDistanceKm: minDist === Infinity ? null : Math.round(minDist * 100) / 100,
    });
  } catch (error) {
    console.error("Dispatch error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

// Auto-optimize: dispatch all pending requests optimally
export async function PUT() {
  try {
    // Get all pending requests
    const pendingRequests = await db
      .select({
        id: waterRequests.id,
        tankId: waterRequests.tankId,
        priority: waterRequests.priority,
        tankLat: communityTanks.lat,
        tankLng: communityTanks.lng,
        tankCapacity: communityTanks.capacityLiters,
      })
      .from(waterRequests)
      .leftJoin(communityTanks, eq(waterRequests.tankId, communityTanks.id))
      .where(eq(waterRequests.status, "pending"));

    // Sort by priority (critical first)
    const priorityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    pendingRequests.sort((a, b) => (priorityOrder[a.priority ?? "low"] ?? 3) - (priorityOrder[b.priority ?? "low"] ?? 3));

    // Get available tankers
    const availableTankers = await db
      .select()
      .from(tankers)
      .where(eq(tankers.status, "available"));

    const assignedTankerIds = new Set<string>();
    const results: Array<{ requestId: string; tankerId: string; distance: number | null }> = [];

    for (const req of pendingRequests) {
      const unassignedTankers = availableTankers.filter((t) => !assignedTankerIds.has(t.id));
      if (unassignedTankers.length === 0) break;

      let nearestTanker = unassignedTankers[0];
      let minDist = Infinity;

      for (const tanker of unassignedTankers) {
        if (tanker.currentLat && tanker.currentLng && req.tankLat && req.tankLng) {
          const dist = haversineDistance(
            tanker.currentLat,
            tanker.currentLng,
            req.tankLat,
            req.tankLng
          );
          if (dist < minDist) {
            minDist = dist;
            nearestTanker = tanker;
          }
        }
      }

      assignedTankerIds.add(nearestTanker.id);

      await db
        .update(waterRequests)
        .set({
          status: "assigned",
          assignedTankerId: nearestTanker.id,
          updatedAt: new Date(),
        })
        .where(eq(waterRequests.id, req.id));

      await db
        .update(tankers)
        .set({
          status: "en_route",
          updatedAt: new Date(),
          tripsToday: (nearestTanker.tripsToday ?? 0) + 1,
        })
        .where(eq(tankers.id, nearestTanker.id));

      await db.insert(deliveryLogs).values({
        requestId: req.id,
        tankerId: nearestTanker.id,
        tankId: req.tankId,
        depotId: nearestTanker.depotId,
        litersDelivered: req.tankCapacity ?? 5000,
        startedAt: new Date(),
        distanceKm: minDist === Infinity ? null : Math.round(minDist * 100) / 100,
      });

      results.push({
        requestId: req.id,
        tankerId: nearestTanker.id,
        distance: minDist === Infinity ? null : Math.round(minDist * 100) / 100,
      });
    }

    return NextResponse.json({
      success: true,
      assignedCount: results.length,
      totalPending: pendingRequests.length,
      assignments: results,
    });
  } catch (error) {
    console.error("Optimize dispatch error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
