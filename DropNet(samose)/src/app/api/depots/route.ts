import { NextResponse } from "next/server";
import { db } from "@/db";
import { depots } from "@/db/schema";

export async function GET() {
  try {
    const allDepots = await db.select().from(depots);
    return NextResponse.json(allDepots);
  } catch (error) {
    console.error("Error fetching depots:", error);
    return NextResponse.json([], { status: 500 });
  }
}
