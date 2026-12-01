import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminDbClient, verifyAdminAccess } from "@/lib/db/admin";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
]);

export async function POST(request: Request) {
  const { authorized } = await verifyAdminAccess();
  if (!authorized) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const client = await getAdminDbClient();
  if (!client) {
    return NextResponse.json(
      { error: "Supabase Storage is not configured." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const bucketRaw = String(formData.get("bucket") || "product-images");
    const bucket = bucketRaw === "blog-images" ? "blog-images" : "product-images";
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No image files provided." }, { status: 400 });
    }

    const uploadedUrls: string[] = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: `Unsupported file type: ${file.type}` },
          { status: 400 }
        );
      }
      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { error: `File ${file.name} exceeds 5MB limit.` },
          { status: 400 }
        );
      }

      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
      const arrayBuffer = await file.arrayBuffer();

      const { error: uploadError } = await client.storage
        .from(bucket)
        .upload(filePath, arrayBuffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: uploadError.message },
          { status: 400 }
        );
      }

      const { data: publicData } = client.storage
        .from(bucket)
        .getPublicUrl(filePath);

      uploadedUrls.push(publicData.publicUrl);
    }

    return NextResponse.json({ urls: uploadedUrls }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 400 }
    );
  }
}
