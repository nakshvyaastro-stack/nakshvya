import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  verifyAdminPassword,
  setAdminMasterPassword,
} from "@/src/lib/auth/adminAuth";

export async function POST(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const body = await req.json().catch(() => ({}));
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Both current password and new password are required" },
        { status: 400 }
      );
    }

    if (newPassword.trim().length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    // Verify current password first
    const isCurrentValid = await verifyAdminPassword(currentPassword);
    if (!isCurrentValid) {
      return NextResponse.json(
        { error: "Incorrect current administrative password" },
        { status: 401 }
      );
    }

    // Set new password in DB / store
    const success = await setAdminMasterPassword(newPassword);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to persist new password to system settings" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: "ok",
      message: "Admin master password updated successfully",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update admin password" },
      { status: 500 }
    );
  }
}
