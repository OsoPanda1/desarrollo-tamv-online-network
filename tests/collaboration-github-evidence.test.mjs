import test from "node:test"
import assert from "node:assert/strict"
import {
  classifyDatabaseMigration,
  fetchGithubPullRequestSnapshot,
  GITHUB_EVIDENCE_VERSION,
  GITHUB_MAX_FILE_BYTES,
  GITHUB_MAX_FILES,
  GithubEvidenceError,
  hashGithubDiff,
} from "../lib/collaboration/github-evidence.ts"

const HEAD_SHA = "a".repeat(40)
const BASE_SHA = "b".repeat(40)
const TOKEN = "not-a-real-github-token"

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  })
}

function pullRequestPayload(overrides = {}) {
  return {
    state: "open",
    merged: false,
    user: { login: "external-dev" },
    head: { sha: HEAD_SHA },
    base: { sha: BASE_SHA },
    ...overrides,
  }
}

function changedFile({ path = "src/example.ts", status = "added", sha = "c".repeat(40), previousPath } = {}) {
  return {
    filename: path,
    status,
    sha,
    ...(previousPath ? { previous_filename: previousPath } : {}),
  }
}

function blobPayload(content, sha = "c".repeat(40)) {
  const bytes = Buffer.from(content, "utf8")
  return {
    sha,
    encoding: "base64",
    size: bytes.byteLength,
    content: bytes.toString("base64"),
  }
}

function mockGithub({ files, blobs = new Map(), pullRequest = pullRequestPayload(), onCall } = {}) {
  const calls = []
  const fetchImpl = async (url, init) => {
    calls.push({ url, init })
    onCall?.(url, init)
    const parsed = new URL(url)
    if (parsed.pathname === "/repos/tamv/staging/pulls/42/files") {
      const page = Number(parsed.searchParams.get("page") ?? 1)
      const start = (page - 1) * 100
      return jsonResponse(files.slice(start, start + 100))
    }
    if (parsed.pathname === "/repos/tamv/staging/pulls/42") return jsonResponse(pullRequest)
    const blobMatch = /^\/repos\/tamv\/staging\/git\/blobs\/([a-f0-9]{40})$/u.exec(parsed.pathname)
    if (blobMatch) {
      const blob = blobs.get(blobMatch[1])
      if (!blob) return jsonResponse({ message: "Not Found" }, 404)
      return jsonResponse(blob)
    }
    return jsonResponse({ message: "Not Found" }, 404)
  }
  return { fetchImpl, calls }
}

function expectsCode(code) {
  return (error) => error instanceof GithubEvidenceError && error.code === code
}

test("obtiene un snapshot real de PR con metadatos, blob y hash de diff determinista", async () => {
  const content = "export const value = 1\n"
  const blobSha = "c".repeat(40)
  const github = mockGithub({
    files: [changedFile({ sha: blobSha })],
    blobs: new Map([[blobSha, blobPayload(content, blobSha)]]),
  })

  const snapshot = await fetchGithubPullRequestSnapshot({
    repository: "tamv/staging",
    number: 42,
    token: TOKEN,
    fetchImpl: github.fetchImpl,
  })

  assert.equal(snapshot.repository, "tamv/staging")
  assert.equal(snapshot.number, 42)
  assert.equal(snapshot.headSha, HEAD_SHA)
  assert.equal(snapshot.baseSha, BASE_SHA)
  assert.equal(snapshot.authorLogin, "external-dev")
  assert.equal(snapshot.state, "open")
  assert.equal(snapshot.merged, false)
  assert.equal(snapshot.evidenceVersion, GITHUB_EVIDENCE_VERSION)
  assert.equal(snapshot.files.length, 1)
  assert.equal(snapshot.files[0].content, content)
  assert.equal(snapshot.files[0].blobSha, blobSha)
  assert.match(snapshot.files[0].contentSha256, /^[a-f0-9]{64}$/u)
  assert.match(snapshot.diffSha256, /^[a-f0-9]{64}$/u)
  assert.equal(snapshot.diffSha256, hashGithubDiff(snapshot.files))
  assert.equal(github.calls[0].init.headers.Authorization, `Bearer ${TOKEN}`)
  assert.equal(github.calls[0].init.cache, "no-store")
})

