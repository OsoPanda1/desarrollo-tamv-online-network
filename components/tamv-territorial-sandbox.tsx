"use client"

import { useId, useMemo, useState } from "react"
import type { Locale } from "@/lib/i18n"

// Synthetic sandbox for the territorial layer. Every value is computed in the
// browser from a fixed curve. No sensor, camera, feed or measurement is read.
const LAYERS = [
  { id: "water", labelEs: "Caudal de agua", labelEn: "Water flow", unit: "L/s", base: 40, amplitude: 15, phase: 0 },
  { id: "mobility", labelEs: "Flujo de movilidad", labelEn: "Mobility flow", unit: "veh/h", base: 300, amplitude: 180, phase: 6 },
  { id: "land", labelEs: "Ocupación del suelo", labelEn: "Land occupancy", unit: "%", base: 55, amplitude: 12, phase: 12 },
] as const

type Layer = (typeof LAYERS)[number]

function simulatedValue(layer: Layer, hour: number) {
  const angle = ((hour + layer.phase) / 24) * Math.PI * 2
  return Math.round(layer.base + layer.amplitude * Math.sin(angle))
}

export function TamvTerritorialSandbox({ locale = "es" }: { locale?: Locale }) {
  const english = locale === "en"
  const [layerId, setLayerId] = useState<Layer["id"]>("water")
  const [hour, setHour] = useState(12)
  const groupId = useId()
  const layer = LAYERS.find((item) => item.id === layerId) ?? LAYERS[0]

  const series = useMemo(
    () => Array.from({ length: 24 }, (_, index) => simulatedValue(layer, index)),
    [layer],
  )
  const current = series[hour]
  const low = layer.base - layer.amplitude
  const span = layer.amplitude * 2

  return (
    <section className="tamv-sandbox" aria-labelledby="tamv-sandbox-title" lang={locale}>
      <div className="container">
        <p className="tamv-sandbox-eyebrow">{english ? "TERRITORIAL SANDBOX · SYNTHETIC DATA" : "SANDBOX TERRITORIAL · DATOS SINTÉTICOS"}</p>
        <h2 id="tamv-sandbox-title">{english ? "Test how territorial governance would read a day." : "Prueba cómo leería un día la gobernanza territorial."}</h2>
        <p className="tamv-sandbox-note">
          {english
            ? "These values come from a fixed curve computed in your browser. They are not measurements from Mineral del Monte, and no sensors or cameras are connected."
            : "Estos valores provienen de una curva fija calculada en tu navegador. No son mediciones de Mineral del Monte y no hay sensores ni cámaras conectados."}
        </p>

        <fieldset className="tamv-sandbox-layers">
          <legend>{english ? "Layer" : "Capa"}</legend>
          {LAYERS.map((item) => (
            <label key={item.id}>
              <input
                type="radio"
                name={`${groupId}-layer`}
                value={item.id}
                checked={layerId === item.id}
                onChange={() => setLayerId(item.id)}
              />
              {english ? item.labelEn : item.labelEs}
            </label>
          ))}
        </fieldset>

        <div className="tamv-sandbox-timeline">
          <label htmlFor={`${groupId}-hour`}>
            {english ? "Simulated hour" : "Hora simulada"}: <strong>{String(hour).padStart(2, "0")}:00</strong>
          </label>
          <input
            id={`${groupId}-hour`}
            type="range"
            min={0}
            max={23}
            value={hour}
            onChange={(event) => setHour(Number(event.target.value))}
            aria-valuetext={`${String(hour).padStart(2, "0")}:00 · ${current} ${layer.unit}`}
          />
        </div>

        <div className="tamv-sandbox-readout" aria-live="polite">
          <span>{english ? layer.labelEn : layer.labelEs}</span>
          <strong>{current} {layer.unit}</strong>
          <small>{english ? "synthetic" : "sintético"}</small>
        </div>

        <ol className="tamv-sandbox-bars" aria-label={english ? "Simulated values for 24 hours" : "Valores simulados de 24 horas"}>
          {series.map((value, index) => {
            const height = Math.max(4, Math.round(((value - low) / span) * 100))
            return (
              <li key={index} className={index === hour ? "is-current" : undefined}>
                <span style={{ height: `${height}%` }} aria-hidden="true" />
                <small>{index % 6 === 0 ? `${String(index).padStart(2, "0")}` : ""}</small>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
