import "server-only";

import bundledOverrides from "@/content/site-content.json";
import { checkRepoAccess, commitRepoFile, githubConfig, readRepoFile } from "./github";
import { mergeContent } from "./merge";
import { sanitizeContent } from "./sanitize";
import type { ContentOverrides, SiteContent, StorageStatus } from "./types";

/**
 * Edits made in /configuration live in this file, committed to the repo.
 *
 * Public pages read the copy bundled at build time, so rendering the site
 * touches no storage service. Saving commits a new version of the file, and
 * the deploy that commit triggers is what puts the change in front of
 * visitors. Same approach as the 9 Lives Tavern site.
 */
export const CONTENT_FILE = "content/site-content.json";

export type { StorageStatus };

function runningOnVercel(): boolean {
  return process.env.VERCEL === "1";
}

async function diskPath(): Promise<string> {
  const path = await import("node:path");
  return path.join(process.cwd(), CONTENT_FILE);
}

async function readFromDisk(): Promise<unknown> {
  const fs = await import("node:fs/promises");
  let raw: string;
  try {
    raw = await fs.readFile(await diskPath(), "utf8");
  } catch {
    return null;
  }
  return raw.trim() ? JSON.parse(raw) : null;
}

async function writeToDisk(overrides: ContentOverrides): Promise<void> {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const { randomUUID } = await import("node:crypto");
  const file = await diskPath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  const pending = `${file}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(pending, `${JSON.stringify(overrides, null, 2)}\n`, "utf8");
    await fs.rename(pending, file);
  } finally {
    await fs.rm(pending, { force: true });
  }
}

/**
 * Content for public pages. Local development reads the file on disk so a
 * save shows up on refresh; deployed pages use the copy bundled with their
 * release.
 */
export async function loadContent(): Promise<SiteContent> {
  const localPreview =
    process.env.NODE_ENV === "development" && !runningOnVercel() && !githubConfig();
  const overrides = localPreview ? await readFromDisk() : bundledOverrides;
  return sanitizeContent(mergeContent(overrides));
}

/**
 * The content the editor shows, read live from the store. Deliberately does
 * not fall back to defaults on failure: an outage must never look like
 * "nothing has been edited yet", or a save could overwrite real content.
 */
export async function loadLiveContent(): Promise<{ content: SiteContent; status: StorageStatus }> {
  const config = githubConfig();

  if (!config) {
    const onVercel = runningOnVercel();
    return {
      content: sanitizeContent(mergeContent(await readFromDisk())),
      status: {
        mode: "disk",
        writable: !onVercel,
        error: onVercel
          ? "Publishing is not configured, so changes cannot be saved. Set GITHUB_TOKEN and GITHUB_CONTENT_REPO on the Vercel project."
          : null,
        publishesViaDeploy: false,
      },
    };
  }

  try {
    const file = await readRepoFile(config, CONTENT_FILE);
    const overrides: unknown = file?.text.trim() ? JSON.parse(file.text) : null;
    return {
      content: sanitizeContent(mergeContent(overrides)),
      status: { mode: "github", writable: true, error: null, publishesViaDeploy: true },
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Could not reach GitHub.";
    console.error("Failed to read live site content:", error);
    return {
      content: await loadContent(),
      status: {
        mode: "github",
        writable: false,
        error: `${reason} Saving is turned off until this is fixed.`,
        publishesViaDeploy: true,
      },
    };
  }
}

export async function checkStorage(): Promise<StorageStatus> {
  const config = githubConfig();
  if (!config) return (await loadLiveContent()).status;
  const error = await checkRepoAccess(config);
  return { mode: "github", writable: error === null, error, publishesViaDeploy: true };
}

export async function writeOverrides(overrides: ContentOverrides, message: string): Promise<void> {
  const config = githubConfig();
  if (!config) {
    if (runningOnVercel()) {
      throw new Error("Publishing is not configured for this deployment, so the change was not saved.");
    }
    await writeToDisk(overrides);
    return;
  }
  await commitRepoFile(config, CONTENT_FILE, `${JSON.stringify(overrides, null, 2)}\n`, message);
}
