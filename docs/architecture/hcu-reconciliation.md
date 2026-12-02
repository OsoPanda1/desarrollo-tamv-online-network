# Reconciliación HCU — hub HTML ↔ repositorio Next.js

**Fecha:** 2026-11-23 · **Rama:** `unify/hub-tamv-v9` · **Alcance:** Fase 2 del portado de unificación del hub TAMV
**Fuentes:** `tamv-online-network.html` (expediente v0.1.0, §8–§9 del documento maestro), `data/seed/hcu-graph.json`, `lib/hcu/model.ts`, `components/hcu/hcu-simulator.tsx`, `lib/validation.ts`, `docs/audit/2026-11-23-tamv-html-hub-audit.md`.

> **Resumen / Summary.** El grafo HCU del hub (6 dominios, 26 átomos, 8 hiperaristas, escenarios A/B/C) se portó como **semilla declarada** en `data/seed/hcu-graph.json`, sin aplicar a la base de datos (no hay `DATABASE_URL` en este entorno). Los valores son **hipótesis declaradas** de los prototipos del autor, no mediciones independientes. Los escenarios históricos A/B/C **no** son numérica ni semánticamente equivalentes a `baseline` / `conservative` / `collaborative` del motor v3. El perfil independiente `federations-v1` cubre por simulación las siete federaciones canónicas con 21 átomos provisionales y 21 relaciones sintéticas, sin alterar la semilla histórica de seis dominios. El motor del repositorio (`lib/hcu/model.ts`) es un simulador exploratorio distinto y no reproduce íntegramente Ω/Κ ni los estados de error del hub. El motor actual es v3 e incluye un perfil separado para cobertura de las siete federaciones.
>
> **Summary.** The hub HCU graph (6 domains, 26 atoms, 8 hyperedges, scenarios A/B/C) was ported as a **declared seed** in `data/seed/hcu-graph.json`, not applied to the database (no `DATABASE_URL` in this environment). All values are **declared hypotheses** from the author's prototypes, not independent measurements. Historical scenarios A/B/C are **not** numerically or semantically equivalent to the engine v3 profiles `baseline` / `conservative` / `collaborative`. A separate `federations-v1` profile covers the seven canonical federations in simulation using 21 provisional atoms and 21 synthetic relationships, without changing the six-domain historical seed. The repository model (`lib/hcu/model.ts`) does not reproduce the hub's full per-node Ω/Κ dynamics or error states; it reports aggregate uncertainty, adjusted-potential and coherence metrics in a distinct exploratory simulation. The current revision adds the separate seven-federation simulation profile and versions the engine v3.

## 1. Escenarios históricos del hub y perfiles actuales del simulador

### 1.1 Parámetros del hub histórico (§9.2)

| Escenario histórico | Nombre | γ ganancia | δ persistencia | α amplificación por riesgo |
|---|---|---:|---:|---:|
| A | Expansión controlada | 0,8 | 0,6 | 0,2 |
| B | Transformación estructural | 1 | 0,72 | 0,5 |
| C | Mutación sistémica | 1,3 | 0,85 | 1 |

Los tres parámetros actúan conjuntamente en la recurrencia histórica del hub (§9.1). Son hipótesis iniciales del prototipo, no estimaciones empíricas (§9.4).

### 1.2 Perfiles actuales del motor del repositorio

El motor `lib/hcu/model.ts` se versionó como `tamv-hcu-exploratory-v3`. Los parámetros visibles de escenario son factores de ganancia, no los tripletes históricos A/B/C:

| Perfil actual | Factor de ganancia |
|---|---:|
| `baseline` | 1,00 |
| `conservative` | 0,75 |
| `collaborative` | 1,10 |

El motor usa además decaimiento base 0,62 y amplificación de riesgo base 0,30, con variación muestreada; perturba la ganancia ±15 %, el decaimiento ±10 %, la amplificación de riesgo ±20 %, el peso de aristas ±25 % y el rezago ±1 año. Son supuestos de sensibilidad, no calibración empírica ni intervalos de confianza poblacionales.

