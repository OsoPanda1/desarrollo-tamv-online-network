import type { Locale } from "@/lib/i18n"

export function TamvLatinAmericanPride({ locale = "es" }: { locale?: Locale }) {
  const english = locale === "en"

  return (
    <section className="tamv-latin-pride" aria-label={english ? "TAMV Latin American origin statement" : "Declaración de origen latinoamericano de TAMV"} lang="es">
      <p className="tamv-latin-pride-brand">TAMV ONLINE NETWORK, Orgullosamente Latinoamericanos</p>
      <p className="tamv-latin-pride-message">
        {english
          ? "For more than 40 years, we were told it was impossible. They forgot how much innovation has come from our land."
          : "Durante más de 40 años afirmaron que no era posible. Se olvidaron de toda la innovación que han extraído de nuestra tierra."}
      </p>
    </section>
  )
}
