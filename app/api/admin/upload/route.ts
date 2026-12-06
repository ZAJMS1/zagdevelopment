import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/admin/auth";
import { commitRepoFile, githubConfig } from "@/lib/content/github";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024 * 1024;

/**
 * The type is read from the file's own first bytes, not from the browser's
 * claimed Content-Type, so a renamed script or HTML file can't be stored as an
 * "image". SVG is not accepted because it can carry script.
 */
function sniff(bytes: Buffer): string | null {
  const at = (offset: number, ...values: number[]) =>
    values.every((v, i) => bytes[offset + i] === v);
  if (at(0, 0xff, 0xd8, 0xff)) return "jpg";
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (at(0, 0x47, 0x49, 0x46, 0x38)) return "gif";
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "webp";
  if (at(4, 0x66, 0x74, 0x79, 0x70) && /^(avif|avis)$/.test(bytes.subarray(8, 12).toString("latin1"))) {
    return "avif";
  }
  return null;
}

function safeName(original: string, extension: string): string {
  const base = original
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "image"}-${Date.now()}.${extension}`;
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let file: File | null = null;
  try {
    const form = await request.formData();
    const entry = form.get("file");
    if (entry instanceof File) file = entry;
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }
  if (!file) return NextResponse.json({ error: "No file was sent." }, { status: 400 });

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "That image is over 8 MB. Please use a smaller one." },
      { status: 413 },
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = sniff(bytes);
  if (!extension) {
    return NextResponse.json(
      { error: "Use a JPG, PNG, WEBP, AVIF, or GIF image." },
      { status: 415 },
    );
  }

  const filename = safeName(file.name || "image", extension);

  try {
    // Committing is a publish: it writes to the deploy branch and triggers a
    // deploy. Only production does that. Picking a photo while testing
    // locally goes to .data/uploads instead (the 9 Lives editor learned this
    // the hard way).
    const config = process.env.NODE_ENV === "production" ? githubConfig() : null;

    if (config) {
      await commitRepoFile(
        config,
        `public/uploads/${filename}`,
        bytes,
        `Site editor: add image ${filename}`,
      );
      return NextResponse.json({ url: `/uploads/${filename}`, publishing: true });
    }

    if (process.env.VERCEL === "1") {
      return NextResponse.json(
        { error: "Publishing is not configured on this deployment, so images can't be uploaded." },
        { status: 503 },
      );
    }

    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const directory = path.join(process.cwd(), ".data", "uploads");
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, filename), bytes);
    return NextResponse.json({ url: `/api/uploads/${filename}` });
  } catch (error) {
    console.error("Image upload failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed. Please try again." },
      { status: 500 },
    );
  }
}
