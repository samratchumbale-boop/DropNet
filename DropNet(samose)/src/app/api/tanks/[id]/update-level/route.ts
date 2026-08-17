import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { communityTanks } from "@/db/schema";
import { eq } from "drizzle-orm";

const levelToPercent: Record<string, number> = {
  full: 100,
  three_quarter: 75,
  half: 50,
  quarter: 25,
  empty: 10,
  critical: 0,
};

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { level } = body;

    if (!level || !levelToPercent.hasOwnProperty(level)) {
      return NextResponse.json(
        { error: "Invalid level. Must be one of: full, three_quarter, half, quarter, empty, critical" },
        { status: 400 }
      );
    }

    const updated = await db
      .update(communityTanks)
      .set({
        currentLevel: level,
        currentLevelPercent: levelToPercent[level],
        updatedAt: new Date(),
      })
      .where(eq(communityTanks.id, id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: "Tank not found" }, { status: 404 });
    }

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("Error updating tank level:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
