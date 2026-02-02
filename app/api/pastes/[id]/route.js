import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Paste from "@/lib/models/Paste";
import { getCurrentTime, isExpired } from "@/lib/timeUtils";

// FIX: Unwrap params promise
export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params; // Add await here

    // Find paste
    const paste = await Paste.findOne({ pasteId: id });

    if (!paste) {
      return NextResponse.json({ error: "Paste not found" }, { status: 404 });
    }

    // Get current time (supports test mode)
    const currentTime = getCurrentTime(request.headers);

    // Check if expired
    if (paste.expiresAt && isExpired(paste.expiresAt, currentTime)) {
      await Paste.deleteOne({ pasteId: id });
      return NextResponse.json({ error: "Paste has expired" }, { status: 404 });
    }

    // Check if view limit exceeded
    if (paste.remainingViews !== null && paste.remainingViews <= 0) {
      await Paste.deleteOne({ pasteId: id });
      return NextResponse.json(
        { error: "View limit exceeded" },
        { status: 404 },
      );
    }

    // Prepare response
    const response = {
      content: paste.content,
      remaining_views: paste.remainingViews,
      expires_at: paste.expiresAt ? paste.expiresAt.toISOString() : null,
    };

    // Decrement remaining views if applicable
    if (paste.remainingViews !== null && paste.remainingViews > 0) {
      paste.remainingViews -= 1;

      if (paste.remainingViews === 0) {
        // Delete if no more views
        await Paste.deleteOne({ pasteId: id });
      } else {
        // Update view count
        await paste.save();
      }
    }

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Error fetching paste:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