test("acepta head y base opcionales y rechaza incoherencias con el snapshot", async () => {
  const github = mockGithub({ files: [changedFile({ status: "removed" })] })
  const accepted = await fetchGithubPullRequestSnapshot({
    repository: "tamv/staging",
    number: 42,
    headSha: HEAD_SHA.toUpperCase(),
    baseSha: BASE_SHA.toUpperCase(),
    token: TOKEN,
    fetchImpl: github.fetchImpl,
  })
  assert.equal(accepted.headSha, HEAD_SHA)

  await assert.rejects(
    fetchGithubPullRequestSnapshot({
      repository: "tamv/staging",
      number: 42,
      headSha: "d".repeat(40),
      token: TOKEN,
      fetchImpl: github.fetchImpl,
    }),
    expectsCode("head_sha_mismatch"),
  )
  await assert.rejects(
    fetchGithubPullRequestSnapshot({
      repository: "tamv/staging",
      number: 42,
      baseSha: "d".repeat(40),
      token: TOKEN,
      fetchImpl: github.fetchImpl,
    }),
    expectsCode("base_sha_mismatch"),
  )
})

test("pagina más de 100 archivos sin truncar la evidencia", async () => {
  const files = Array.from({ length: 101 }, (_, index) => changedFile({
    path: `src/file-${index}.ts`,
    status: "removed",
    sha: index.toString(16).padStart(40, "0"),
  }))
  const github = mockGithub({ files })
  const snapshot = await fetchGithubPullRequestSnapshot({
    repository: "tamv/staging",
    number: 42,
    token: TOKEN,
    fetchImpl: github.fetchImpl,
  })

  assert.equal(snapshot.files.length, 101)
  const filePages = github.calls
    .map((call) => new URL(call.url))
    .filter((url) => url.pathname.endsWith("/files"))
    .map((url) => Number(url.searchParams.get("page")))
  assert.deepEqual(filePages, [1, 2])
})

test("acepta exactamente 200 archivos y rechaza 201", async () => {
  const makeFiles = (count) => Array.from({ length: count }, (_, index) => changedFile({
    path: `src/file-${index}.ts`,
    status: "removed",
    sha: index.toString(16).padStart(40, "0"),
  }))
  const atLimit = mockGithub({ files: makeFiles(GITHUB_MAX_FILES) })
  const snapshot = await fetchGithubPullRequestSnapshot({
    repository: "tamv/staging",
    number: 42,
    token: TOKEN,
    fetchImpl: atLimit.fetchImpl,
  })
  assert.equal(snapshot.files.length, GITHUB_MAX_FILES)
  const filePages = atLimit.calls
    .map((call) => new URL(call.url))
    .filter((url) => url.pathname.endsWith("/files"))
    .map((url) => Number(url.searchParams.get("page")))
  assert.deepEqual(filePages, [1, 2, 3])

  const overLimit = mockGithub({ files: makeFiles(GITHUB_MAX_FILES + 1) })
  await assert.rejects(
    fetchGithubPullRequestSnapshot({
      repository: "tamv/staging",
      number: 42,
      token: TOKEN,
      fetchImpl: overLimit.fetchImpl,
    }),
    expectsCode("file_limit_exceeded"),
  )
})

