import { del } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as HandleUploadBody;
    if (body.type === "blob.generate-client-token") {
      const token = request.cookies.get("admin_token")?.value;
      if (!token || !(await verifyToken(token))) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const result = await handleUpload({
      request,
      body,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^dove-lawns\/[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(pathname)) {
          throw new Error("Invalid image path");
        }

        return {
          allowedContentTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("[upload] Upload failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get("admin_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      !("url" in body) ||
      typeof body.url !== "string"
    ) {
      return NextResponse.json({ error: "No URL provided" }, { status: 400 });
    }

    let url: URL;
    try {
      url = new URL(body.url);
    } catch {
      return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
    }

    const allowedHost =
      url.hostname.endsWith(".public.blob.vercel-storage.com") ||
      url.hostname.endsWith(".blob.vercel-storage.com");
    if (url.protocol !== "https:" || !allowedHost || !url.pathname.includes("dove-lawns/")) {
      return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
    }

    await del(url.toString());
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[upload] Delete failed:", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
