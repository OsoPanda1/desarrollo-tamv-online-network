/**
 * Kernel avanzado de Isabella.
 *
 * Cinco funciones acotadas y deterministas sobre telemetría y grafos. No
 * afirman conciencia, mesh real ni computación cuántica: transforman datos en
 * decisiones operativas explícitas.
 */
import { clamp, round } from "./text.ts";
import type {
  AestheticOutput,
  AntifragileOutput,
  HostilityEvent,
  MeshNode,
  MeshOutput,
  NodeTelemetry,
  ResonanceOutput,
  TimeUpOutput,
  TimeUpSnapshot,
  WorkflowNode,
  WorkflowPlan,
} from "./types.ts";

export function resonance(nodes: NodeTelemetry[]): ResonanceOutput {
  if (nodes.length === 0) {
    return { state: "critical", frictionZones: [], redirectPlan: [], observedNodes: 0 };
  }
  const online = nodes.filter((node) => node.online);
  const avgLatency = online.length
    ? online.reduce((sum, node) => sum + node.latencyMs, 0) / online.length
    : Number.POSITIVE_INFINITY;
  const avgErrors = online.length
    ? online.reduce((sum, node) => sum + node.errorRate, 0) / online.length
    : 1;
  const attacks = nodes.reduce((sum, node) => sum + node.attackEvents, 0);

  const state: ResonanceOutput["state"] =
    online.length === 0 || avgErrors >= 0.2 || avgLatency >= 1_500
      ? "critical"
      : avgErrors >= 0.05 || avgLatency >= 600 || attacks > 0
        ? "degraded"
        : "healthy";

  const frictionZones = nodes
    .filter((node) => !node.online || node.errorRate >= 0.05 || node.latencyMs >= 600 || node.attackEvents > 0)
    .map((node) => node.nodeId);
  const healthy = [...online].sort((a, b) => a.latencyMs - b.latencyMs || a.errorRate - b.errorRate)[0];
  const redirectPlan = healthy
    ? nodes
        .filter((node) => frictionZones.includes(node.nodeId) && node.nodeId !== healthy.nodeId)
        .map((node) => ({
          from: node.nodeId,
          to: healthy.nodeId,
          reason: !node.online ? "offline" : node.attackEvents > 0 ? "attack" : "degraded",
        }))
    : [];

  return { state, frictionZones, redirectPlan, observedNodes: nodes.length };
}

export function timeUp(anchor: TimeUpSnapshot, current: TimeUpSnapshot): TimeUpOutput {
  const keys = new Set([...Object.keys(anchor.state), ...Object.keys(current.state)]);
  const changed: TimeUpOutput["changed"] = [];
  let unchanged = 0;
  for (const key of [...keys].sort()) {
    const before = anchor.state[key];
    const after = current.state[key];
    if (before === after) unchanged += 1;
    else changed.push({ key, before, after });
  }
  return { anchorId: anchor.anchorId, changed, unchanged, diffCount: changed.length };
}

export function antifragile(events: HostilityEvent[]): AntifragileOutput {
  if (events.length === 0) {
    return {
      maturityScore: 1,
      ethicalResponseModel: ["Sin hostilidad registrada: mantener límites y transparencia."],
      adaptationNotes: ["No hay eventos que justifiquen un cambio de política."],
    };
  }
  const severity = events.reduce((sum, event) => sum + clamp(event.severity, 0, 1), 0) / events.length;
  const kinds = new Set(events.map((event) => event.kind));
  const model: string[] = [
    "Responder con hechos verificables y sin atribuir intenciones no probadas.",
    "Registrar cada evento con su fuente y fecha en MNEMOS.",
  ];
  if (kinds.has("block") || kinds.has("censure")) {
    model.push("Documentar la restricción y activar revisión humana antes de cualquier escalamiento.");
  }
  if (kinds.has("bias")) model.push("Auditar la decisión con el marco de derechos y corregir el sesgo identificado.");
  if (kinds.has("attack")) model.push("Aplicar contención técnica y no publicar detalles explotables.");
  if (kinds.has("pressure")) model.push("Separar la presión comercial de la evidencia y dejar constancia del conflicto.");

  return {
    maturityScore: round(clamp(1 - severity * 0.6, 0, 1)),
    ethicalResponseModel: model,
    adaptationNotes: [
      `Se observaron ${events.length} evento(s) de ${[...kinds].sort().join(", ")}.`,
      severity >= 0.7
        ? "La severidad media es alta: reduce la superficie de respuesta y escala al Consejo."
        : "La severidad media es manejable: conserva el canal institucional.",
    ],
  };
}

