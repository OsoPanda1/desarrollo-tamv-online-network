export const CELL_TYPES = [
  "Render3D",
  "Render4D",
  "IA-ImmersiveFX",
  "QuantumChannel",
  "SensorMultiFX",
  "APIIntegration",
  "Analytics",
  "UIControl",
  "SpatialLogic",
] as const

export type CellType = (typeof CELL_TYPES)[number]
export type CellRelationType = "requires" | "extends" | "composes"
export type CellDeploymentStatus = "specification-only" | "deployed-verified"

/**
 * Public, versioned description of a knowledge cell.
 * Dates use ISO 8601 strings so the value is stable across JSON/API boundaries.
 */
export interface KnowledgeCell {
  id: string
  type: CellType
  description: string
  version: string
  dependencies?: string[]
  inputFormat: string
  outputFormat: string
  iaSpecializationPrompt: string
  apiEndpoint: string
  microserviceUrl: string
  deploymentStatus: CellDeploymentStatus
  testCases: string[]
  visualizationSample: string | null
  author: string
  created: string
  updated: string
}

export interface KnowledgeRepo {
  cells: Record<string, KnowledgeCell>
  relations: Array<{ from: string; to: string; relation: CellRelationType }>
  aiExpertiseProfile: string
}

const sourceDate = "2026-12-04T00:00:00.000Z"

/** Canonical catalogue; entries describe contracts, not proof of running services. */
export const knowledgeRepo = {
  cells: {
    "render-4d-hypercube-v1": {
      id: "render-4d-hypercube-v1",
      type: "Render4D",
      description:
        "Renderiza y manipula hipercubos 4D mediante proyecciones 3D y transiciones interactivas. La visualización está especificada; no se declara un servicio de renderizado desplegado.",
      version: "1.0.0",
      dependencies: [],
      inputFormat: "application/json (OBJ, topologyMap, animationParams)",
      outputFormat: "application/json (GLTF metadata, WebXR capability, 4DState)",
      iaSpecializationPrompt:
        "Optimiza la percepción de estructuras 4D con proyección geométrica explícita, mapeo cromático accesible y adaptación multisensorial opcional. Distingue parámetros sintéticos de mediciones y no afirmes capacidades de hardware no comprobadas.",
      apiEndpoint: "/api/render/4d/hypercube",
      microserviceUrl: "http://ms-viz-4d-hypercube:5000",
      deploymentStatus: "specification-only",
      testCases: [
        "proyecta hipercubo en 3D",
        "rota una cara en el eje 4D",
        "adapta el color a una frecuencia de luz proporcionada",
        "rechaza topologías y parámetros de animación inválidos",
      ],
      visualizationSample: null,
      author: "Equipo TAMV MD-X4",
      created: sourceDate,
      updated: sourceDate,
    },
    "render-3d-holocube-v1": {
      id: "render-3d-holocube-v1",
      type: "Render3D",
      description:
        "Contrato para renderizado de cubos volumétricos 3D con parámetros de luz y audio espacial. La integración con dispositivos XR y el microservicio están pendientes de implementación y verificación.",
      version: "1.0.0",
      dependencies: [],
      inputFormat: "application/json (OBJ, audioSignal metadata)",
      outputFormat: "application/json (GLTF metadata, spatialAudio metadata)",
      iaSpecializationPrompt:
        "Propón ajustes de luz y audio espacial a partir de los datos recibidos. Respeta las capacidades declaradas por el cliente, ofrece alternativas accesibles y no des por conectado un dispositivo o servicio externo.",
      apiEndpoint: "/api/render/3d/holocube",
      microserviceUrl: "http://ms-render-3d-holocube:5000",
      deploymentStatus: "specification-only",
      testCases: [
        "valida metadatos de entrada OBJ",
        "sincroniza los metadatos de audio XR con la escena",
        "actualiza volumen y color dentro de los límites definidos",
        "devuelve un error seguro ante una señal de audio inválida",
      ],
      visualizationSample: null,
      author: "TAMV MD-X4",
      created: sourceDate,
      updated: sourceDate,
    },
  },
  relations: [],
  aiExpertiseProfile:
    "Asistente de apoyo para visualización 3D/4D, efectos inmersivos y diseño de contratos multisensoriales. Prioriza accesibilidad, seguridad, mediciones reproducibles y evidencia verificable. La simulación cuántica o multisensorial se trata como propuesta salvo que exista una implementación y prueba enlazadas; no inventes despliegues, métricas ni resultados.",
} satisfies KnowledgeRepo

const cellTypeSet = new Set<string>(CELL_TYPES)
const semverPattern = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const isoDatePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/

/** Returns all schema and reference errors so CI can report the full problem set. */
export function validateKnowledgeRepo(repo: KnowledgeRepo): string[] {
  const errors: string[] = []
  if (!repo || typeof repo !== "object" || !repo.cells || typeof repo.cells !== "object") {
    return ["cells must be an object"]
  }
  if (typeof repo.aiExpertiseProfile !== "string" || !repo.aiExpertiseProfile.trim()) {
    errors.push("aiExpertiseProfile must be a non-empty string")
  }

  const ids = new Set(Object.keys(repo.cells))
  for (const [key, cell] of Object.entries(repo.cells)) {
    if (cell.id !== key) errors.push(`cell key ${key} does not match its id`)
    if (!cellTypeSet.has(cell.type)) errors.push(`cell ${key} has an unsupported type`)
    if (!semverPattern.test(cell.version)) errors.push(`cell ${key} has an invalid semantic version`)
    if (!cell.apiEndpoint.startsWith("/")) errors.push(`cell ${key} apiEndpoint must be a relative path`)
    if (!/^https?:\/\//.test(cell.microserviceUrl)) errors.push(`cell ${key} microserviceUrl must use HTTP or HTTPS`)
    if (cell.deploymentStatus !== "specification-only" && cell.deploymentStatus !== "deployed-verified") {
      errors.push(`cell ${key} has an invalid deploymentStatus`)
    }
    if (!isoDatePattern.test(cell.created) || !isoDatePattern.test(cell.updated)) {
      errors.push(`cell ${key} dates must be ISO 8601 UTC strings`)
    }
    if (cell.visualizationSample !== null) {
      try {
        const sample = new URL(cell.visualizationSample, "https://tamv.invalid")
        if (sample.protocol !== "https:" && sample.protocol !== "http:") {
          errors.push(`cell ${key} visualizationSample must be an HTTP(S) URL or null`)
        }
      } catch {
        errors.push(`cell ${key} visualizationSample must be a valid URL or null`)
      }
    }
    for (const dependency of cell.dependencies ?? []) {
      if (!ids.has(dependency)) errors.push(`cell ${key} references missing dependency ${dependency}`)
      if (dependency === key) errors.push(`cell ${key} cannot depend on itself`)
    }
  }

  for (const relation of repo.relations) {
    if (!ids.has(relation.from)) errors.push(`relation references missing cell ${relation.from}`)
    if (!ids.has(relation.to)) errors.push(`relation references missing cell ${relation.to}`)
    if (!( ["requires", "extends", "composes"] as string[]).includes(relation.relation)) {
      errors.push(`relation ${relation.from}->${relation.to} has an invalid type`)
    }
  }
  return errors
}

export function getPublicKnowledgeRepo(): KnowledgeRepo {
  const errors = validateKnowledgeRepo(knowledgeRepo)
  if (errors.length) throw new Error(`Invalid knowledge-cell registry: ${errors.join("; ")}`)
  return knowledgeRepo
}
