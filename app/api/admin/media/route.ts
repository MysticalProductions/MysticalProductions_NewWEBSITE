import { NextResponse } from "next/server";
import { connectDb, serializeDoc } from "@backend/db";
import { MediaAssetModel } from "@backend/db/models";
import { createMediaSchema } from "@backend/validators";
import { handleRouteError, parseJson, requireAuth } from "@backend/api/http";

export async function GET(req: Request) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    const folder = new URL(req.url).searchParams.get("folder");
    await connectDb();
    const filter = folder ? { folder } : {};
    const rows = await MediaAssetModel.find(filter).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      assets: rows.map((r) => serializeDoc(r as Record<string, unknown>)),
    });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    const parsed = await parseJson(req, createMediaSchema);
    if ("error" in parsed) return parsed.error;

    await connectDb();
    const created = await MediaAssetModel.create({
      title: parsed.data.title,
      imageUrl: parsed.data.imageUrl ?? null,
      videoUrl: parsed.data.videoUrl ?? null,
      s3Key: parsed.data.s3Key ?? null,
      folder: parsed.data.folder,
      uploadedBy: auth.user.id,
    });

    return NextResponse.json(
      { asset: serializeDoc(created as unknown as Record<string, unknown>) },
      { status: 201 },
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
