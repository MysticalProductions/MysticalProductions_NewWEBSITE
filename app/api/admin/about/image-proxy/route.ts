import { NextRequest, NextResponse } from "next/server";
import { handleRouteError, requireAuth } from "@backend/api/http";
import { getAwsConfig } from "@backend/env";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth();
    if ("error" in auth) return auth.error;

    const rawUrl = req.nextUrl.searchParams.get("url")?.trim() ?? "";
    if (!rawUrl) {
      return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: "Invalid url" }, { status: 400 });
    }

    if (parsed.protocol !== "https:") {
      return NextResponse.json({ error: "Only HTTPS URLs are allowed" }, { status: 400 });
    }

    const cfg = getAwsConfig();
    const allowedHosts = new Set<string>([
      `${cfg.bucket}.s3.${cfg.region}.amazonaws.com`,
      `${cfg.bucket}.s3.amazonaws.com`,
    ]);
    if (cfg.cloudfrontUrl) {
      try {
        allowedHosts.add(new URL(cfg.cloudfrontUrl).hostname);
      } catch {
        // ignore invalid cloudfront URL
      }
    }

    if (!allowedHosts.has(parsed.hostname)) {
      return NextResponse.json({ error: "Host not allowed" }, { status: 403 });
    }

    const upstream = await fetch(parsed.toString(), { cache: "no-store" });
    if (!upstream.ok) {
      return NextResponse.json({ error: "Failed to fetch image" }, { status: 502 });
    }

    const contentType = upstream.headers.get("content-type") || "image/webp";
    if (!contentType.startsWith("image/")) {
      return NextResponse.json({ error: "URL does not point to an image" }, { status: 400 });
    }

    const bytes = await upstream.arrayBuffer();
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
