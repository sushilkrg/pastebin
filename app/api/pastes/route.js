import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import connectDB from "@/lib/mongodb";
import Paste from "@/lib/models/Paste";
import { getCurrentTime, calculateExpiresAt } from "@/lib/timeUtils";

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const { content, ttl_seconds, max_views } = body;

    // Validate content
    if (!content || typeof content !== "string" || content.trim() === "") {
      return NextResponse.json(
        { error: "content is required and must be a non-empty string" },
        { status: 400 },
      );
    }

    // Validate ttl_seconds
    if (ttl_seconds !== undefined && ttl_seconds !== null) {
      if (!Number.isInteger(ttl_seconds) || ttl_seconds < 1) {
        return NextResponse.json(
          { error: "ttl_seconds must be an integer >= 1" },
          { status: 400 },
        );
      }
    }

    // Validate max_views
    if (max_views !== undefined && max_views !== null) {
      if (!Number.isInteger(max_views) || max_views < 1) {
        return NextResponse.json(
          { error: "max_views must be an integer >= 1" },
          { status: 400 },
        );
      }
    }

    // Generate unique ID
    const pasteId = nanoid(10);

    // Get current time (supports test mode)
    const currentTime = getCurrentTime(request.headers);

    // Calculate expiration
    const expiresAt = ttl_seconds
      ? calculateExpiresAt(currentTime, ttl_seconds)
      : null;

    // Create paste
    const paste = new Paste({
      pasteId,
      content,
      createdAt: new Date(currentTime),
      expiresAt,
      maxViews: max_views || null,
      remainingViews: max_views || null,
    });

    await paste.save();

    // Get base URL
    const host = request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto") || "http";
    const baseUrl = `${protocol}://${host}`;

    return NextResponse.json(
      {
        id: pasteId,
        url: `${baseUrl}/p/${pasteId}`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating paste:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
