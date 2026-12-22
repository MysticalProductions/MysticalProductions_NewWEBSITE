import { NextResponse } from "next/server";
import { connectDb } from "@backend/db";
import { MediaAssetModel } from "@backend/db/models";
import { deleteS3ObjectByUrl } from "@backend/s3/client";
import { handleRouteError, requireAdmin } from "@backend/api/http";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const { id } = await ctx.params;
    await connectDb();
    const deleted = (await MediaAssetModel.findByIdAndDelete(id).lean()) as Record<
      string,
      unknown
    > | null;
    if (!deleted) return NextResponse.json({ error: "Asset not found" }, { status: 404 });

    await deleteS3ObjectByUrl((deleted.imageUrl as string) || (deleted.videoUrl as string));
    return NextResponse.json({ deletedId: id });
  } catch (err) {
    return handleRouteError(err);
  }
}