La interfaz ya no rotula estos perfiles como A/B/C. El perfil seleccionado del grafo forma parte de la entrada de simulación y de la huella de integridad.

### 1.3 Regla de no equivalencia

**No se establece correspondencia numérica ni semántica uno a uno entre A/B/C históricos y `baseline` / `conservative` / `collaborative`.** El hub y el motor actual conservan definiciones, ecuaciones y finalidades distintas. Comparar sus trayectorias como si compartieran parámetros sería incorrecto. El motor v3 también consume las variaciones muestreadas de decaimiento y amplificación de riesgo, corrigiendo el desacoplamiento anterior entre parámetros declarados y valores muestreados.

*EN: Historical hub scenarios A/B/C and current engine profiles `baseline`, `conservative`, and `collaborative` are distinct parameterizations and must not be treated as numerically or semantically equivalent.*

## 2. Dominios históricos del hub y cobertura del mapa federativo canónico

### 2.1 Snapshot histórico: seis dominios

La semilla histórica `data/seed/hcu-graph.json` conserva los seis dominios, 26 átomos y ocho hiperaristas declarados en el prototipo:

| Dominio histórico del hub | Átomos declarados |
|---|---|
| IA y Cognición | 5 (`ia`, `ag`, `mem`, `rns`, `edu` †) |
| Economía Soberana | 5 (`mia`, `edig`, `fsos`, `isa`, `trab` †) |
| Gobernanza | 4 (`ggl`, `icie`, `ddig`, `vet`) |
| Clima y Biosfera | 4 (`cc`, `ten`, `bio`, `ecir`) |
| Salud y Vida | 4 (`sg`, `sm`, `bte`, `mp`) |
| Seguridad | 4 (`cib`, `cdel`, `ghib`, `sdig`) |
| Ω Core | Nodo virtual agregado; no es una fila de dominio ni un átomo |

† `edu` y `trab` se marcan provisionales en la semilla histórica. Los demás valores X/Y/Z tampoco son mediciones independientes: proceden del prototipo y las preguntas metodológicas Q2/Q3 siguen abiertas.

### 2.2 Perfil separado de cobertura federativa: siete dominios

Para que ninguna de las siete federaciones canónicas quede fuera de un ejercicio de simulación, se incorporó `data/seed/hcu-federation-model.json`, servido por `lib/hcu/federation-model.ts` y seleccionable como `federations-v1`.

| # | Federación canónica TAMV | Dominio de simulación | Átomos provisionales | Relaciones sintéticas internas |
|---:|---|---|---:|---:|
| F1 | Identidad y confianza | `hcu-fed-identity-trust` | 3 | 2 |
| F2 | Conocimiento e investigación | `hcu-fed-knowledge-research` | 3 | 2 |
| F3 | Gobernanza y responsabilidad | `hcu-fed-governance-accountability` | 3 | 2 |
| F4 | Inteligencia artificial | `hcu-fed-artificial-intelligence` | 3 | 2 |
| F5 | Aprendizaje y academia | `hcu-fed-learning-academia` | 3 | 2 |
| F6 | Economía y participación | `hcu-fed-economy-participation` | 3 | 2 |
| F7 | Territorio y comunidad | `hcu-fed-place-community` | 3 | 2 |
| **Total** | **7 federaciones canónicas cubiertas** | **Perfil independiente** | **21** | **14 internas + 7 inter-federación** |

El perfil contiene 21 átomos provisionales y 21 relaciones sintéticas, con etiquetas ES/EN, IDs estables y parámetros acotados para ejecutar el motor de sensibilidad. La sección F6, **Economía y participación**, completa la cobertura funcional que faltaba: canales de participación económica, distribución trazable de valor y sostenibilidad de aportaciones. Estos elementos son hipótesis de instrumentación, no métricas observadas, datos financieros reales ni indicadores calibrados. Las siete relaciones inter-federación son conexiones sintéticas para ejercitar propagación entre áreas; no prueban que las integraciones estén implementadas en producción.

