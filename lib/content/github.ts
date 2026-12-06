import "server-only";

/**
 * Thin wrapper over the GitHub contents API.
 *
 * Owner edits are committed straight into the repo, which is what makes them
 * durable: the content file ships inside every build, so serving the site costs
 * no storage reads at all. A commit also triggers Vercel's git deploy, which is
 * how a save reaches visitors.
 */

const API = "https://api.github.com";

export interface GitHubConfig {
  token: string;
  repo: string;
  branch: string;
}

export function githubConfig(): GitHubConfig | null {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_CONTENT_REPO;
  if (!token || !repo) return null;
  return {
    token,
    repo,
    branch: process.env.GITHUB_CONTENT_BRANCH || "main",
  };
}

async function request(
  config: GitHubConfig,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  return fetch(`${API}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "zag-site-editor",
      ...init.headers,
    },
  });
}

/** Turns a failed response into a message worth showing an owner. */
async function describe(response: Response, action: string): Promise<string> {
  if (response.status === 401) {
    return "The GitHub token is invalid or expired.";
  }
  if (response.status === 403) {
    return "The GitHub token is not allowed to write to this repository.";
  }
  if (response.status === 404) {
    return "The GitHub repository or branch could not be found.";
  }
  let detail = "";
  try {
    const body = (await response.json()) as { message?: string };
    detail = body.message ? ` (${body.message})` : "";
  } catch {
    detail = "";
  }
  return `Could not ${action} on GitHub: ${response.status}${detail}`;
}

export interface RepoFile {
  text: string;
  sha: string;
}

/** Returns null when the file does not exist yet, which is a valid state. */
export async function readRepoFile(
  config: GitHubConfig,
  path: string
): Promise<RepoFile | null> {
  const response = await request(
    config,
    `/repos/${config.repo}/contents/${encodeURI(path)}?ref=${encodeURIComponent(
      config.branch
    )}`
  );

  if (response.status === 404) return null;
  if (!response.ok) throw new Error(await describe(response, "read the file"));

  const body = (await response.json()) as { content?: string; sha: string };
  const text = Buffer.from(body.content ?? "", "base64").toString("utf8");
  return { text, sha: body.sha };
}

export async function commitRepoFile(
  config: GitHubConfig,
  path: string,
  content: string | Buffer,
  message: string
): Promise<void> {
  const encoded = Buffer.isBuffer(content)
    ? content.toString("base64")
    : Buffer.from(content, "utf8").toString("base64");

  const send = async (sha: string | undefined) =>
    request(config, `/repos/${config.repo}/contents/${encodeURI(path)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        content: encoded,
        branch: config.branch,
        ...(sha ? { sha } : {}),
      }),
    });

  const existing = await readRepoFile(config, path);
  let response = await send(existing?.sha);

  // A 409 or 422 means the blob pointer we sent was stale. That happens both
  // when GitHub simply raced us on an unchanged file and when somebody actually
  // saved in between. Re-reading and writing anyway would silently throw their
  // work away, so only retry when the file itself has not moved.
  if (response.status === 409 || response.status === 422) {
    const latest = await readRepoFile(config, path);
    if (latest?.sha && latest.sha !== existing?.sha) {
      throw new Error(
        "Someone else saved changes while this page was open. Reload the editor to pick up their version, then make your edit again."
      );
    }
    response = await send(latest?.sha);
  }

  if (!response.ok) throw new Error(await describe(response, "save the file"));
}

/** Null when the repo is reachable and writable, otherwise the reason why. */
export async function checkRepoAccess(
  config: GitHubConfig
): Promise<string | null> {
  let response: Response;
  try {
    response = await request(config, `/repos/${config.repo}`);
  } catch {
    return "Could not reach GitHub.";
  }

  if (!response.ok) return describe(response, "reach the repository");

  const body = (await response.json()) as {
    permissions?: { push?: boolean };
  };
  if (body.permissions && !body.permissions.push) {
    return "The GitHub token can read this repository but not write to it.";
  }
  return null;
}
