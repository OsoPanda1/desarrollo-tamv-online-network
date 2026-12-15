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
  const zenodoKeys = ["ZENODO_CLIENT_ID", "ZENODO_CLIENT_SECRET", "ZENODO_REDIRECT_URI", "ZENODO_TOKEN_ENCRYPTION_KEY"]
  const zenodoReady = allPresent(env, zenodoKeys)
  const zenodoPartial = zenodoKeys.some((key) => present(env, key))
  const neonReady = present(env, "DATABASE_URL")
  const supabaseReady = allPresent(env, ["SUPABASE_URL", "SUPABASE_JWT_SECRET"])
  const supabasePartial = present(env, "SUPABASE_URL") || present(env, "SUPABASE_JWT_SECRET")
  const stripeMode = env.TAMV_BILLING_MODE?.trim().toLowerCase() || "disabled"
  const stripeReady = allPresent(env, ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"])
    && (stripeMode === "test" || stripeMode === "live")
  const stripePartial = present(env, "STRIPE_SECRET_KEY") || present(env, "STRIPE_WEBHOOK_SECRET")
    || stripeMode !== "disabled"
  const gatewayReady = present(env, "VERCEL_OIDC_TOKEN")
    || allPresent(env, ["NEON_AI_GATEWAY_BASE_URL", "NEON_AI_GATEWAY_TOKEN"])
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
      id: "neon", name: "Neon · PostgreSQL", category: "Base de datos · autoridad TAMV",
      state: neonReady ? "configured" : "pending",
      stateLabel: neonReady ? "DATABASE_URL presente; salud se verifica aparte" : "DATABASE_URL no configurada",
      summary: "La app web usa PostgreSQL mediante un pool pg compartido con Drizzle y Better Auth.",
      detail: "La presencia de la URL no prueba conexión, migraciones aplicadas ni preparación de producción. Prisma no es el ORM de la app web.",
      href: "/portal/integraciones", actionLabel: "Revisar estado",
    },
    {
      id: "supabase", name: "Supabase · adaptador Isabella", category: "Base de datos · uso acotado",
      state: supabasePartial ? "partial" : "pending",
      stateLabel: supabaseReady ? "Variables presentes; no es la autoridad principal" : supabasePartial ? "Configuración incompleta" : "Sin configuración detectada",
      summary: "El servicio Isabella conserva adaptadores opcionales; la app TAMV principal usa Neon/PostgreSQL.",
      detail: "La fábrica de persistencia de Isabella solo permite PostgreSQL/Neon como autoridad en producción. Esta tarjeta no afirma que haya una conexión Supabase activa.",
      href: "/portal/integraciones", actionLabel: "Revisar alcance",
    },
    {
      id: "stripe", name: "Stripe · membresías", category: "Pagos · suscripciones",
      state: stripeReady ? "configured" : stripePartial ? "partial" : "pending",
      stateLabel: stripeReady ? "Variables presentes; reglas de activación aún aplican" : stripeMode === "disabled" && stripePartial ? "Clave presente; checkout deshabilitado por defecto" : stripePartial ? "Configuración incompleta" : "Pendiente de configuración",
      summary: "El proyecto incluye checkout individual, portal de facturación y webhooks firmados e idempotentes.",
      detail: "Los cobros no se activan por tener una clave. Se requieren STRIPE_WEBHOOK_SECRET, modo explícito y aprobaciones del servidor; los cobros live siguen bloqueados sin sus aprobaciones.",
      href: "/membresias/condiciones", actionLabel: "Consultar condiciones",
    },
    {
      id: "ai-gateway", name: "Vercel AI Gateway", category: "Inferencia · modelos externos",
      state: gatewayReady ? "configured" : "pending",
      stateLabel: gatewayReady ? "Autenticación de runtime detectada; llamada no probada" : "Runtime Gateway no detectado",
      summary: "La web y el servicio Isabella usan el AI SDK Gateway con modelos configurables.",
      detail: "La credencial de runtime nunca se muestra. Este estado no confirma una respuesta de modelo ni disponibilidad del proveedor en tiempo real.",
      href: "/isabella", actionLabel: "Explorar Isabella",
    },
    {
      id: "prisma", name: "Prisma · Isabella accounting", category: "ORM · adaptador separado",
      state: "pending",
      stateLabel: "Schema y cliente generado no disponibles en este checkout",
      summary: "Prisma es un ORM, no un conector de base de datos ni una integración de Vercel.",
      detail: "La app principal usa Drizzle. Un adaptador contable de Isabella referencia un cliente generado, pero no se encontró schema .prisma, cliente generado ni dependencia Prisma declarada; no se considera operativo.",
      href: "/desarrolladores", actionLabel: "Revisar arquitectura",
    },
    {
      id: "orcid-oauth", name: "ORCID", category: "OAuth · identidad investigadora",
      state: orcidReady ? "configured" : orcidPartial ? "partial" : "pending",
      stateLabel: orcidReady ? "Variables presentes; retorno real por verificar" : orcidPartial ? "Configuración incompleta" : "Pendiente de credenciales",
      summary: "Existe un flujo OAuth con sesión, estado, PKCE y almacenamiento de tokens del lado del servidor.",
      detail: "No equivale a validar cada obra del perfil, publicar obras en ORCID ni demostrar que la aplicación esté registrada correctamente en producción.",
      href: "/portal/perfil", actionLabel: "Abrir perfil investigador",
    },
    {
      id: "zenodo", name: "Zenodo", category: "OAuth · cuenta de investigación",
      state: zenodoReady ? "configured" : zenodoPartial ? "partial" : "pending",
      stateLabel: zenodoReady ? "OAuth y cifrado configurados; autorización individual pendiente" : zenodoPartial ? "Configuración incompleta" : "Pendiente de credenciales OAuth",
      summary: "La cuenta puede vincularse con OAuth; las credenciales quedan cifradas en el servidor.",
      detail: "El permiso inicial se limita a escritura de depósitos. Vincular una cuenta no crea ni publica depósitos, no sube archivos y no confirma una revocación remota.",
      href: "/portal/zenodo", actionLabel: "Vincular cuenta Zenodo",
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
