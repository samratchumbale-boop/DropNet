import { NextResponse } from "next/server";
import { db } from "@/db";
import { wards } from "@/db/schema";

export async function GET() {
  try {
    const allWards = await db.select().from(wards);
    return NextResponse.json(allWards);
  } catch (error) {
    console.error("Error fetching wards:", error);
    return NextResponse.json([], { status: 500 });
  }
}
