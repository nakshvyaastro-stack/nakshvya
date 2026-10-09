import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "jdm3itrp";
    const apiKey = process.env.CLOUDINARY_API_KEY || "397558875575377";
    const apiSecret = process.env.CLOUDINARY_API_SECRET || "0I3wd7CxQ4UCGMIvwKyzneccFA8";

    const body = await req.json();
    const { file, folder = "astroguru_vip_passes" } = body;

    if (!file) {
      return NextResponse.json({ error: "Missing file payload" }, { status: 400 });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    
    // Sort parameters alphabetically to calculate Cloudinary SHA-1 signature
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      console.error("[Cloudinary Upload] API Error:", errText);
      return NextResponse.json({ error: "Cloudinary upload failed", details: errText }, { status: 500 });
    }

    const data = await uploadRes.json();
    return NextResponse.json({
      success: true,
      url: data.secure_url || data.url,
      publicId: data.public_id,
      format: data.format,
      bytes: data.bytes,
    });
  } catch (error: any) {
    console.error("[Cloudinary Upload] Exception:", error);
    return NextResponse.json(
      { error: "Internal server error during upload", message: error?.message },
      { status: 500 }
    );
  }
}
