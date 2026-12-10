/**
 * ISABELLA VILLASEÑOR AI™ — Master Consolidated HTTP surface.
 * state: draft | engine-generated.
 *
 * Superficie de EVALUACIÓN. No hay endpoints de ejecución, despliegue,
 * publicación ni pago. Cada respuesta declara `production: false` y
 * `executionPerformed: false`. La aprobación humana se decide en el servidor con
 * un bearer administrativo verificado; el cuerpo HTTP nunca la concede.
 */
import type { Application, Request, Response } from 'express';
import type { FixedWindowRateLimiter } from '../security/rate-limit';
import type { LatamvAssessmentStore } from '../infinity/latamv-store';
import {
  describeInfinity,
  evaluateA2A,
  assessLatamv,
  LATAMV_CONTROLS,
  listLatamvPacks,
  LatamvInputError,
  evaluateConstitutional,
  generateDesignTokens,
  isDesignPalette,
  translate,
  selectLocale,
  evaluateA11y,
  inspectJurisdiction,
  modulatePrompt,
  isCognitiveLayers,
  generateProvenanceGenome,
  MetaCognitiveOrchestrator,
  planBuild,
  parseBuildFiles,
  runMediaOperation,
  runNativeSkill,
  SkillInputError,
  type BuildRuntime,
  type BuildTarget,
  type DomainAction,
  type EvolutionFabric,
  type EvolutionRequest,
  type IngestionDeclaration,
  type LearningOperation,
  type SecurityVectors,
} from '../infinity';

export const INFINITY_ROUTES_VERSION = '1.0.0' as const;

export interface InfinityRouteDeps {
  readonly app: Application;
  readonly evolution: EvolutionFabric;
  readonly enforceRateLimit: (
    req: Request,
    res: Response,
    limiter: FixedWindowRateLimiter,
    bucket: string
  ) => boolean;
  readonly rateLimiter: FixedWindowRateLimiter;
  /** Server-side check of the administrative bearer token. Never reads the body. */
  readonly isAdminAuthorized: (req: Request) => boolean;
  readonly latamvAssessmentStore?: LatamvAssessmentStore;
}

const DISCLAIMERS = [
  'Superficie de evaluación: no ejecuta, no despliega, no publica y no cobra.',
  'ALLOW constitucional no concede autoridad ni ejecuta: CROWN sigue siendo la autoridad.',
  '20× es una meta por capacidad específica, no un resultado medido.',
  'Los registros declaran `tested` solo con pruebas unitarias verdes; nada aquí es producción.',
] as const;

const MAX_ACTIONS = 50;

function bodyOf(req: Request): Record<string, unknown> {
  return typeof req.body === 'object' && req.body !== null && !Array.isArray(req.body)
    ? (req.body as Record<string, unknown>)
    : {};
}

function errorResponse(res: Response, error: unknown): void {
  if (error instanceof SkillInputError) {
    res.status(400).json({
      success: false,
      production: false,
      executionPerformed: false,
      error: error.code,
      message: error.message,
    });
    return;
  }
  res.status(400).json({
    success: false,
    production: false,
    executionPerformed: false,
    error: 'INVALID_REQUEST',
    message: error instanceof Error ? error.message : 'solicitud inválida',
  });
}

function isDomainAction(value: unknown): value is DomainAction {
  return (
    typeof value === 'string' &&
    [
      'create',
      'supplant',
      'fraud',
      'unauthorized_access',
      'evidence_destruction',
      'deploy',
      'payment',
      'ingest',
      'learn',
      'execute',
    ].includes(value)
  );
}

function readVectors(value: unknown): Partial<SecurityVectors> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }
  const record = value as Record<string, unknown>;
  return {
    identity: record.identity === true,
    authority: record.authority === true,
    policy: record.policy === true,
    evidence: record.evidence === true,
    safety: record.safety === true,
  };
}

