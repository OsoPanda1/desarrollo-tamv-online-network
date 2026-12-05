"use client"

import { useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { HcuGraph, type HcuGraphData } from "@/components/hcu/hcu-graph"
import { HcuSimulator } from "@/components/hcu/hcu-simulator"
import { HcuFederationModel } from "@/components/hcu/hcu-federation-model"
import { HcuFlowView } from "@/components/hcu/hcu-flow-view"
import type { Locale } from "@/lib/i18n"

type ModelProfile = "federations-v1" | "public-graph-v1"

type HcuGraphInput = HcuGraphData

export function HcuExperience({ graph, federationGraph, loggedIn, locale, simulationAtoms }: { graph: HcuGraphInput; federationGraph: HcuGraphInput; loggedIn: boolean; locale: Locale; simulationAtoms?: Array<Pick<HcuGraphData["atoms"][number], "id" | "nameEs" | "nameEn" | "isQuarantined">> }) {
  const english = locale === "en"
  const [simulationProfile, setSimulationProfile] = useState<ModelProfile>("federations-v1")
  const [shockAtomId, setShockAtomId] = useState(() => federationGraph.atoms.find((atom) => !atom.isQuarantined)?.id ?? federationGraph.atoms[0]?.id ?? graph.atoms[0]?.id ?? "")
  const [selectionNotice, setSelectionNotice] = useState("")
  const publicSimulationAtoms = simulationAtoms ?? graph.atoms

  function changeSimulationProfile(profile: ModelProfile) {
    setSimulationProfile(profile)
    const targetAtoms = profile === "federations-v1" ? federationGraph.atoms : publicSimulationAtoms
    setShockAtomId(targetAtoms.find((atom) => !atom.isQuarantined)?.id ?? targetAtoms[0]?.id ?? "")
  }

  function useAtomInScenario(atomId: string, profile: ModelProfile) {
    setSimulationProfile(profile)
    setShockAtomId(atomId)
    const targetAtoms = profile === "federations-v1" ? federationGraph.atoms : graph.atoms
    const atom = targetAtoms.find((item) => item.id === atomId)
    setSelectionNotice(atom ? `${english ? "Scenario input selected" : "Entrada del escenario seleccionada"}: ${english ? atom.nameEn : atom.nameEs}` : "")
    document.getElementById("simulador")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    })
  }

  return <>
    <p className="sr-only" aria-live="polite">{selectionNotice}</p>
    <section className="section hcu-map-section" aria-labelledby="hcu-map-heading">
      <div className="container">
        <div className="section-heading-row"><div><p className="eyebrow">{english ? "PUBLIC HYPERGRAPH" : "HIPERGRAFO PÚBLICO"}</p><h2 id="hcu-map-heading">{english ? "Visible inputs. Explicit gaps." : "Entradas visibles. Vacíos explícitos."}</h2></div><p>{english ? "Values are declared by the project, with provisional or quarantined status shown on each node. They are not independently measured." : "Los valores se declaran en el proyecto; cada nodo indica si es provisional o está en cuarentena. No son mediciones independientes."}</p></div>
        <HcuGraph graph={graph} locale={locale} onUseAtom={(atomId) => useAtomInScenario(atomId, "public-graph-v1")} />
        <p className="hcu-integrity-link">{english ? "Current public graph digest:" : "Huella del grafo público actual:"} <a href="/api/v1/hcu/graph" target="_blank" rel="noopener noreferrer">{english ? "Open snapshot and SHA3-512 metadata" : "Consultar snapshot y metadatos SHA3-512"} <ArrowUpRight aria-hidden="true" /></a></p>
      </div>
    </section>
    <div className="container"><HcuFederationModel graph={federationGraph} locale={locale} selectedProfile={simulationProfile} onUseAtom={(atomId) => useAtomInScenario(atomId, "federations-v1")} /></div>
    <div className="container"><HcuFlowView graph={federationGraph} locale={locale} /></div>
    <section className="section hcu-simulation-section" id="simulador" aria-labelledby="hcu-simulation-heading">
      <div className="container">
        <div className="section-heading-row"><div><p className="eyebrow">{english ? "REPRODUCIBLE EXPLORATION" : "EXPLORACIÓN REPRODUCIBLE"}</p><h2 id="hcu-simulation-heading">{english ? "Test assumptions, not outcomes." : "Explora supuestos, no resultados."}</h2></div><p>{english ? "Each run stores its model version, seed, input digest, output digest, and annual percentile range in your private portal." : "Cada ejecución conserva versión del modelo, semilla, resumen de entrada, resumen de salida y rango anual en tu portal privado."}</p></div>
        <HcuSimulator key={simulationProfile} atoms={publicSimulationAtoms.map(({ id, nameEs, nameEn, isQuarantined }) => ({ id, nameEs, nameEn, isQuarantined }))} federationAtoms={federationGraph.atoms.map(({ id, nameEs, nameEn, isQuarantined }) => ({ id, nameEs, nameEn, isQuarantined }))} modelProfile={simulationProfile} onModelProfileChange={changeSimulationProfile} loggedIn={loggedIn} locale={locale} shockAtomId={shockAtomId} onShockAtomChange={setShockAtomId} />
      </div>
    </section>
  </>
}