### 2.3 Qué cierra y qué permanece abierto

La cobertura del mapa canónico queda completada **en el perfil sintético de simulación `federations-v1`**; no se ha convertido la semilla histórica de seis dominios en siete ni se ha inferido una correspondencia entre sus temas y las federaciones. La pregunta histórica Q1 —cómo corresponden los seis dominios originales a las siete federaciones— **permanece abierta**. Son dos modelos de alcance diferente: uno preserva el snapshot temático de origen; el otro permite ensayar cobertura de las siete áreas canónicas.

Ambas semillas permanecen como datos de código y **no se han aplicado a la base de datos** mediante este cambio. El perfil federativo está implementado para simulación y visualización, pero no se debe afirmar que las siete filas y sus átomos ya están sembrados en PostgreSQL, ni que los parámetros estén validados empíricamente.

*EN: The historical six-domain seed remains unchanged. A separate `federations-v1` profile covers the seven canonical TAMV areas with 21 provisional atoms and 21 synthetic relationships. It provides simulation coverage, not a one-to-one mapping of the legacy hub domains, empirical calibration or a database migration.*

## 3. Fórmulas del hub y su relación con `lib/hcu/model.ts`

### 3.1 Fórmulas del hub (§9.1)

- Incertidumbre: `Q_i(t) = clip[0,1]( 0,10 + 0,50·(1 − Z_i) + 0,012·(año − 2026) )`, con Z_i = evidencia declarada ÷ 100.
- Potencial ajustado: `Ω_i(t) = X_i · (1 − Q_i(t))`.
- Coherencia: `κ_i(t) = Z_i · (1 − Q_i(t))`.
- Tensión: `Tensión(t) = Σ X_i·|a_i(t)| / Σ X_i` (i recorre los átomos).
- Propagación: `s_e(τ) = |S_e|^(−½) · Σ q_j · a_j(τ)`, con `q_j = 0` si j está en cuarentena; acoplamiento de dominio `0,25·γ·media(a_átomos)` y de dominio a átomo `0,10·γ·a_dominio`.

**Regla de error (estado).** El estado de cada nodo lo calcula la función `stateOf()` del hub a cada año, sobre la salud `h_i(t) = pol_i · a_i(t)` (polaridad: `pol = −1` para los átomos de amenaza `cc`, `cdel`, `ghib`; `+1` para el resto):

| Estado | Condición (hub) |
|---|---|
| En error | `h_i(t) < −0,05` — es decir, `a_i(t) < −0,05` en átomos normales, o `a_i(t) > +0,05` en átomos de amenaza (la amenaza escala) |
| Sobrecarga | polaridad positiva y `a_i(t) ≥ 0,92` |
| Latente | `\|a_i(t)\| < 0,04` |
| Fluye | en otro caso |
| Cuarentena | el nodo está en cuarentena |

El estado es **dinámico**, no un atributo almacenado: sin choques, la activación inicial es 0 y los 26 átomos están Latentes en 2026 (`hubStateAtRest2026: "Latente"` en la semilla histórica).

### 3.2 Qué hace (y no hace) `lib/hcu/model.ts`

El motor actual **no reproduce exactamente** las fórmulas Ω/κ, Q_i(t) por átomo ni los estados de error ±0,05 y Fluye/En error/Latente del hub. Lo que hace:

- Inicialización a partir de `influenceX / 100`; propagación por hiperaristas con peso muestreado (× 0,75–1,25), ganancia del perfil (±15 %), decaimiento base muestreado (±10 %) y amplificación de riesgo base muestreada (±20 %).
- Choques: la intensidad se suma al nodo durante el año elegido y la activación se acota a [−1, 1]. Los resultados dependen del perfil explícito: `federations-v1` o `public-graph-v1`.
- El resumen calcula incertidumbre, potencial ajustado y coherencia a partir de parámetros de evidencia declarados. Los nodos en cuarentena no transmiten señales por hiperaristas ni por medias de dominio, pero permanecen en el grafo y pueden recibir efectos.
- Salida: índice 0–100 por año con P10 / mediana / P90, `meanRisk`, `meanEvidence`, lista de átomos en cuarentena. Sus `assumptions` ya declaran que el índice es una salida hipotética, no probabilidad ni predicción causal.

