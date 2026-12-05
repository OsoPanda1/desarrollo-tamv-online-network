# Corpus local de Downloads — análisis de brechas y procedencia

**Corte:** 2026-12-03  
**Objeto:** determinar qué aporta el corpus local de `Downloads` al repositorio `desarrollo-tamv-online-network`, qué ya estaba incorporado, qué lo contradice y qué no debe importarse.  
**Naturaleza:** análisis documental y de metadatos, no auditoría independiente, no certificación y no verificación de despliegue.

---

## 1. Regla de lectura

Este informe usa cinco clases:

| Clase | Significado |
|---|---|
| **Incorporado** | El repositorio ya contiene una versión, una respuesta o una síntesis del material. |
| **Parcial** | El repositorio usa una parte, pero no el documento ni todas sus afirmaciones. |
| **Nuevo** | El material no está en el repositorio y no se importó en este corte. |
| **Contradictorio** | El material afirma algo incompatible con el estado documentado del repositorio. |
| **Ajeno / no verificable** | El material pertenece a otro proyecto, no tiene procedencia suficiente o no se puede evaluar con el método aplicado. |

Un hash SHA-256 identifica un archivo. No prueba autoría, licencia, veracidad, vigencia ni calidad. Un documento nuevo tampoco se convierte en evidencia de implementación por el hecho de estar en el corpus local.

---

## 2. Método y alcance

1. Se recorrió el árbol local fuera del repositorio y se registraron 15.890 archivos y 6.170,73 MB en el barrido inicial.
2. Se seleccionaron 1.480 candidatos documentales. Se extrajo texto de 846 documentos únicos; se omitieron 627 copias duplicadas por SHA-256 y los archivos excluidos por sensibilidad.
3. La extracción produjo 29.696.788 caracteres: 473 `.md`, 136 `.json`, 51 `.txt`, 43 `.yaml`, 37 `.docx`, 35 `.html`, 35 `.yml`, 27 `.pdf`, 6 `.csv` y 3 `.bib`.
4. Se compararon títulos, DOI, encabezados y fragmentos con el árbol Git. La comparación es heurística y por muestras; no se leyó semánticamente cada documento.
5. Los archivos de códigos de recuperación y los ejemplos de secretos sellados se excluyeron de la extracción. Su contenido no se extrajo, indexó ni copió; sólo se registró su existencia y su hash para el manifiesto.
6. No se copiaron credenciales, correos ni rutas absolutas al repositorio; no se añadieron identificadores personales nuevos.

**Límite principal:** el corpus local no es parte del árbol Git. Su inventario se conserva como registro de procedencia, no como fuente canónica ni como evidencia de producción.

---

## 3. Documentos de alto valor y clasificación

