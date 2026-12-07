import { Suspense } from 'react'
import type { Metadata, Viewport } from 'next'
import { DM_Sans, Instrument_Serif } from 'next/font/google'
import { DocumentLanguage } from '@/components/shared/document-language'
import { AnalyticsConsent } from '@/components/privacy/analytics-consent'
import { getSiteOrigin } from '@/lib/seo'
import './globals.css'
import './memberships.css'
import './visuals.css'
import './evidence.css'
import './standard.css'
import './pearl.css'
import './navigation.css'
import './portal/integraciones/integration-hub.css'

// Self-hosted by next/font: removes the render-blocking request to Google Fonts
// and gives the browser a metric-compatible fallback, reducing CLS.
const sans = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-dm-sans',
})

const serif = Instrument_Serif({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-instrument-serif',
})

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: {
    default: 'TAMV Online Network — Investigación, tecnología y memoria viva',
    template: '%s | TAMV Online Network',
  },
  description:
    'Iniciativa mexicana independiente de investigación, tecnología y memoria territorial. Conocimiento con contexto, tecnología con responsabilidad.',
  applicationName: 'TAMV Online Network',
  generator: 'Next.js',
  openGraph: {
    type: 'website',
    locale: 'es_MX',
    siteName: 'TAMV Online Network',
    title: 'TAMV Online Network — El futuro digital necesita raíces',
    description:
      'Investigación, tecnología y memoria territorial desde México y Latinoamérica.',
    images: [{ url: '/tamv-official.jpg', alt: 'Logotipo oficial de TAMV Online Network' }],
  },
  twitter: {
    card: 'summary',
    title: 'TAMV Online Network',
    description: 'Investigación, tecnología y memoria territorial desde México.',
  },
  icons: {
    icon: [{ url: '/tamv-official.jpg', type: 'image/jpeg' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#FDFCFA',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        <Suspense fallback={null}><DocumentLanguage /></Suspense>
        {children}
        {process.env.NODE_ENV === "production" && <AnalyticsConsent />}
      </body>
    </html>
  )
}
