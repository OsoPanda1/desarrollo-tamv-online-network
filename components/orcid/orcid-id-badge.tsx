import { isValidOrcid, normalizeOrcid } from "@/lib/identifiers"

/**
 * ORCID iD display.
 *
 * Follows the ORCID iD display guidelines:
 * - authenticated iDs use the official green iD mark and link to the full
 *   `https://orcid.org/<id>` URL;
 * - unauthenticated iDs are never dressed as authenticated: they carry the
 *   local-language `(unauthenticated)` suffix and no green mark;
 * - the iD is always a link, with an accessible label.
 *
 * The green icon is served verbatim from ORCID's official vector asset. It is
 * not redrawn, recoloured or combined with another glyph.
 *
 * `authenticated` must only be set when the identifier came from an OAuth
 * exchange. ORCID prohibits labelling a declared or administrator-entered iD as
 * authenticated, so the flag is explicit and never inferred from the string.
 *
 * https://info.orcid.org/documentation/integration-guide/orcid-id-display-guidelines/
 */

export type OrcidIdBadgeProps = {
  orcid: string
  /** True only when the identifier was obtained through OAuth. */
  authenticated?: boolean
  locale?: "es" | "en"
  className?: string
}

export function OrcidIdBadge({ orcid, authenticated = false, locale = "es", className }: OrcidIdBadgeProps) {
  const normalized = normalizeOrcid(orcid)
  const es = locale === "es"
  const classes = className ? `orcid-id-badge ${className}` : "orcid-id-badge"

  if (!isValidOrcid(normalized)) {
    return (
      <span
        className={`${classes} orcid-id-badge--invalid`}
        title={es ? "ORCID sin dígito de control válido" : "ORCID without a valid check digit"}
      >
        <span className="orcid-id-badge__uri">{orcid}</span>
        <span className="orcid-id-badge__status">{es ? "no válido" : "invalid"}</span>
      </span>
    )
  }

  const url = `https://orcid.org/${normalized}`
  const suffix = authenticated ? "" : es ? " (sin autenticar)" : " (unauthenticated)"
  const label = authenticated
    ? `${es ? "Ver registro ORCID" : "View ORCID record"} - ${normalized}`
    : `${es ? "ORCID sin autenticar" : "Unauthenticated ORCID"} - ${normalized}`

  return (
    <a
      className={classes}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      data-authenticated={authenticated ? "true" : "false"}
    >
      {authenticated && (
        // eslint-disable-next-line @next/next/no-img-element -- official SVG asset, fixed size
        <img
          className="orcid-id-badge__icon"
          src="/orcid-id-icon.svg"
          alt="ORCID iD"
          width={24}
          height={24}
          loading="lazy"
          decoding="async"
        />
      )}
      <span className="orcid-id-badge__uri">{url}</span>
      {suffix && <span className="orcid-id-badge__status">{suffix}</span>}
    </a>
  )
}
