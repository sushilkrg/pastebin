import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
