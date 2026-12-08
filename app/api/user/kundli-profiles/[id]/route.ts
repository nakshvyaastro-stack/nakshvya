import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { SavedKundliModel, memoryFallbackStore } from "@/src/lib/db/models";

/**
 * DELETE /api/user/kundli-profiles/:id → remove one saved chart (owner-only)
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    if (!id) return NextResponse.json({ error: "Missing profile id" }, { status: 400 });

    await dbConnect();
    if (isDbConnected()) {
      const result = await SavedKundliModel.findOneAndDelete({ _id: id, userId });
      if (!result) {
        return NextResponse.json({ error: "Saved kundli not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true });
    }

    const list = memoryFallbackStore.kundliProfiles.get(userId) || [];
    const next = list.filter((p: any) => p._id !== id);
    memoryFallbackStore.kundliProfiles.set(userId, next);
    if (next.length === list.length) {
      return NextResponse.json({ error: "Saved kundli not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[kundli-profiles DELETE]", err.message);
    return NextResponse.json({ error: "Failed to delete saved kundli" }, { status: 500 });
  }
}
