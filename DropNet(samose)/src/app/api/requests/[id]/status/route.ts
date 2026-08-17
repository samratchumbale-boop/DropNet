import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { waterRequests, tankers, communityTanks } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionFromCookie } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromCookie();
    
    if (!session || (session.user.role !== "agent" && session.user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const validStatuses = ["pending", "assigned", "in_transit", "delivered", "cancelled"];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be one of: " + validStatuses.join(", ") },
        { status: 400 }
      );
    }

    // Get the request to find the assigned tanker
    const requestRows = await db
      .select()
      .from(waterRequests)
      .where(eq(waterRequests.id, id));

    if (requestRows.length === 0) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    const req = requestRows[0];

    // Update the request status
    const updateData: Record<string, unknown> = {
      status,
      updatedAt: new Date(),
    };

    if (status === "delivered") {
      updateData.resolvedAt = new Date();
      
      // Update the tank to full
      if (req.tankId) {
        await db
          .update(communityTanks)
          .set({
            currentLevel: "full",
            currentLevelPercent: 100,
            lastRefilled: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(communityTanks.id, req.tankId));
      }

      // Set tanker back to available
      if (req.assignedTankerId) {
        await db
          .update(tankers)
          .set({
            status: "available",
            updatedAt: new Date(),
          })
          .where(eq(tankers.id, req.assignedTankerId));
      }
    } else if (status === "in_transit" && req.assignedTankerId) {
      // Update tanker status to delivering
      await db
        .update(tankers)
        .set({
          status: "delivering",
          updatedAt: new Date(),
        })
        .where(eq(tankers.id, req.assignedTankerId));
    }

    const updated = await db
      .update(waterRequests)
      .set(updateData)
      .where(eq(waterRequests.id, id))
      .returning();

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("Error updating request status:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