test("acepta blobs vacíos y rechaza SHA, base64, tamaño y contenido binario inválidos", async () => {
  const emptySha = "c".repeat(40)
  const empty = mockGithub({
    files: [changedFile({ sha: emptySha })],
    blobs: new Map([[emptySha, blobPayload("", emptySha)]]),
  })
  const emptySnapshot = await fetchGithubPullRequestSnapshot({
    repository: "tamv/staging",
    number: 42,
    token: TOKEN,
    fetchImpl: empty.fetchImpl,
  })
  assert.equal(emptySnapshot.files[0].content, "")

  const invalidCases = [
    {
      code: "blob_sha_mismatch",
      blob: { ...blobPayload("ok", emptySha), sha: "d".repeat(40) },
    },
    {
      code: "invalid_base64",
      blob: { sha: emptySha, encoding: "base64", size: 3, content: "!!!!" },
    },
    {
      code: "blob_too_large",
      blob: { sha: emptySha, encoding: "base64", size: GITHUB_MAX_FILE_BYTES + 1, content: "" },
    },
    {
      code: "unsupported_binary",
      blob: { sha: emptySha, encoding: "base64", size: 1, content: "/w==" },
    },
    {
      code: "unsupported_binary",
      blob: { sha: emptySha, encoding: "base64", size: 1, content: "AA==" },
    },
  ]
  for (const { code, blob } of invalidCases) {
    const github = mockGithub({
      files: [changedFile({ sha: emptySha })],
      blobs: new Map([[emptySha, blob]]),
    })
    await assert.rejects(
      fetchGithubPullRequestSnapshot({
        repository: "tamv/staging",
        number: 42,
        token: TOKEN,
        fetchImpl: github.fetchImpl,
      }),
      expectsCode(code),
    )
  }
})

test("rechaza rutas duplicadas y respuestas de archivo malformadas", async () => {
  const duplicate = mockGithub({
    files: [changedFile(), changedFile()],
    blobs: new Map([["c".repeat(40), blobPayload("ok")]]),
  })
  await assert.rejects(
    fetchGithubPullRequestSnapshot({
      repository: "tamv/staging",
      number: 42,
      token: TOKEN,
      fetchImpl: duplicate.fetchImpl,
    }),
    expectsCode("invalid_file"),
  )

  const malformed = mockGithub({ files: [{ filename: "../escape.ts", status: "added", sha: "c".repeat(40) }] })
  await assert.rejects(
    fetchGithubPullRequestSnapshot({
      repository: "tamv/staging",
      number: 42,
      token: TOKEN,
      fetchImpl: malformed.fetchImpl,
    }),
    expectsCode("invalid_file"),
  )
})

test("calcula el mismo hash sin importar el orden de entrada", () => {
  const makeFile = (path, contentSha256) => ({
    path,
    previousPath: null,
    status: "modified",
    blobSha: "c".repeat(40),
    contentSha256,
    content: "",
  })
  const files = [makeFile("src/b.ts", "2".repeat(64)), makeFile("src/a.ts", "1".repeat(64))]
  assert.equal(hashGithubDiff(files), hashGithubDiff([...files].reverse()))
})

test("clasifica migraciones por ruta previa, esquema y DDL sin confiar en el proponente", () => {
  const makeFile = (path, content = "", previousPath = null) => ({
    path,
    previousPath,
    status: previousPath ? "renamed" : "modified",
    blobSha: "c".repeat(40),
    contentSha256: "d".repeat(64),
    content,
  })
  assert.deepEqual(classifyDatabaseMigration([]), {
    classification: "unknown",
    required: true,
    reason: "diff_sin_archivos",
  })
  assert.equal(classifyDatabaseMigration([makeFile("src/app.ts", "export const value = 1")]).required, false)
  assert.equal(classifyDatabaseMigration([makeFile("src/app.ts", "CREATE UNIQUE INDEX idx ON users (id)")]).required, true)
  assert.equal(classifyDatabaseMigration([makeFile("src/app.ts", "CREATE OR REPLACE FUNCTION f() RETURNS void AS $$ $$ LANGUAGE SQL")]).required, true)
  assert.equal(classifyDatabaseMigration([makeFile("db/schema.ts")]).required, true)
  assert.equal(classifyDatabaseMigration([makeFile("src/renamed.ts", "", "migrations/001.sql")]).required, true)
})