**Consecuencia.** El motor v3 continúa sin reproducir los estados de error específicos del hub ni toda su semántica de Ω/Κ. La incorporación de `federations-v1` resuelve la cobertura de las siete federaciones en una simulación separada; no afirma equivalencia matemática con el hub histórico.

*EN: The repository engine reports aggregate uncertainty, adjusted potential and coherence, but does not reproduce the hub's full per-node Ω/κ/Q dynamics or its ±0.05 state transitions. Its 0–100 P10–P90 index is a different exploratory computation; the historical hub's node-level dynamics and error states cannot be reproduced with it as-is.*

## 4. Casos preparados de fallas del hub ↔ choques del simulador

Los cinco casos preparados del hub (`PRESETS` en el mapa) están en `preparedFailureCases` de la semilla histórica. Su estructura puede expresarse como `SimulationInput.shocks` (`{atomId, year, intensity}`), pero eso **no** convierte sus resultados en comparables numéricamente. Los IDs de aquellos casos pertenecen a la semilla histórica; `federations-v1` tiene otro conjunto de IDs y requiere definir escenarios propios antes de afirmar equivalencia. Las ecuaciones, los parámetros y las escalas entre el hub y el motor v3 también difieren.

| Caso del hub | Choques (nodo · años · intensidad) | Equivalente en el repo |
|---|---|---|
| Falla de ciberseguridad 2030–32 | `cib` · 2030, 2031, 2032 · −1 | Solo como entrada del snapshot histórico si `cib` existe en el grafo elegido; no es un ID de `federations-v1` |
| Escalada de guerra híbrida 2030–32 | `ghib` · 2030, 2031, 2032 · +1 | Sin mapeo directo al perfil federativo; diseñar choque propio antes de comparar |
| Choque climático 2030–31 | `cc` · 2030, 2031 · +1 | Sin mapeo directo al perfil federativo; diseñar choque propio antes de comparar |
| Pérdida de confianza en gobernanza 2031–33 | `ggl` · 2031, 2032, 2033 · −1 | Sin mapeo directo al perfil federativo; diseñar choque propio antes de comparar |
| Colapso de datos de salud 2032–34 | `sg` · 2032, 2033, 2034 · −1 | Sin mapeo directo al perfil federativo; diseñar choque propio antes de comparar |

**Caso de referencia verificado.** El caso demostrativo cargado por defecto en el hub es la falla de ciberseguridad con choque −1 en 2030, 2031 y 2032, escenario B, **más un choque inicial +1 en IA Generativa (`ia`) en 2026** que forma parte del estado por defecto del hub. Reejecutando la función `simulate()` del propio hub con esos choques, Ciberseguridad queda en **error en 2033 con A −0,58** (umbral: salud < −0,05). Sin el choque inicial de 2026 en `ia`, el mismo caso en B daría −0,73 en 2033; el valor −0,58 depende, por tanto, del estado demostrativo completo. En 2032 Ciberseguridad está saturada en −1,00 en A y B.

*EN: The five prepared failure cases map structurally to simulator shocks (same node, years, intensity), but resulting trajectories are not numerically comparable across the two models. Reference case verified by re-running the hub's own `simulate()`: cybersecurity failure, shocks −1 in 2030–2032 plus the hub's default +1 shock on Generative AI in 2026, scenario B → Cybersecurity in error in 2033 at A −0.58.*

## 5. Raíz SHA3-512: control local de integridad, no firma ni certificación