export function registerInfinityRoutes(deps: InfinityRouteDeps): void {
  const { app } = deps;

  app.get('/api/v1/infinity', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-describe')) return;
    res.json({
      success: true,
      ...describeInfinity(),
      disclaimers: DISCLAIMERS,
    });
  });

  app.get('/api/v1/infinity/latamv', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-latamv-catalog')) return;
    res.json({
      success: true,
      version: INFINITY_ROUTES_VERSION,
      production: false,
      executionPerformed: false,
      controls: LATAMV_CONTROLS,
      packs: listLatamvPacks(),
    });
  });

  app.post('/api/v1/infinity/latamv/assess', async (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-latamv-assess')) return;
    if (!deps.isAdminAuthorized(req)) {
      res.status(401).json({ success: false, error: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    if (!deps.latamvAssessmentStore) {
      res.status(503).json({ success: false, error: 'LATAMV_STORAGE_UNAVAILABLE' });
      return;
    }
    try {
      const assessed = assessLatamv(bodyOf(req));
      const assessment = {
        ...assessed,
        claims: { ...assessed.claims, persistence: 'PERSISTED' as const },
      };
      const saved = await deps.latamvAssessmentStore.save(assessment);
      res.status(201).json({
        success: true,
        version: INFINITY_ROUTES_VERSION,
        ...assessment,
        storedAt: saved.created_at,
      });
    } catch (error) {
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? (error as { status?: unknown }).status
          : undefined;
      if (status === 409) {
        res.status(409).json({ success: false, error: 'ASSESSMENT_ID_EXISTS' });
        return;
      }
      if (error instanceof LatamvInputError) {
        res.status(400).json({
          success: false,
          production: false,
          executionPerformed: false,
          error: error.code,
          message: error.message,
        });
        return;
      }
      res.status(503).json({ success: false, error: 'LATAMV_STORAGE_UNAVAILABLE' });
    }
  });

  app.get('/api/v1/infinity/latamv/assessments', async (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-latamv-history')) return;
    if (!deps.isAdminAuthorized(req)) {
      res.status(401).json({ success: false, error: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    if (!deps.latamvAssessmentStore) {
      res.status(503).json({ success: false, error: 'LATAMV_STORAGE_UNAVAILABLE' });
      return;
    }
    const requestedLimit = Number(req.query.limit ?? 25);
    if (!Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 100) {
      res.status(400).json({ success: false, error: 'INVALID_LIMIT' });
      return;
    }
    try {
      const assessments = await deps.latamvAssessmentStore.list(requestedLimit);
      res.json({ success: true, count: assessments.length, assessments });
    } catch {
      res.status(503).json({ success: false, error: 'LATAMV_STORAGE_UNAVAILABLE' });
    }
  });

  app.get('/api/v1/infinity/latamv/assessments/:assessmentId', async (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-latamv-history-item')) return;
    if (!deps.isAdminAuthorized(req)) {
      res.status(401).json({ success: false, error: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    if (!deps.latamvAssessmentStore) {
      res.status(503).json({ success: false, error: 'LATAMV_STORAGE_UNAVAILABLE' });
      return;
    }
    try {
      const record = await deps.latamvAssessmentStore.get(req.params.assessmentId);
      if (!record) {
        res.status(404).json({ success: false, error: 'ASSESSMENT_NOT_FOUND' });
        return;
      }
      res.json({ success: true, record });
    } catch {
      res.status(503).json({ success: false, error: 'LATAMV_STORAGE_UNAVAILABLE' });
    }
  });

  app.post('/api/v1/infinity/constitution/evaluate', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-constitution')) return;
    const body = bodyOf(req);
    if (!isDomainAction(body.action)) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'INVALID_ACTION',
        message: 'action debe ser una acción constitucional reconocida',
      });
      return;
    }

    const approvalGranted = deps.isAdminAuthorized(req);
    const decision = evaluateConstitutional({
      action: body.action,
      vectors: readVectors(body.vectors),
      humanApproval: approvalGranted,
      license: typeof body.license === 'string' ? body.license : null,
      ...(typeof body.ingestion === 'object' && body.ingestion !== null
        ? { ingestion: body.ingestion as IngestionDeclaration }
        : {}),
      ...(typeof body.learning === 'object' &&
      body.learning !== null &&
      typeof (body.learning as Record<string, unknown>).operation === 'string'
        ? {
            learning: {
              operation: (body.learning as Record<string, unknown>).operation as LearningOperation,
              license:
                typeof (body.learning as Record<string, unknown>).license === 'string'
                  ? ((body.learning as Record<string, unknown>).license as string)
                  : null,
            },
          }
        : {}),
    });

    res.json({
      success: true,
      version: INFINITY_ROUTES_VERSION,
      production: false,
      executionPerformed: false,
      authorizationPerformed: false,
      approvalSource: approvalGranted ? 'verified-admin-token' : 'none',
      decision,
      disclaimers: DISCLAIMERS,
    });
  });

  app.post('/api/v1/infinity/skills/run', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-skills')) return;
    const body = bodyOf(req);
    if (typeof body.skillId !== 'string' || !body.skillId.trim()) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'SKILL_ID_REQUIRED',
        message: 'skillId es requerido',
      });
      return;
    }
    const input =
      typeof body.input === 'object' && body.input !== null && !Array.isArray(body.input)
        ? (body.input as Record<string, unknown>)
        : {};
    const context =
      typeof body.now === 'string' && Number.isFinite(Date.parse(body.now))
        ? { now: new Date(body.now).toISOString() }
        : {};
    const result = runNativeSkill(body.skillId.trim(), input, context);
    res.status(result.status === 'REJECTED' || result.status === 'FAILED' ? 400 : 200).json({
      success: result.ok,
      version: INFINITY_ROUTES_VERSION,
      production: false,
      ...result,
      disclaimers: DISCLAIMERS,
    });
  });

  app.post('/api/v1/infinity/design-tokens', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-design-tokens')) return;
    const body = bodyOf(req);
    const palette = typeof body.palette === 'string' ? body.palette : '';
    const mode = typeof body.mode === 'string' ? body.mode : 'light';
    if (!isDesignPalette(palette)) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'INVALID_PALETTE',
        message: 'palette debe ser una paleta soportada',
      });
      return;
    }
    const result = generateDesignTokens(palette, mode);
    res.json({
      success: true,
      version: INFINITY_ROUTES_VERSION,
      production: false,
      ...result,
      disclaimers: DISCLAIMERS,
    });
  });

  app.post('/api/v1/infinity/i18n/translate', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-i18n')) return;
    const body = bodyOf(req);
    const locale = typeof body.locale === 'string' ? body.locale : 'es-MX';
    const key = typeof body.key === 'string' ? body.key : '';
    if (!key.trim()) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'KEY_REQUIRED',
        message: 'key es requerido',
      });
      return;
    }
    const vars =
      typeof body.vars === 'object' && body.vars !== null && !Array.isArray(body.vars)
        ? (body.vars as Record<string, string | number>)
        : {};
    const text = translate(locale, key.trim(), vars);
    res.json({
      success: true,
      version: INFINITY_ROUTES_VERSION,
      production: false,
      executionPerformed: false,
      locale: selectLocale(locale),
      key: key.trim(),
      text,
      disclaimers: DISCLAIMERS,
    });
  });

  app.post('/api/v1/infinity/accessibility/evaluate', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-a11y')) return;
    const body = bodyOf(req);
    const declaration =
      typeof body.declaration === 'object' &&
      body.declaration !== null &&
      !Array.isArray(body.declaration)
        ? (body.declaration as Record<string, unknown>)
        : {};
    try {
      const result = evaluateA11y(declaration);
      res.json({
        success: true,
        version: INFINITY_ROUTES_VERSION,
        production: false,
        ...result,
        disclaimers: DISCLAIMERS,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'INVALID_DECLARATION',
        message: error instanceof Error ? error.message : 'declaración inválida',
      });
    }
  });

  app.post('/api/v1/infinity/jurisdiction/inspect', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-jurisdiction')) return;
    const body = bodyOf(req);
    const content = typeof body.content === 'string' ? body.content : '';
    const jurisdiction = typeof body.jurisdiction === 'string' ? body.jurisdiction : 'GLOBAL';
    const consentGranted = body.consentGranted === true;
    if (!content.trim()) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'CONTENT_REQUIRED',
        message: 'content es requerido',
      });
      return;
    }
    try {
      const result = inspectJurisdiction({
        content,
        jurisdiction: jurisdiction as 'EU' | 'US' | 'MX' | 'GLOBAL',
        consentGranted,
      });
      res.json({
        success: true,
        version: INFINITY_ROUTES_VERSION,
        production: false,
        ...result,
        disclaimers: DISCLAIMERS,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'INVALID_INPUT',
        message: error instanceof Error ? error.message : 'entrada inválida',
      });
    }
  });

  app.post('/api/v1/infinity/cognitive/modulate', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-cognitive')) return;
    const body = bodyOf(req);
    const prompt = typeof body.prompt === 'string' ? body.prompt : '';
    const layers =
      typeof body.layers === 'object' && body.layers !== null && !Array.isArray(body.layers)
        ? (body.layers as { logic: number; empathy: number; resonance: number })
        : null;
    if (!prompt.trim() || !layers || !isCognitiveLayers(layers)) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'INVALID_INPUT',
        message: 'prompt y layers válidos son requeridos',
      });
      return;
    }
    try {
      const result = modulatePrompt(prompt, layers);
      res.json({
        success: true,
        version: INFINITY_ROUTES_VERSION,
        production: false,
        ...result,
        disclaimers: DISCLAIMERS,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'INVALID_INPUT',
        message: error instanceof Error ? error.message : 'entrada inválida',
      });
    }
  });

  app.post('/api/v1/infinity/provenance/generate', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-provenance')) return;
    const body = bodyOf(req);
    const intent = typeof body.intent === 'string' ? body.intent : '';
    const context = typeof body.context === 'string' ? body.context : '';
    const model = typeof body.model === 'string' ? body.model : '';
    const authorDid = typeof body.authorDid === 'string' ? body.authorDid : '';
    const timestamp = typeof body.timestamp === 'string' ? body.timestamp : '';
    if (
      !intent.trim() ||
      !context.trim() ||
      !model.trim() ||
      !authorDid.trim() ||
      !timestamp.trim()
    ) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'INVALID_INPUT',
        message: 'intent, context, model, authorDid y timestamp son requeridos',
      });
      return;
    }
    const result = generateProvenanceGenome({ intent, context, model, authorDid, timestamp });
    res.json({
      success: true,
      version: INFINITY_ROUTES_VERSION,
      production: false,
      ...result,
      disclaimers: DISCLAIMERS,
    });
  });

  app.post('/api/v1/infinity/orchestrate', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-orchestrate')) return;
    const body = bodyOf(req);
    const intent = typeof body.intent === 'string' ? body.intent : '';
    const context = typeof body.context === 'string' ? body.context : '';
    const model = typeof body.model === 'string' ? body.model : '';
    const authorDid = typeof body.authorDid === 'string' ? body.authorDid : '';
    const jurisdiction = typeof body.jurisdiction === 'string' ? body.jurisdiction : 'GLOBAL';
    const timestamp = typeof body.timestamp === 'string' ? body.timestamp : '';
    const layers =
      typeof body.layers === 'object' && body.layers !== null && !Array.isArray(body.layers)
        ? (body.layers as { logic: number; empathy: number; resonance: number })
        : null;
    if (
      !intent.trim() ||
      !context.trim() ||
      !model.trim() ||
      !authorDid.trim() ||
      !timestamp.trim() ||
      !layers
    ) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'INVALID_INPUT',
        message: 'intent, context, model, authorDid, timestamp y layers son requeridos',
      });
      return;
    }
    try {
      const orch = new MetaCognitiveOrchestrator();
      const modulatedPrompt = orch['lcm'].modulate(intent, layers);
      const tjgResult = orch['tjg'].inspect({
        content: context,
        jurisdiction: jurisdiction as 'EU' | 'US' | 'MX' | 'GLOBAL',
      });
      const tpgHash = orch['tpg'].generate({ intent, context, model, authorDid, timestamp });
      if (!tjgResult.allowed) {
        res.json({
          success: true,
          version: INFINITY_ROUTES_VERSION,
          production: false,
          executionPerformed: false,
          status: 'blocked_pii',
          tpg: tpgHash,
          sanitizedContext: tjgResult.sanitized,
          modulatedPrompt,
          result: { error: 'PII detected, blocked' },
          disclaimers: DISCLAIMERS,
        });
        return;
      }
      res.json({
        success: true,
        version: INFINITY_ROUTES_VERSION,
        production: false,
        executionPerformed: false,
        status: 'ready_to_execute',
        tpg: tpgHash,
        sanitizedContext: tjgResult.sanitized,
        modulatedPrompt,
        note: 'Pipeline listo; la ejecución la realiza el llamador con executeFn.',
        disclaimers: DISCLAIMERS,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'INVALID_INPUT',
        message: error instanceof Error ? error.message : 'entrada inválida',
      });
    }
  });

  app.post('/api/v1/infinity/media/evaluate', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-media')) return;
    const body = bodyOf(req);
    if (typeof body.operation !== 'string' || !body.operation.trim()) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'OPERATION_REQUIRED',
        message: 'operation es requerida',
      });
      return;
    }
    const input =
      typeof body.input === 'object' && body.input !== null && !Array.isArray(body.input)
        ? (body.input as Record<string, unknown>)
        : {};
    const result = runMediaOperation(body.operation.trim(), input);
    res.status(result.ok ? 200 : 400).json({
      success: result.ok,
      version: INFINITY_ROUTES_VERSION,
      production: false,
      ...result,
      executionPerformed: false,
      disclaimers: DISCLAIMERS,
    });
  });

  app.post('/api/v1/infinity/build/plan', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-build')) return;
    const body = bodyOf(req);
    try {
      const files = parseBuildFiles(body.files);
      const approvalGranted = deps.isAdminAuthorized(req);
      const plan = planBuild({
        workspaceId: typeof body.workspaceId === 'string' ? body.workspaceId : '',
        projectName: typeof body.projectName === 'string' ? body.projectName : '',
        runtime: body.runtime as BuildRuntime,
        target: body.target as BuildTarget,
        files,
        ...(Array.isArray(body.commands)
          ? {
              commands: body.commands.filter(
                (command): command is string => typeof command === 'string'
              ),
            }
          : {}),
        approvalGranted,
      });
      res.json({
        success: plan.status === 'PLANNED',
        version: INFINITY_ROUTES_VERSION,
        ...plan,
        disclaimers: DISCLAIMERS,
      });
    } catch (error) {
      errorResponse(res, error);
    }
  });

  app.post('/api/v1/infinity/evolution/evolve', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-evolution')) return;
    const body = bodyOf(req);
    try {
      const population = Array.isArray(body.population) ? body.population : [];
      if (population.length > MAX_ACTIONS) {
        res.status(400).json({
          success: false,
          production: false,
          executionPerformed: false,
          error: 'LIMIT_EXCEEDED',
          message: `population excede ${MAX_ACTIONS}`,
        });
        return;
      }
      const request: EvolutionRequest = {
        population: population as EvolutionRequest['population'],
        ...(typeof body.generations === 'number' ? { generations: body.generations } : {}),
        ...(typeof body.populationSize === 'number' ? { populationSize: body.populationSize } : {}),
        ...(typeof body.mutationRate === 'number' ? { mutationRate: body.mutationRate } : {}),
        ...(typeof body.selectionPressure === 'number'
          ? { selectionPressure: body.selectionPressure }
          : {}),
        ...(typeof body.seed === 'string' ? { seed: body.seed } : {}),
        ...(typeof body.now === 'string' && Number.isFinite(Date.parse(body.now))
          ? { now: new Date(body.now).toISOString() }
          : {}),
      };
      const result = deps.evolution.evolve(request);
      res.json({
        success: true,
        version: INFINITY_ROUTES_VERSION,
        production: false,
        ...result,
        disclaimers: DISCLAIMERS,
      });
    } catch (error) {
      errorResponse(res, error);
    }
  });

  app.post('/api/v1/infinity/a2a/evaluate', (req, res) => {
    if (!deps.enforceRateLimit(req, res, deps.rateLimiter, 'infinity-a2a')) return;
    const body = bodyOf(req);
    if (typeof body.verb !== 'string' || !body.verb.trim()) {
      res.status(400).json({
        success: false,
        production: false,
        executionPerformed: false,
        error: 'VERB_REQUIRED',
        message: 'verb es requerido',
      });
      return;
    }
    const approvalGranted = deps.isAdminAuthorized(req);
    const evaluation = evaluateA2A(body.verb.trim(), approvalGranted);
    res.json({
      success: evaluation.verdict !== 'DENY',
      version: INFINITY_ROUTES_VERSION,
      production: false,
      executionPerformed: false,
      approvalSource: approvalGranted ? 'verified-admin-token' : 'none',
      evaluation,
      disclaimers: DISCLAIMERS,
    });
  });
}