export function aesthetic(metrics: { errorRate: number; latencyMs: number; adoption?: number }): AestheticOutput {
  const strained = metrics.errorRate >= 0.1 || metrics.latencyMs >= 1_200;
  const alert = !strained && (metrics.errorRate >= 0.03 || metrics.latencyMs >= 500);
  if (strained) {
    return {
      state: "strained",
      palette: { background: "#1b0f12", accent: "#e06767", text: "#f7eded" },
      tone: "urgent",
    };
  }
  if (alert) {
    return {
      state: "alert",
      palette: { background: "#1a1608", accent: "#e0b857", text: "#f8f2df" },
      tone: "cautionary",
    };
  }
  return {
    state: "calm",
    palette: { background: "#08111a", accent: "#63d3c0", text: "#eaf7f4" },
    tone: "institutional",
  };
}

export function meshPlan(nodes: MeshNode[], replicas = 2): MeshOutput {
  const online = nodes.filter((node) => node.online && node.capacity > 0);
  const totalCapacity = online.reduce((sum, node) => sum + node.capacity, 0) || 1;
  const ranked = [...online].sort((a, b) =>
    b.capacity / totalCapacity - a.capacity / totalCapacity || a.nodeId.localeCompare(b.nodeId),
  );
  const safeReplicas = clamp(replicas, 1, Math.max(online.length, 1));
  const shardPlan = Array.from({ length: safeReplicas }, (_, replica) => {
    const offset = replica % Math.max(ranked.length, 1);
    return { replica, nodes: ranked.length ? [ranked[offset].nodeId] : [] };
  });
  const quorum = Math.max(1, Math.ceil(online.length / 2));
  return {
    shardPlan,
    fusionReport: {
      online: online.length,
      offline: nodes.length - online.length,
      quorum,
      reachable: online.length >= quorum,
    },
  };
}

export function planWorkflow(nodes: WorkflowNode[]): WorkflowPlan {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const missingDependencies: WorkflowPlan["missingDependencies"] = [];
  for (const node of nodes) {
    for (const dependency of node.dependsOn) {
      if (!byId.has(dependency)) missingDependencies.push({ node: node.id, dependsOn: dependency });
    }
  }

  const layers: string[][] = [];
  const resolved = new Set<string>();
  const pending = new Set(nodes.map((node) => node.id));
  while (pending.size > 0) {
    const layer = [...pending]
      .filter((id) => {
        const node = byId.get(id);
        return node ? node.dependsOn.every((dependency) => resolved.has(dependency) || !byId.has(dependency)) : false;
      })
      .sort();
    if (layer.length === 0) break;
    layers.push(layer);
    for (const id of layer) {
      pending.delete(id);
      resolved.add(id);
    }
  }
  const cycles = [...pending].sort();

  const depth = new Map<string, number>();
  const pathOf = (id: string, seen: Set<string>): string[] => {
    if (seen.has(id)) return [id];
    const node = byId.get(id);
    if (!node) return [];
    const next = new Set(seen).add(id);
    const paths = node.dependsOn.map((dependency) => pathOf(dependency, next));
    const best = paths.sort((a, b) => b.length - a.length)[0] ?? [];
    return [...best, id];
  };
  for (const node of nodes) depth.set(node.id, pathOf(node.id, new Set()).length);
  const criticalPath = [...depth.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0]
    ? pathOf([...depth.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0], new Set())
    : [];

  return {
    layers,
    criticalPath,
    cycles,
    missingDependencies,
    requiresHumanReview: nodes.some((node) => node.risk === "high" || node.risk === "critical"),
  };
}
