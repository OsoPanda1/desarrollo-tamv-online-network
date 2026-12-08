// Implementación de EngineStore sobre PostgreSQL (tablas evo_*, migración 0025).
import { MAX_ATTEMPTS, nextRunAfter, type EngineFlags, type EngineStore, type Job } from "./cycle.ts";
import type { RepoMeta } from "./github.ts";
import type { Decision, RepoScan, SlotDefinition } from "./select.ts";
import type { Scores, Signals, SlotId } from "./signals.ts";

export type Query = <T = Record<string, unknown>>(
  text: string,
  params?: unknown[],
) => Promise<{ rows: T[] }>;

const LEASE_INTERVAL = "10 minutes";

export function createPgEngineStore(query: Query): EngineStore {
  return {
    async flags() {
      const { rows } = await query<{ key: string; value: unknown }>(
        "select key, value from evo_flags where key in ('engine_enabled','dry_run','max_absorb_per_cycle')",
      );
      const map = new Map(rows.map((r) => [r.key, r.value]));
      const out: EngineFlags = {
        engine_enabled: map.get("engine_enabled") !== false,
        // Seguridad por defecto: si falta la bandera, se mantiene en dry-run.
        dry_run: map.get("dry_run") !== false,
        max_absorb_per_cycle: Number(map.get("max_absorb_per_cycle") ?? 3),
      };
      return out;
    },

    async enqueueScan(repo) {
      await query(
        `insert into evo_jobs (kind, payload)
         select 'scan', jsonb_build_object('repo', $1::text)
         where not exists (
           select 1 from evo_jobs
           where kind = 'scan' and status in ('queued','running')
             and payload->>'repo' = $1::text
         )`,
        [repo],
      );
    },

    async enqueueDiscover() {
      await query("insert into evo_jobs (kind, payload) values ('discover', '{}'::jsonb)");
    },

    async claimJobs(limit) {
      // Arrendamiento: el trabajo queda reservado LEASE_INTERVAL; si el proceso muere,
      // vuelve a ser elegible cuando vence.
      const { rows } = await query<{ id: string; kind: "discover" | "scan"; payload: { repo?: string }; attempts: number }>(
        `update evo_jobs set status = 'running', attempts = attempts + 1,
           run_after = now() + interval '${LEASE_INTERVAL}'
         where id in (
           select id from evo_jobs
           where (status = 'queued' or status = 'running') and run_after <= now()
             and attempts < $2
           order by run_after
           limit $1
           for update skip locked
         )
         returning id, kind, payload, attempts`,
        [limit, MAX_ATTEMPTS],
      );
      return rows as Job[];
    },

    async finishJob(job, error) {
      if (error === null) {
        await query("update evo_jobs set status = 'done', last_error = null where id = $1", [job.id]);
        return;
      }
      const failed = job.attempts >= MAX_ATTEMPTS;
      await query(
        `update evo_jobs set status = $2, last_error = $3, run_after = $4 where id = $1`,
        [
          job.id,
          failed ? "failed" : "queued",
          error.slice(0, 500),
          failed ? new Date().toISOString() : nextRunAfter(job.attempts, Date.now()),
        ],
      );
      await query(
        "insert into evo_audit_log (actor, event, detail) values ('cron', 'job_error', $1::jsonb)",
        [JSON.stringify({ job: job.id, kind: job.kind, attempts: job.attempts, error: error.slice(0, 300) })],
      );
    },

    async lastScanSha(repoId) {
      const { rows } = await query<{ last_scan_sha: string | null }>(
        "select last_scan_sha from evo_repos where id = $1",
        [repoId],
      );
      return rows[0]?.last_scan_sha ?? null;
    },

    async saveScan({ repo, sha, signals, scores }: { repo: RepoMeta; sha: string; signals: Signals; scores: Scores }) {
      await query(
        `insert into evo_repos (id, name, default_branch, pushed_at, language, last_scan_sha, updated_at)
         values ($1, $2, $3, $4, $5, $6, now())
         on conflict (id) do update set name = excluded.name, default_branch = excluded.default_branch,
           pushed_at = excluded.pushed_at, language = excluded.language,
           last_scan_sha = excluded.last_scan_sha, updated_at = now()`,
        [repo.id, repo.name, repo.default_branch, repo.pushed_at, repo.language, sha],
      );
      await query(
        `insert into evo_scans (repo_id, commit_sha, signals, scores)
         values ($1, $2, $3::jsonb, $4::jsonb)
         on conflict (repo_id, commit_sha) do nothing`,
        [repo.id, sha, JSON.stringify(signals), JSON.stringify(scores)],
      );
    },

    async latestScans() {
      const { rows } = await query<{ name: string; pushed_at: string | null; signals: Signals; scores: Scores }>(
        `select distinct on (r.id) r.name, r.pushed_at, s.signals, s.scores
         from evo_scans s join evo_repos r on r.id = s.repo_id
         order by r.id, s.created_at desc`,
      );
      return rows.map<RepoScan>((r) => ({
        repo: r.name,
        pushed_at: r.pushed_at,
        signals: r.signals,
        scores: r.scores,
      }));
    },

    async slots() {
      const { rows } = await query<{
        slot: SlotId;
        weights: Record<string, number>;
        min_delta: string | number;
        requires_review: boolean;
      }>("select slot, weights, min_delta, requires_review from evo_capabilities order by slot");
      return rows.map<SlotDefinition>((r) => ({
        slot: r.slot,
        weights: r.weights,
        min_delta: Number(r.min_delta),
        requires_review: r.requires_review,
      }));
    },

    async saveDecisions(cycleId, decisions: Decision[], dryRun) {
      for (const d of decisions) {
        await query(
          `insert into evo_decisions (cycle_id, slot, candidate_repo, action, reason, score_before, score_after, dry_run)
           values ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [cycleId, d.slot, d.candidate_repo, d.action, d.reason, d.score_before, d.score_after, dryRun],
        );
      }
    },

    async audit(actor, event, detail) {
      await query(
        "insert into evo_audit_log (actor, event, detail) values ($1, $2, $3::jsonb)",
        [actor, event, JSON.stringify(detail)],
      );
    },
  };
}

export async function enqueueWebhookScan(query: Query, repo: string, sha: string): Promise<void> {
  await query(
    `insert into evo_audit_log (actor, event, detail) values ('webhook', 'push_received', $1::jsonb)`,
    [JSON.stringify({ repo, sha })],
  );
  await createPgEngineStore(query).enqueueScan(repo);
}