- El hub (§6.1) calcula SHA3-512 sobre la forma canónica de cada átomo (valores, atribución e hiperaristas incidentes) y muestra una raíz truncada: `1c215be31a7254580723d5d046af2cb5…`, acompañada de la leyenda **«sin sello de datos»**. La raíz completa no se publica en el texto del hub.
- La auditoría del repo (2026-11-23) y el propio hub (§9.4, «Integridad local») establecen que el sello y el registro encadenado **residen en el navegador** y detectan alteraciones de la copia local, pero **no detectan una reescritura completa sin ancla externa** y la inmutabilidad requiere depósito externo (criterio 10, aún no declarado).
- La raíz **no es una firma**: el expediente declara la firma criptográfica «sin registrar» (§4.3) y no hay clave ni verificación de firma asociada. **No es una certificación**: el índice ISCIR (Ω7/Ω6/Ω5) se define en el hub como «índice interno, no certificación TQAF», y el criterio TQAF 4 (respaldo de evidencia) está Pendiente: **0 de 8 hiperaristas citan una fuente con formato válido (DOI o URL)** — por eso la semilla marca `evidenceStatus: "hypothesis"` en las 8, incluidas las de origen `proto` (H1–H6), y conserva el origen del hub en `hubOrigin` (`proto` vs. `hipótesis`, H7–H8 añadidas por quien implementó el instrumento, §9.4).
- El repositorio ya aplica la misma cautela en `app/hcu/page.tsx` («El hash de resultado es un control local de integridad… no es un certificado criptográfico»).

*EN: The hub's SHA3-512 root is a local integrity check, not a signature or certification. The full root is not published (truncated in the hub), no cryptographic signature is registered, and 0 of 8 hyperedges cite a valid source.*

## 6. Decisiones de portado y pendientes

**Decidido en esta fase**

- Ids de átomos: los del hub (`ia`, `ag`, …) se conservan literales para trazabilidad; ids de dominio propuestos con prefijo `hub-…` (el hub usa `D0`–`D5` internamente). Deben reconciliarse con las filas existentes de `hcu_domains` antes de insertar.
- `H2` (Resiliencia planetaria) declara como receptor al nodo de dominio `D5` (Seguridad), que no es un átomo. `getPublicHcuGraph()` filtra las aristas con extremos no atómicos, por lo que la semilla registra `D5` aparte en `targetDomainIds` y **no** lo expande silenciosamente a los 4 átomos de Seguridad.
- `sign` es único por arista en el esquema (`smallint`): H1–H6 tienen signo +1 en todos sus receptores; H7 (→ `cc`) y H8 (→ `cdel`) tienen −1. Los signos por receptor se conservan literales en `hubTargetRefs`.
- El esquema exige `name_en`/`description_en` NOT NULL en `hcu_atoms`, pero el hub no publica nombres ni descripciones en inglés: la semilla los deja en `null` y documenta el hueco. **No se inventaron traducciones.**
- El perfil actual de simulación independiente cubre las siete federaciones y versiona el motor como `tamv-hcu-exploratory-v3`. El snapshot histórico de seis dominios no se sobrescribió.

**Pendiente**

1. Aplicar `data/seed/hcu-graph.json` a la base de datos (sin `DATABASE_URL` en este entorno): revisión humana, aportar `nameEn`/`descriptionEn` con traducción revisada, reconciliar ids de dominio con las filas existentes, y ejecutar upsert con `userId: "system"`, `visibility: "public"`.
2. Revisar con responsables de dominio los supuestos sintéticos de `federations-v1`, sobre todo X/Y/Z y los coeficientes de las 21 relaciones; hasta entonces todos los átomos son provisionales.
3. Calibración empírica de fuerzas y rezagos (Q3 del hub) y procedencia/método de X/Y/Z (Q2 del hub): siguen abiertas; ningún valor de la semilla debe citarse como medición.
4. Si se requiere comparar escenarios históricos A/B/C, implementar y probar un perfil de modelo separado con sus tripletes originales; no reutilizar `baseline` / `conservative` / `collaborative` como si fueran equivalentes.
