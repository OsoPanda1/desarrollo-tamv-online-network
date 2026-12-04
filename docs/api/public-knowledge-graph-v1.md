# API pública de grafo de conocimiento — v1

**Ruta:** `GET /api/public/knowledge-graph`  
**Formato:** JSON-LD (`application/ld+json`)  
**Acceso:** público, solo lectura  
**Estado:** implementación en repositorio; ejecución de pruebas, build y despliegue deben verificarse por commit.

La raíz de la respuesta declara `schemaVersion: tamv-public-knowledge-graph/v1`, el corte del registro, `nodeCount` y `relationCount`.

## Propósito

Publicar una vista legible por máquinas del inventario de conocimiento que ya está versionado en el repositorio. La API une afirmaciones, fuentes, referencias externas, catálogos públicos de repositorios, descubrimiento externo, bibliografía y dos modelos HCU que deben conservar identidades y estados separados.

La ruta interactiva `/multiverso` consume esta API para buscar registros, filtrar por tipo e inspeccionar relaciones explícitas. La API no devuelve texto completo de artículos protegidos ni incluye resultados de repositorios privados. Publica metadatos permitidos y enlaces de procedencia. El hecho de aparecer en el grafo no equivale a validación científica, revisión por pares, auditoría de seguridad ni integración operativa.

## Fuentes de datos

| Registro | Cobertura del corte | Interpretación |
|---|---|---|
| `source-register.json` | Fuentes internas y referencias externas | Registro de procedencia; no es certificación. |
| `claims-register.json` | Afirmaciones del proyecto con estado, limitaciones y fuentes | Los estados históricos se conservan; la evidencia no se infiere de un enlace. |
| `related-public-repositories.json` | Ocho repositorios citados por el contrato y candidatos públicos descubiertos | Se deduplican repositorios por nombre; el catálogo no prueba licencia, salud ni integración. |
| `external-discovery-register.json` | 51 registros de fuentes públicas descubiertas | Son metadatos de descubrimiento, no contenido íntegro ni validación independiente. |
| `digital-sovereignty-bibliography.json` | 364 registros bibliográficos | Corpus editorial declarado no exhaustivo ni completamente verificado. |
| `hcu-federation-model.json` | Siete dominios, 21 átomos y 21 relaciones | Modelo de simulación sintético/provisional; valores no son mediciones. |
| `hcu-graph.json` | Seis dominios, 26 átomos y ocho hiperaristas | Semilla histórica no aplicada a la base de datos; las hiperaristas siguen siendo hipótesis y la nota de origen indica que no tienen fuente válida. |

Los registros se leen del commit desplegado. Cada publicación debe fijar su SHA y fecha de corte para permitir comparación entre versiones. Para el snapshot de registros con corte 2026-12-03, la proyección esperada es de **672 nodos y 680 relaciones**: 40 fuentes internas, 48 referencias externas, 40 afirmaciones, 38 repositorios deduplicados, 51 registros de descubrimiento, 364 registros bibliográficos y los dos modelos HCU separados. La suite contiene aserciones de recuento para detectar omisiones accidentales.

## Tipos de nodo

- `tamv:Claim`: afirmación registrada, estado, limitación y commit de origen si consta.
- `tamv:InternalSource` / `tamv:ExternalReference`: fuente del proyecto o referencia externa.
- `tamv:RepositoryRecord`: repositorio catalogado, alcance del catálogo y estado de auditoría.
- `tamv:ExternalDiscoveryRecord`: fuente pública descubierta, URL, plataforma y limitaciones.
- `tamv:BibliographicRecord`: metadatos bibliográficos; por defecto se etiqueta como no plenamente verificado.
- `tamv:HcuModel`, `tamv:HcuDomain`, `tamv:HcuAtom`, `tamv:HcuHypothesisEdge`: versiones de modelos HCU, con el estado sintético/histórico expuesto.

## Relaciones

Las relaciones son nodos `tamv:KnowledgeRelation` con `subject`, `predicate` y `object`:

- `supportedBy`: afirmación → fuente registrada.
- `cataloguedBy`: recurso → registro/catálogo que lo enumera.
- `definedBy`: modelo → archivo semilla.
- `partOfModel`: dominio o hiperarista → modelo.
- `belongsToDomain`: átomo → dominio.
- `hasSourceAtom` / `hasTargetAtom`: hiperarista → átomos de origen/destino.

No existe confianza transitiva automática. Una relación bibliográfica no significa que el equipo de TAMV haya verificado el contenido de la fuente; una relación de procedencia no demuestra que la afirmación sea verdadera.

## Transporte y caché

- Respuesta 200: grafo JSON-LD.
- Respuesta 304: si `If-None-Match` coincide con el ETag, incluyendo listas de validadores y validadores débiles.
- Respuesta 503: si los registros no pueden leerse o validar; no expone detalles internos.
- ETag: SHA-256 de la representación serializada. Sirve para detección de cambios y caché; no es firma, sello de tiempo independiente ni prueba de veracidad.
- Caché declarada: navegador 300 s, CDN 900 s y stale-while-revalidate 3600 s.
- CORS: origen abierto para facilitar consulta pública; `OPTIONS` declara `GET, OPTIONS` y permite `Accept, If-None-Match` en preflight. No se expone operación de escritura.
- Los IDs del grafo usan el espacio de nombres `https://tamv.online/knowledge/`; la resolución HTTP individual de cada ID debe considerarse pendiente hasta verificarse en el dominio público.

## Ejemplo de consumo

```bash
curl -H 'Accept: application/ld+json' https://tamv.online/api/public/knowledge-graph
```

Las rutas públicas `/enciclopedia` y `/multiverso` se incluyen en el sitemap. El dominio y la ruta API anteriores son el destino previsto; la respuesta de producción debe probarse después del despliegue. En una prueba local puede consultarse `http://localhost:3000/api/public/knowledge-graph`.

## Privacidad y derechos

La proyección utiliza una lista permitida de campos. Excluye resultados privados del catálogo de repositorios y no copia texto completo de publicaciones. Antes de añadir una fuente o dataset se deben revisar licencia, consentimiento, derechos colectivos, datos personales y sensibilidad cultural. La presencia de un enlace público no autoriza a republicar el contenido enlazado.

## Puertas de aceptación

- [ ] Registros JSON válidos y IDs únicos.
- [ ] Todas las relaciones resuelven a nodos existentes.
- [ ] Los dos modelos HCU se mantienen separados y etiquetados.
- [ ] Las entradas privadas quedan excluidas.
- [ ] La bibliografía mantiene sus flags de metadata y su estado no verificado.
- [ ] La suite `pnpm test`, `pnpm typecheck` y `pnpm build` pasan en el mismo SHA.
- [ ] La respuesta real del entorno desplegado se valida como JSON-LD, incluye ETag y se asocia al commit servido.