| Documento | SHA-256 (prefijo) | Texto | Clase | Qué aporta y qué límite tiene |
|---|---|---:|---|---|
| `Manual_Investigacion_TAMV_Compendio_5_0.docx` | `b322db2a3cc5` | 65.243 car. | **Nuevo / parcial** | Compendio metodológico 5.0. El repositorio no cita este archivo; comparte temas con los capítulos, pero no lo incorpora ni adopta todas sus cifras. |
| `Dossier_TAMV_Frontiers_final.docx` | `987d0b27af75` | 80.344 car. | **Nuevo** | Dossier de posicionamiento. Útil para contexto editorial; no es evidencia de resultados ni de revisión por pares. |
| `manual-metodologico-protocolo-doctorado-tamv.md` | `8fd3497309b5` | 29.110 car. | **Parcial** | Declara que la implementación canónica está en `tamv-creator-intelligence` (37 contratos, 4 skills públicas). El repositorio ya registra esa relación en el histórico, pero no la convierte en integración. |
| `MANUAL-CIERRE-100.md` | `792c03c8ec45` | 17.244 car. | **Contradictorio** | Presenta un cierre “100”, pero el propio manual reconoce que no ejecutó `vitest`, `tsc`, `eslint` ni el build por falta de red. El repositorio no adopta esa cifra: publica 65 % verificado / 80 % techo / 72,5 % heurístico. |
| `Auditoria_Integral_TAMV_Online_Network_2026-11-30.docx` | `e9e4737e2cea` | 14.620 car. | **Incorporado como respuesta** | Estimación independiente del 60 %, 403/421 pruebas y fallo contractual OpenAPI. El repositorio ya contiene `docs/governance/audit-2026-11-30-response.md`; el documento local es el insumo, no un hallazgo nuevo. |
| `500-POINT-REAUDIT-V6.csv` | `ae51a26ab3f0` | 107.355 car. | **Ajeno** | 500 puntos de `background/isabella-repo` (`src/cognition`, `tamv-creator-intelligence`). No describe este repositorio; transferir sus 369 `FALTA_IMPLEMENTACION` sería un error de alcance. |
| `capabilities.json` (raíz) | `07ed7e373bab` | 12.329 car. | **Ajeno** | 50 capacidades del proyecto hermano: 38 `contract_only`, 12 `implemented_bounded`, 0 `autonomous_production`. Confirma que ni el hermano declara autonomía de producción. |
| `extended_pkg_data_operations_memory.json` | `1fdf3b3ba1d2` | 37.025 car. | **Contradictorio / parcial** | Snapshot local con 42 registros frente a 41 del repositorio; añade un ROR sin identificador asignado y renombra IDs `ops:ci:*` a `ops:ci-cd:*`. No se importó: la evidencia del registro extra no existe en el árbol. |
| `all-papers.bib` | `73bb4964c0d2` | 348.525 car. | **Nuevo** | 1.245 entradas y 1.005 DOI únicos; 352 DOI coinciden con el corpus del repositorio y 878 entradas no tienen coincidencia. No se importó en bloque por falta de curación. |
| `search-papers.bib` | `366fdc0e2ac8` | 99.957 car. | **Incorporado** | 364 entradas y 352 DOI; coincide casi totalmente con el corpus bibliográfico del repositorio. Es la fuente práctica del índice de 364 registros. |
| `Bibliografia_nucleo_5_0.bib` | `886e2c800264` | 3.736 car. | **Nuevo** | 14 referencias núcleo; 13 no están incorporadas y 3 son DOI TAMV. Requiere cotejo individual antes de sumarlas. |
| `analisis total de la informacion contenida en nues.md` | `8bcdf96def1d` | 840.782 car. | **Parcial / propuesta** | Propone cinco skills, ISA-API, Zenoh/Ditto y Heptafederación. El repositorio implementó una ISA-API determinista más estrecha; no se localizó implementación de Zenoh/Ditto ni de las cinco skills tal como se describen. |
| `paquetefinal.md` | `3ef346e78272` | 1.016.811 car. | **Nuevo / no adoptado** | Diseño extenso de AudioCore, MusicGen, BullMQ y DSP. No se localizó código equivalente en este repositorio; debe tratarse como propuesta, no como implementación. |
| `Enciclopedia_TAMV_final.md` | `8185c0ac915c` | 196.735 car. | **Legado / parcial** | Compilación local anterior. Se identificaron 19 encabezados únicos que no aparecen en los capítulos canónicos 00–16; el repositorio conserva su conjunto nativo y no la trata como segunda versión. |
| `Matriz_normativa_y_limites.csv` | `a24ef612e274` | 1.004 car. | **Nuevo / metodológico** | Separa AI Act, CETS 225, NIST AI RMF, ISO/IEC 42001, FAIR, PROV-DM y TRL de cualquier declaración de cumplimiento. Refuerza la postura del repositorio; no se importó como matriz canónica. |
| `Matriz_fuentes_e_identificadores_5_0.csv` | `fadcd2877959` | 2.387 car. | **Nuevo** | Matriz de fuentes e identificadores; útil para cerrar la brecha DOI/ORCID, pero requiere verificación directa en registradores. |
| `Protocolos_experimentales_TAMV.csv` | `2fd480dec039` | 6.103 car. | **Nuevo** | Protocolos T01–T20. No están integrados en la metodología versionada ni se ejecutaron en este corte. |
| `Manifiesto_integridad_5_0.json` | `c9d56f38840e` | 1.259 car. | **Nuevo** | Manifiesto de integridad del paquete local. Un manifiesto prueba correspondencia de archivos, no corrección científica ni despliegue. |

Los SHA completos, rutas relativas y límites se conservan en el inventario machine-readable: [`downloads-local-corpus-inventory-2026-12-03.json`](../encyclopedia/evidence/downloads-local-corpus-inventory-2026-12-03.json). Ese inventario fue reemplazado por el [censo completo del 4 de diciembre](../encyclopedia/evidence/downloads-local-corpus-inventory-2026-12-04.json), que conserva 846 textos únicos y amplía la lectura semántica a 40 documentos.

### 3.1 Addendum del censo 2026-12-04

El censo completo no cambia los conteos físicos, pero añade documentos de alto valor que el inventario anterior no había clasificado. Los más relevantes para distinguir diseño de capacidad son:

