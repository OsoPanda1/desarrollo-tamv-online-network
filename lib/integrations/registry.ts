export type IntegrationState = "configured" | "available" | "partial" | "pending"
export type IntegrationRecord = {
  id: string; name: string; category: string; state: IntegrationState; stateLabel: string
  summary: string; detail: string; href: string; actionLabel: string
}
type Environment = Readonly<Record<string, string | undefined>>
function present(env: Environment, key: string): boolean {
  return typeof env[key] === "string" && env[key]!.trim().length > 0
}
function allPresent(env: Environment, keys: string[]): boolean { return keys.every((key) => present(env, key)) }

export function buildIntegrationRegistry(env: Environment): IntegrationRecord[] {
  const githubReady = allPresent(env, ["GITHUB_WEBHOOK_SECRET", "GITHUB_TOKEN"])
  const githubPartial = present(env, "GITHUB_WEBHOOK_SECRET") || present(env, "GITHUB_TOKEN")
  const orcidKeys = ["ORCID_CLIENT_ID", "ORCID_CLIENT_SECRET", "ORCID_REDIRECT_URI", "ORCID_TOKEN_ENCRYPTION_KEY"]
  const orcidReady = allPresent(env, orcidKeys)
  const orcidPartial = orcidKeys.some((key) => present(env, key))
  return [
    {
      id: "github-collaboration", name: "GitHub · colaboración gobernada", category: "Webhook firmado · contribuciones",
      state: githubReady ? "configured" : githubPartial ? "partial" : "pending",
      stateLabel: githubReady ? "Credenciales presentes; instalación por verificar" : githubPartial ? "Configuración incompleta" : "Pendiente de configuración",
      summary: "El receptor valida HMAC-SHA-256, limita el tamaño de la carga, deduplica entregas y restringe repositorios de staging.",
      detail: "La presencia de variables no demuestra que el webhook esté instalado en GitHub ni que el flujo haya superado una prueba de extremo a extremo.",
      href: "/portal/colaboracion", actionLabel: "Abrir colaboración",
    },
    {
      id: "orcid-oauth", name: "ORCID", category: "OAuth · identidad investigadora",
      state: orcidReady ? "configured" : orcidPartial ? "partial" : "pending",
      stateLabel: orcidReady ? "Variables presentes; retorno real por verificar" : orcidPartial ? "Configuración incompleta" : "Pendiente de credenciales",
      summary: "Existe un flujo OAuth con sesión, estado, PKCE y almacenamiento de tokens del lado del servidor.",
      detail: "No equivale a validar cada obra del perfil, publicar obras en ORCID ni demostrar que la aplicación esté registrada correctamente en producción.",
      href: "/portal/investigacion", actionLabel: "Abrir investigación",
    },
    {
      id: "zenodo", name: "Zenodo", category: "API pública · metadatos", state: "available",
      stateLabel: "Consulta pública disponible en el buscador de investigación",
      summary: "El buscador contempla consultas de metadatos de acceso público mediante endpoints fijos.",
      detail: "No se declara webhook de Zenodo, escritura de depósitos, subida de archivos ni publicación automática de registros.",
      href: "/estudio", actionLabel: "Explorar investigación",
    },
    {
      id: "figshare", name: "Figshare", category: "API pública · metadatos", state: "available",
      stateLabel: "Consulta pública disponible en el buscador de investigación",
      summary: "El buscador contempla consultas de metadatos públicos de Figshare sin token personal para la búsqueda pública.",
      detail: "La consulta no confirma acceso a cuentas, cargas privadas, creación de artículos ni sincronización por webhook.",
      href: "/estudio", actionLabel: "Explorar investigación",
    },
    {
      id: "social-relay", name: "TAMV Social Relay", category: "Publicación editorial · redes sociales", state: "partial",
      stateLabel: "Centro editorial disponible; publicación externa pendiente",
      summary: "El centro conserva publicaciones canónicas, metadatos y trazabilidad antes de cualquier distribución.",
      detail: "Un registro no significa que una red social esté autorizada, conectada o que se haya publicado contenido. Cada plataforma requiere credenciales, permisos y pruebas propias.",
      href: "/portal/social-relay", actionLabel: "Abrir Social Relay",
    },
    {
      id: "github-discussions", name: "GitHub Discussions y foros open source", category: "Comunidad · eventos y moderación", state: "pending",
      stateLabel: "Integración específica pendiente",
      summary: "El webhook de colaboración actual procesa eventos de pull requests; no es una integración de Discussions ni un conector universal de foros.",
      detail: "La siguiente implementación debe definir proveedor, firma, idempotencia, consentimiento, moderación y límites de publicación antes de activar efectos externos.",
      href: "https://github.com/OsoPanda1/desarrollo-tamv-online-network", actionLabel: "Revisar repositorio",
    },
  ]
}
