# Revisión de coherencia de la enciclopedia · 2026-12-05

**Alcance:** unificación de conteos, versiones, numeración y cifras contradictorias entre capítulos, lector, buscador, sitemap y pruebas. **No es una expansión de contenido ni una verificación externa completa.**

## 1. Decisiones

| Tema | Valores encontrados | Decisión | Motivo |
|---|---|---|---|
| Número de capítulos | 17 (00–16) en el lector y el README; un documento dice 17; no hay ninguna mención de 19 | **18 capítulos canónicos (00–17)** | Regla de número más alto. El HCU necesitaba número propio (ver siguiente fila). |
| Capítulo 12 | El README lo asigna a "Taxonomías alternativas"; el archivo HCU también es el 12 | El HCU pasa a **capítulo 17**; el 12 se mantiene | Evitar dos capítulos con el mismo número. |
| Capítulo HCU | No estaba en el índice ni en el lector | Añadido al índice, al lector, al buscador, al sitemap y al registro | Sin índice no era navegable. |
| Versión editorial | README y capítulo 11 decían 0.5.0 | **0.6.0** | Se añadió un capítulo. |
| Versión 1.0.0 en capítulos 10, 11 y 16 | Versión de cada documento | Sin cambio | Es otra escala: versión del documento, no editorial. |
| HCU, cifras | "Seis dominios" y "siete dominios" sin calificar | Dos semillas nombradas: **histórica** (6 dominios, 26 átomos, 8 hiperaristas) y **federada sintética** (7 dominios, 21 átomos, 21 relaciones) | Las dos existen en `data/seed/`; no son equivalentes. |
| Archivos con número repetido | 13 archivos heredados | Conservados como **legado** | La brecha 14 de `known-gaps.md` exige comprobar enlaces antes de eliminar. |

## 2. Cambios aplicados

- **README:** fila del capítulo 17, versión 0.6.0, sección "Registro de capítulos".
- **Lector** (`app/enciclopedia/[slug]/page.tsx`), **buscador** (`components/encyclopedia/encyclopedia-library.tsx`) y **sitemap** (`app/sitemap.ts`): entradas para el capítulo 17.
- **Registro** `evidence/chapter-registry.json`: fuente única de la lista canónica y del estado de los 13 archivos de legado.
- **Test** `tests/encyclopedia-coherence.test.mjs` (7 pruebas): valida registro, README, lector, buscador, sitemap, títulos H1, conteos y calificación de cifras HCU. `tests/encyclopedia-native.test.mjs` actualizado de 17 a 18 capítulos.
- **Calificación HCU** en 00, 02, 04, 09, 10, 11, 12 y 16: cada mención de "seis dominios" dice ahora que es la semilla histórica.
- **Nota fechada** en el registro de validación de 2026-12-04. No se reescribió la historia.

## 3. Lo que no está hecho

1. **Expansión de contenido:** las 19 secciones del documento adjunto `Enciclopedia_TAMV_real_final.md` que no aparecen en los capítulos siguen sin integrar. Requieren revisar sus afirmaciones contra el registro de evidencia antes de entrar.
2. **Legado (13 archivos):** no se fusionaron ni eliminaron. La mayoría tiene como "sucesor" solo el mismo número; eso no significa que el contenido sea equivalente.
3. **Verificación externa:** los DOI del corpus (364 y 1247 importados) no se han cotejado en Crossref ni DataCite.
4. **Conflictos abiertos:** C-022 (DOI de Zenodo con atribución contradictoria), C-049 (cierre "100 %" no ejecutado) y C-051 (memoria operativa 42 frente a 41).
5. **Revisión editorial humana**, que la propia enciclopedia exige antes de declararse canónica.

## 4. Estado de publicación

El PR #108 fue fusionado a `main` el 2026-12-05 a las 09:16 UTC por OsoPanda1 (merge commit `0df70f5`). Estos cambios de coherencia **no están publicados**: quedan en la rama local. Subirlos requiere un PR nuevo, que necesita aprobación explícita.

## 5. Actualización: fusión de archivos heredados

- Los 13 archivos heredados se retiraron del árbol. Su contenido íntegro está en el **capítulo 20** (anexos no canónicos), con etiqueta git `archivo-enciclopedia-antes-unificacion-2026-12-05` para recuperación.
- Se añaden los capítulos **18** (registro de integración), **19** (177 secciones pendientes de revisión) y **20** (citas y anexos no canónicos). Total: **21 capítulos (00–20)**.
- Referencias de trazabilidad C-038 y C-043 redirigidas al anexo 20.13.
- Los registros JSON con fecha que citan rutas heredadas no se editaron: son instantáneas históricas.