| Documento | Lectura | Estado |
|---|---|---|
| `TAMV_MSR_HYPER_DEFINITIVO_MODULO_COMPLETO.md` (D-0120) | Diseño MSR con PoLE, anclaje heptafederado, ZK-STARK y anclaje externo opcional. | Propuesta; no coincide con los pilotos locales. |
| `tesis_doctoral_y_caso_de_estudio_gobernanza_tamv.md` (D-0126) | Protocolo ISA-FLOW con H1–H3, condiciones A–E y suite T01–T20. | Protocolo; el caso empírico es `tamv-creator-intelligence`, no este repositorio. |
| `TAMV_ONEX_NATIVE_SPEC.md` (D-0121) | Nodos guiados por contratos, bus de eventos, registro durable, evidencia Ed25519/SHA y SQLite local. | Especificación; anclaje MSR pendiente y sin implementación localizada. |
| `MSR_README.md` (D-0074) | Piloto Python con firma híbrida Ed25519 + ML-DSA-65, ID-NVIDA, Quantum-Split y BookPI. | Implementación de un solo nodo; sin BFT, PoLE, multi-nodo ni anclaje EVM. |
| `Mapa Transformativo TAMV.md` (D-0069) | TQAF con niveles N1–N3, decálogo TQAF-10 e identidad TRI. | Metodología y esquema; no certificación. |
| `research-audit-api-map.md` de la web oficial (D-0554) | EPO OPS, Crossref/DataCite/OpenAlex y ORCID solo enlace. | Documento de proyecto hermano; no implementación de este repositorio. |

**Lectura de conjunto:** el corpus confirma una pauta repetida —doctrina y diseño abundantes, implementaciones locales acotadas y pocas capacidades desplegadas—. También muestra que gran parte del material pertenece a proyectos hermanos: 706 de los 846 textos (83,5 %) son de familias ajenas o de archivo de fondo.

---

## 4. Dónde el proyecto acierta

1. **No adopta el “100 %”.** El manual local de cierre reconoce que no ejecutó la suite ni el build; el repositorio mantiene 65 % verificado, 80 % techo y 72,5 % heurístico, y readiness 503. La cifra fuerte no se traslada.
2. **No importa bibliografía sin curar.** `all-papers.bib` tiene 878 entradas sin coincidencia; el repositorio conserva 364 registros y no infla el corpus por volumen.
3. **No confunde un proyecto hermano con este repositorio.** La auditoría de 500 puntos y `capabilities.json` pertenecen a `background/isabella-repo`; el repositorio no los presenta como su estado.
4. **No adopta un snapshot de memoria con IDs renombrados.** Conserva 41 registros y sus IDs actuales en lugar de sustituirlos por el snapshot local de 42 registros con evidencia ausente.
5. **Ya había respondido a la auditoría del 60 %.** La respuesta versionada existe y separa implementación, prueba, despliegue y verificación externa.
6. **La bibliografía local confirma el corpus del repositorio.** `search-papers.bib` coincide en 352 DOI con los 364 registros; el corpus no está huérfano.
7. **Distingue tres artefactos MSR en vez de fusionarlos.** El piloto TypeScript declara Ed25519 y ausencia de ML-DSA/ZK-STARK; la capa v2 añade recibos y checkpoints locales; el piloto Python usa firma híbrida Ed25519 + ML-DSA-65. La documentación de límites evita presentar “PQC” como capacidad global.
8. **TQAF no quedó sólo en doctrina.** `lib/validation.ts` implementa niveles N1–N3, criterios TQAF-01–TQAF-10 y estados de evidencia; el capítulo 11 adopta los cinco niveles operativos. Es un contrato local, no una certificación.

---

## 5. Dónde falla o queda expuesto

1. **878 entradas BibTeX sin triaje.** No hay decisión registrada sobre si son irrelevantes, duplicadas, no verificables o candidatas. El volumen no es una prueba de cobertura.
2. **13 de 14 referencias núcleo sin incorporar.** `Bibliografia_nucleo_5_0.bib` no tiene una ficha de decisión por entrada. La brecha es de curación, no de espacio.
3. **19 encabezados de la enciclopedia local sin mapa.** No se comparó línea por línea si contienen evidencia única o sólo una redacción anterior. El riesgo es duplicar o perder contenido.
4. **El manual metodológico apunta a otro repositorio como implementación canónica.** El repositorio ya menciona `tamv-creator-intelligence` en el histórico, pero no tiene una ficha única que distinga catálogo, contrato, integración y duplicación.
5. **AudioCore/MusicGen/BullMQ no tiene registro de no adopción.** El diseño de un millón de caracteres no se convirtió en código ni en una decisión editorial explícita. Queda como propuesta externa no trazada.
6. **La auditoría del 60 % no se reconcilió con la suite actual.** El documento habla de 403/421 pruebas; el corte actual ejecuta 760. No hay tabla que explique si miden lo mismo, si el alcance cambió o si son universos distintos.
7. **Los archivos sensibles locales no tienen auditoría de exposición.** Se excluyeron de la extracción, pero el escaneo de secretos del repositorio no cubre archivos fuera de Git. La exclusión evita copiarlos; no certifica que el entorno local esté limpio.
8. **No hay registro de licencias por documento.** El corpus externo de ciberseguridad tiene condiciones académicas/no comerciales y licencias por ítem; el material local no tiene una ficha de derechos por archivo.
9. **ISA-FLOW y ONEX Native no se ejecutan aquí.** La suite T01–T20 y el caso empírico pertenecen a `tamv-creator-intelligence`; ONEX queda en especificación con anclaje MSR pendiente. El repositorio no debe presentarlos como capacidades propias.
10. **UAGP-1, EPO OPS y la constitución ejecutable no están integrados.** UAGP aparece como referencia `partial` y en documentos hermanos; EPO OPS sólo en un mapa de auditoría ajeno; `constitution.json` no se localizó. Son ausencias localizadas, no prueba de inexistencia global.
11. **La facturación no está ligada a BookPI.** La facturación observada es de membresías/Stripe; el BookPI del piloto registra evidencias y épocas Merkle, sin WORM ni anclaje externo acreditados.

