// Cliente mínimo de la API REST de GitHub, solo lectura. Sin dependencias externas.
const API = "https://api.github.com";

export interface RepoMeta {
  id: number;
  name: string;
  default_branch: string;
  pushed_at: string | null;
  language: string | null;
  archived: boolean;
  fork: boolean;
}

export interface GitHubReader {
  listOwnRepos(): Promise<RepoMeta[]>;
  getRepo(name: string): Promise<RepoMeta>;
  getBranchSha(name: string, branch: string): Promise<string>;
  getTreePaths(name: string, sha: string): Promise<{ paths: string[]; truncated: boolean }>;
  getPackageJson(name: string, sha: string): Promise<Record<string, unknown> | null>;
}

export function createGitHubReader(opts: { token: string; owner: string; fetchImpl?: typeof fetch }): GitHubReader {
  const f = opts.fetchImpl ?? fetch;
  const headers = {
    accept: "application/vnd.github+json",
    authorization: `Bearer ${opts.token}`,
    "x-github-api-version": "2022-11-28",
    "user-agent": "tamv-evolution-engine",
  };

  async function get<T>(path: string): Promise<T> {
    const res = await f(`${API}${path}`, { headers });
    if (!res.ok) throw new Error(`GitHub ${res.status} en ${path.split("?")[0]}`);
    return (await res.json()) as T;
  }

  return {
    async listOwnRepos() {
      const out: RepoMeta[] = [];
      for (let page = 1; page <= 10; page += 1) {
        const batch = await get<RepoMeta[]>(
          `/user/repos?affiliation=owner&per_page=100&page=${page}`,
        );
        out.push(...batch);
        if (batch.length < 100) break;
      }
      return out.filter((r) => !r.archived && !r.fork);
    },
    getRepo(name) {
      return get<RepoMeta>(`/repos/${opts.owner}/${name}`);
    },
    async getBranchSha(name, branch) {
      const b = await get<{ commit: { sha: string } }>(
        `/repos/${opts.owner}/${name}/branches/${encodeURIComponent(branch)}`,
      );
      return b.commit.sha;
    },
    async getTreePaths(name, sha) {
      const t = await get<{ tree: { path: string; type: string }[]; truncated: boolean }>(
        `/repos/${opts.owner}/${name}/git/trees/${sha}?recursive=1`,
      );
      return {
        paths: t.tree.filter((e) => e.type === "blob").map((e) => e.path),
        truncated: t.truncated,
      };
    },
    async getPackageJson(name, sha) {
      try {
        const file = await get<{ content?: string; encoding?: string }>(
          `/repos/${opts.owner}/${name}/contents/package.json?ref=${sha}`,
        );
        if (!file.content || file.encoding !== "base64") return null;
        const text = Buffer.from(file.content, "base64").toString("utf8");
        return JSON.parse(text) as Record<string, unknown>;
      } catch {
        return null;
      }
    },
  };
}
