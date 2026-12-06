import { ArrowUpRight } from "lucide-react"
import { localizedPath, type Locale } from "@/lib/i18n"

type TermId = "sha512" | "ed25519" | "doi"

const TERMS: Record<TermId, { label: string; es: string; en: string }> = {
  sha512: {
    label: "SHA-512",
    es: "Función resumen: convierte un archivo en una huella fija. Cualquier cambio en el archivo produce otra huella.",
    en: "Digest function: turns a file into a fixed fingerprint. Any change to the file produces a different fingerprint.",
  },
  ed25519: {
    label: "Ed25519",
    es: "Esquema de firma digital: permite comprobar quién firmó un registro con una clave pública, sin revelar la clave privada.",
    en: "Digital signature scheme: lets anyone check who signed a record using a public key, without revealing the private key.",
  },
  doi: {
    label: "DOI",
    es: "Identificador persistente de una publicación o conjunto de datos. Permite citarla y localizarla aunque cambie su dirección web.",
    en: "Persistent identifier for a publication or dataset. It lets you cite and locate it even if its web address changes.",
  },
}

// Glossary term with a tooltip shown on hover and on keyboard focus.
// Pure CSS, no client JavaScript, so it stays readable without scripts.
function Term({ id, locale }: { id: TermId; locale: Locale }) {
  const term = TERMS[id]
  return (
    <span className="tamv-term" tabIndex={0}>
      {term.label}
      <span role="tooltip" className="tamv-term-tip">{locale === "en" ? term.en : term.es}</span>
    </span>
  )
}

export function TamvHomeBriefing({ locale = "es" }: { locale?: Locale }) {
  const english = locale === "en"
  return (
    <section className="tamv-briefing" aria-labelledby="tamv-briefing-title" lang={locale}>
      <div className="container tamv-briefing-grid">
        <div className="tamv-briefing-copy">
          <p className="tamv-briefing-eyebrow">{english ? "IN ONE MINUTE" : "EN UN MINUTO"}</p>
          <h2 id="tamv-briefing-title">{english ? "What TAMV is, and what it is not yet." : "Qué es TAMV, y qué aún no es."}</h2>
          {english ? (
            <p>
              TAMV Online Network is an open research and technology network, originated in Mineral del Monte, Hidalgo. It documents its architecture (seven federations, cryptographic verification and governance) and labels how mature each claim is. Its verification tools work with <Term id="sha512" locale={locale} /> digests and <Term id="ed25519" locale={locale} /> signatures, and its public records use <Term id="doi" locale={locale} /> identifiers. Verified items are marked as verified; everything else is declared, specified or in testing.
            </p>
          ) : (
            <p>
              TAMV Online Network es una red abierta de investigación y tecnología, originada en Mineral del Monte, Hidalgo. Documenta su arquitectura (siete federaciones, verificación criptográfica y gobernanza) y declara el nivel de madurez de cada afirmación. Sus herramientas de verificación trabajan con huellas <Term id="sha512" locale={locale} /> y firmas <Term id="ed25519" locale={locale} />, y sus registros públicos usan identificadores <Term id="doi" locale={locale} />. Lo verificado se marca como tal; lo demás está declarado, especificado o en pruebas.
            </p>
          )}
          <p className="tamv-briefing-limit">
            {english
              ? "It is an independent initiative. This site shows no confirmed third-party endorsement or signed institutional agreement."
              : "Es una iniciativa independiente. Este sitio no muestra respaldo confirmado de terceros ni convenio institucional firmado."}
          </p>
        </div>
        <figure className="tamv-briefing-emblem">
          <img
            src="/brand/tamv-emblem.jpg"
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
            alt={english
              ? "TAMV Online Network emblem: a globe connecting the Americas, colonial and Mesoamerican heritage, research and technology, with the words 'Proudly Latin American'."
              : "Emblema de TAMV Online Network: un globo que conecta las Américas, patrimonio colonial y mesoamericano, investigación y tecnología, con la frase 'Orgullosamente latinoamericanos'."}
          />
          <figcaption>{english ? "Research · Technology · Heritage" : "Investigación · Tecnología · Herencia"}</figcaption>
        </figure>
      </div>
    </section>
  )
}

const PILLARS = [
  {
    id: "explora",
    titleEs: "Explora",
    titleEn: "Explore",
    descEs: "Entiende TAMV sin conocimientos previos: guía práctica, proyectos y comunidad.",
    descEn: "Understand TAMV without prior knowledge: practical guide, projects and community.",
    links: [
      { href: "/guia", es: "Guía práctica", en: "Practical guide" },
      { href: "/proyectos", es: "Proyectos", en: "Projects" },
      { href: "/comunidad", es: "Comunidad", en: "Community" },
    ],
  },
  {
    id: "investiga",
    titleEs: "Investiga",
    titleEn: "Investigate",
    descEs: "Fuentes, identificadores DOI y el observatorio espacial para seguir cada afirmación hasta su registro.",
    descEn: "Sources, DOI identifiers and the spatial observatory, to follow each claim back to its record.",
    links: [
      { href: "/investigacion", es: "Investigación", en: "Research" },
      { href: "/fuentes", es: "Fuentes y DOI", en: "Sources and DOIs" },
      { href: "/hcu", es: "Observatorio HCU", en: "HCU Observatory" },
    ],
  },
  {
    id: "integra",
    titleEs: "Integra",
    titleEn: "Integrate",
    descEs: "Portal de auditoría y desarrolladores: estándar, gobernanza, verificación y alianzas.",
    descEn: "Audit and developer portal: standard, governance, verification and alliances.",
    links: [
      { href: "/desarrolladores", es: "Desarrolladores y verificación", en: "Developers and verification" },
      { href: "/gobernanza", es: "Gobernanza", en: "Governance" },
      { href: "/estandar", es: "Estándar de integridad", en: "Integrity standard" },
      { href: "/alianzas", es: "Alianzas y adhesión", en: "Alliances and adhesion" },
    ],
  },
] as const

export function TamvHomePillars({ locale = "es" }: { locale?: Locale }) {
  const english = locale === "en"
  return (
    <section className="tamv-pillars" aria-labelledby="tamv-pillars-title" lang={locale}>
      <div className="container">
        <h2 id="tamv-pillars-title" className="tamv-pillars-title">
          {english ? "Three ways to enter" : "Tres formas de entrar"}
        </h2>
        <div className="tamv-pillars-grid">
          {PILLARS.map((pillar) => (
            <article key={pillar.id} className={`tamv-pillar tamv-pillar-${pillar.id}`} aria-labelledby={`pillar-${pillar.id}`}>
              <h3 id={`pillar-${pillar.id}`}>{english ? pillar.titleEn : pillar.titleEs}</h3>
              <p>{english ? pillar.descEn : pillar.descEs}</p>
              <ul>
                {pillar.links.map((link) => (
                  <li key={link.href}>
                    <a href={localizedPath(link.href, locale)}>
                      {english ? link.en : link.es} <ArrowUpRight aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
