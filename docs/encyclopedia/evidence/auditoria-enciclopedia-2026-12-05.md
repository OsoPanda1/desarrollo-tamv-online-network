# Auditoría de la enciclopedia TAMV Online Network · 2026-12-05

**Estado:** auditoría parcial y honesta. No es una verificación completa. Ningún capítulo queda declarado “100 % verificado”.

## 1. Alcance real de esta revisión

| Área | Revisado en esta sesión | Límite |
|---|---|---|
| Capítulos del repo (33 archivos, ~429 KB) | Estructura, índice, brechas declaradas, consistencia con evidencia | No se leyó cada párrafo ni se reejecutaron las pruebas de cada afirmación técnica. |
| Documento adjunto `Enciclopedia_TAMV_real_final.md` (339 encabezados) | Comparación de encabezados contra los capítulos | Comparación literal de títulos; no contenido línea por línea. |
| Registro de afirmaciones (65) y brechas (40) | Lectura de estados y de conflictos | No se cerró ninguna brecha. |
| Bibliografía | 4 DOI pendientes buscados en la web; 2 estándares citados confirmados | 1247 registros importados siguen sin verificar contra Crossref/DataCite. |
| Web | Búsqueda con WebSearch | Búsqueda no es resolución de DOI; no se consultaron APIs de Crossref, DataCite ni Zenodo. |

## 2. Hallazgos

### 2.1 Contenido recuperable del documento adjunto
El adjunto tiene 19 secciones que no aparecen literalmente en los capítulos del repo. Son candidatas a incorporarse tras revisión:

- Cómo leer esta enciclopedia; criterios de inclusión y exclusiones; estructura.
- 1.1 Contradicciones entre fuentes.
- 1.2 Certificaciones, auditorías y reconocimientos que no son lo que parecen.
- 1.3 Afirmaciones sobre el entorno externo que requieren fuente primaria.
- 1.4 Cifras con denominador ausente.
- 1.5 Estado de los identificadores.
- Acceso público, membresías y sostenibilidad.
- 4.1 Nodo piloto MSR en Python; 4.2 Atlas Ω∞ HCU; 4.3 Prototipo de firma cuántica; 4.4 Anubis Sentinel (excluido).
- Seis secciones de documentos de origen (ontología, gobernanza LATAMV/CROWN, motor cognitivo Isabella, criptografía/TPVA, accesibilidad, índice bibliográfico).

Que una sección falte en el repo no significa que su contenido sea incorrecto. Tampoco significa que deba entrar tal cual: varias contienen afirmaciones que el propio registro marca como abiertas.

### 2.2 Conflictos registrados que siguen abiertos
- **C-022:** el DOI `10.5281/zenodo.19436662` tiene atribuciones incompatibles. No se resolvió.
- **C-049:** `MANUAL-CIERRE-100.md` declara un cierre 100 %, pero reconoce no haber ejecutado suite ni build. La cifra no se adopta.
- **C-051:** el snapshot de memoria operativa tiene 42 registros frente a 41.

### 2.3 Bibliografía
- Los cuatro DOI pendientes de la importación no se confirmaron en la web (ver `bibliography-expansion-2026-12-05.md`, sección 5).
- Confirmados: ISO/IEC 42001:2023 (iso.org/standard/42001) y NIST AI RMF 1.0 / AI 100-1 (nvlpubs.nist.gov).
- El DOI del “Reporte sobre la Arquitectura…” no aparece en búsqueda; coincide con el conflicto C-022.

## 3. Para qué sirve la enciclopedia y a quién

Según su propio README y la guía de consulta (capítulo 06):

- **Para qué:** organizar definiciones, diseños, contratos, implementaciones observables, pruebas, referencias, decisiones y asuntos abiertos de TAMV Online Network. Su función es que cualquiera pueda rastrear de dónde sale cada afirmación y qué tan respaldada está.
- **Para quién:**
  - Usuarios generales, que buscan qué es el proyecto y qué no ha demostrado.
  - Creadores y autores, que necesitan saber cómo citar y atribuir.
  - Investigadores, que usan la metodología de evidencia y los DOI.
  - Desarrolladores, que necesitan saber qué está implementado frente a lo solo declarado.
  - Integradores externos y responsables de gobernanza u operaciones.
- **Por qué es importante:** en un proyecto que mezcla diseño, implementación parcial y propuestas, la enciclopedia separa lo verificado de lo prometido. Sin esa separación, un lector podría tomar una arquitectura declarada por una capacidad operativa. Es el mecanismo que evita sobrevender.
- **Lo que no es:** no es una aprobación institucional, ni revisión por pares, ni garantía de seguridad. Lo dice ella misma.

## 4. Qué falta para acercarse a “completa” y verificada

1. Verificar metadatos de la muestra de DOI en Crossref y DataCite, empezando por los 364 del corpus de soberanía y los 1247 importados.
2. Resolver C-022 con el registro original de Zenodo.
3. Decidir qué secciones del adjunto entran, después de revisar sus afirmaciones contra el registro.
4. Obtener logs de CI y acceso al registro npm para validar el build y las pruebas; sin eso no se puede declarar “verificado” el estado técnico.
5. Revisión editorial humana capítulo por capítulo, que la propia enciclopedia exige antes de declararse canónica.

Una verificación completa de todos los registros excede lo que puede hacerse en una sola sesión. Propongo hacerla por lotes con registros de estado explícito.