---

## 6. Dónde el proyecto sigue perdido

1. Si las 403/421 pruebas de la auditoría del 30 de noviembre y las 760 del corte actual son comparables.
2. Si los 37 contratos de `tamv-creator-intelligence` están integrados, duplicados o son un producto separado.
3. Si las cinco skills propuestas en `analisis total...` corresponden a los packs de `lib/skills/` o a otra arquitectura.
4. Si Zenoh/Ditto y la Heptafederación son propuestas, requisitos o decisiones ya adoptadas en otro repositorio.
5. Si los 19 encabezados únicos de la enciclopedia local contienen evidencia que no esté ya en los capítulos 00–16.
6. Si las 878 entradas BibTeX sin coincidencia son relevantes para el proyecto o ruido de búsqueda.
7. La autoría, fecha, licencia y derechos de varios documentos locales; el hash no responde esas preguntas.
8. Si el “cierre 100” local se refiere a un subconjunto, a un entorno o a una definición distinta de “preparación”.
9. Si el piloto Python con firma híbrida se integrará con el piloto TypeScript y la capa v2, o quedará como artefacto separado sin contrato común.
10. Si ISA-FLOW/T01–T20 se ejecutará alguna vez sobre este repositorio y con qué datos, o si su alcance seguirá limitado a `tamv-creator-intelligence`.
11. Si ONEX Native y su anclaje MSR pasarán de especificación a implementación, y con qué evidencia de ejecución.

---

## 7. Decisiones de no incorporación

| Material | Decisión | Motivo |
|---|---|---|
| `all-papers.bib` (878 sin coincidencia) | No importar en bloque | Falta curación, deduplicación semántica y verificación por entrada. |
| `500-POINT-REAUDIT-V6.csv` | No importar | Pertenece a `background/isabella-repo`; su alcance no es este árbol. |
| `capabilities.json` de raíz | No importar | Inventario del proyecto hermano; no describe este repositorio. |
| Snapshot de 42 registros de memoria | No sustituir | IDs renombrados y registro extra sin evidencia versionada. |
| `paquetefinal.md` | No importar como implementación | Es un diseño; no hay código equivalente localizado. |
| `Enciclopedia_TAMV_final.md` | No tratar como canónica | Es una compilación anterior; la versión nativa 00–16 es la canónica. |
| Códigos de recuperación y secretos sellados | No extraer, no copiar, no indexar | Riesgo de seguridad; sólo se registra su existencia y su hash. |

---

## 8. Conclusión

El corpus local **no cambia el marcador de preparación**. Su valor es otro:

- Confirma que el repositorio ya había respondido a la auditoría del 60 %.
- Confirma que el corpus bibliográfico de 364 registros tiene una base local reconocible.
- Expone brechas de curación: 878 entradas sin triaje, 13 referencias núcleo sin incorporar y 19 encabezados sin mapa.
- Expone riesgos de alcance: documentos de proyectos hermanos que no deben transferirse.
- Expone límites de seguridad: archivos sensibles excluidos, pero no auditados.

La conclusión operativa es sobria: **hay más material del que el repositorio ha curado, pero no más capacidad demostrada de la que el repositorio ya declara**. Importar por volumen habría inflado la enciclopedia; registrar la procedencia y las brechas la hace más auditable.

---

## 9. Reproducibilidad y límites

- El manifiesto de extracción y los textos normalizados se conservaron en un área temporal fuera del repositorio; no se versionaron.
- La deduplicación fue por SHA-256 del contenido extraído. No sustituye una deduplicación semántica.
- La comparación bibliográfica fue por DOI y título normalizado; no reemplaza la consulta a Crossref, DataCite o Zenodo.
- La clasificación de documentos se hizo por muestreo y palabras clave; los documentos extensos no se leyeron íntegramente.
- No se ejecutó ningún documento local. Ninguna cifra local se promovió a resultado verificado.
- Este informe no acredita licencias, autoría, originalidad, calidad ni estado de producción.
