import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/admin/auth";
import { defaultContent } from "@/lib/content/defaults";
import { diffContent } from "@/lib/content/merge";
import { priceProblem, sanitizeContent } from "@/lib/content/sanitize";
import { loadLiveContent, writeOverrides } from "@/lib/content/store";
import type { SiteContent } from "@/lib/content/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 512 * 1024;

/** Section names as the team sees them, used to label each save's commit. */
const SECTION_LABELS: Record<keyof SiteContent, string> = {
  site: "business info",
  pricing: "prices",
  home: "home page",
  services: "services page",
  process: "process page",
  pricingPage: "pricing page",
  work: "portfolio",
  about: "about page",
  contact: "contact page",
};

function unauthorized() {
  return NextResponse.json({ error: "Not signed in." }, { status: 401 });
}

function commitMessage(before: SiteContent, after: SiteContent): string {
  const changed = (Object.keys(after) as (keyof SiteContent)[])
    .filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]))
    .map((key) => SECTION_LABELS[key] ?? key);
  return changed.length > 0
    ? `Site editor: update ${changed.join(", ")}`
    : "Site editor: save with no changes";
}

export async function GET() {
  if (!(await isAuthenticated())) return unauthorized();
  const { content, status } = await loadLiveContent();
  return NextResponse.json({ content, defaults: defaultContent, storage: status });
}

export async function PUT(request: Request) {
  if (!(await isAuthenticated())) return unauthorized();

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "Invalid request." }, { status: 415 });
  }
  const body = await request.text();
  if (body.length > MAX_BODY) {
    return NextResponse.json({ error: "That save is too large." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const problem = priceProblem(payload);
  if (problem) {
    return NextResponse.json({ error: `${problem} Nothing was saved.` }, { status: 400 });
  }

  const content = sanitizeContent(payload);

  // Read first: refuses the save when the store is unreachable, and gives the
  // before state for the commit message.
  const before = await loadLiveContent();
  if (!before.status.writable) {
    return NextResponse.json(
      {
        error: before.status.error ?? "Saving is unavailable right now. Nothing was changed.",
        storage: before.status,
      },
      { status: 503 },
    );
  }

  try {
    await writeOverrides(diffContent(content), commitMessage(before.content, content));
  } catch (error) {
    console.error("Failed to save site content:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not save. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    content,
    storage: before.status,
    publishing: before.status.publishesViaDeploy,
  });
}
