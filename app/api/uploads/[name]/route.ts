import { NextResponse } from "next/server";

export const runtime = "nodejs";

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
};

/**
 * Serves images uploaded through /configuration while running locally. In
 * production uploads are committed to public/uploads and served as static
 * files, so this route has nothing to serve there.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (process.env.VERCEL === "1" || !/^[a-z0-9][a-z0-9-]*\.[a-z0-9]+$/i.test(name)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const contentType = CONTENT_TYPES[name.split(".").pop()?.toLowerCase() ?? ""];
  if (!contentType) return new NextResponse("Not found", { status: 404 });

  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const file = await fs.readFile(path.join(process.cwd(), ".data", "uploads", name));
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
