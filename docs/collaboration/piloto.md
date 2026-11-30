# Piloto de colaboración: Isabella Terminus V6

Isabella Terminus V6 es el único proyecto definido en estado `pilot` por la siembra. Los otros ocho proyectos quedan `paused` al aplicar `0008`. El piloto no está iniciado: la migración no está aplicada, el webhook no está instalado y no hay evidencia de aceptaciones CLA autenticadas de personas reales. Tampoco hay evidencia de despliegue productivo, piloto real, deuda técnica cero ni operación 24/7.

## Portafolio después de aplicar 0008

| Proyecto | Repositorio staging configurado | Estado | Alcance externo |
|---|---|---|---|
| Isabella Terminus V6 | `isabella-terminus-v6-staging` | `pilot` | `connectors/**`, `sdk/**` |
| Método 4L | `metodo-4l-staging` | `paused` | `content/templates/**`, `docs/procesos/**`, `ui/copy/**` |
| Aegis | `aegis-staging` | `paused` | `components/security-dashboard/**`, `config/alert-rules/**` |
| RDM Digital | `rdm-digital-staging` | `paused` | `components/ui/**`, `content/flows/**` |
| Atlas TAMV | `atlas-tamv-staging` | `paused` | `report-templates/**`, `components/data-visualization/**` |
| Litle | `litle-staging` | `paused` | `components/ux/**`, `content/modules/**` |
| Xclusive | `xclusive-staging` | `paused` | `modules/product-experience/**` |
| TAMV Intelligence Creator | `tamv-intelligence-creator-staging` | `paused` | `components/creation-tool/**`, `automation/templates/**` |
| Play and Go | `play-and-go-staging` | `paused` | `modules/interaction/**`, `content/**` |

Estos valores son la siembra SQL, no una prueba de que los repositorios o despliegues existan.

## Alcance de Isabella

El alcance externo de Isabella Terminus V6 se limita a conectores y SDK. Quedan fuera:

- el núcleo de Isabella;
- identidad y secretos;
- infraestructura y despliegue;
- datos personales o confidenciales;
- modelos, pesos y credenciales;
- cambios en las flags obligatorias de revisión o escaneo.

Las rutas de contribución deben caber en `connectors/**` o `sdk/**`. Una concesión no puede ampliar ese alcance.

## Criterios de entrada

- [ ] `0008` aplicada en staging mediante plan, digest y tracker; backup y restauración verificados.
- [ ] Los nueve proyectos aparecen con los estados de la siembra.
- [ ] `pnpm test`, `pnpm typecheck` y `pnpm build` ejecutados y asociados al SHA candidato.
- [ ] El preflight complementario ejecutado, reconociendo que no valida las tablas nuevas.
- [ ] CLA `TAMV-CLA-1.0.0` revisado jurídicamente y texto/hash visibles antes de aceptar.
- [ ] Identidades administradoras activas y con CLA vigente; GitHub verificado para el proponente que sincronice o firme PR.
- [ ] Al menos dos revisores independientes disponibles para las cuatro categorías externas.
- [ ] OAuth configurado fuera del repositorio.
- [ ] `GITHUB_TOKEN` configurado fuera del repositorio y con permisos de lectura para snapshots API de PR, archivos y blobs.
- [ ] Webhook instalado fuera del repositorio, con secreto y allowlist de staging verificados.
- [ ] Branch protection y controles de merge configurados en GitHub.
- [ ] `/portal/colaboracion` verificada en navegador con PostgreSQL disponible y una sesión autorizada, incluido el retorno del callback OAuth. La página existe en código, pero esa verificación sigue pendiente.
- [ ] Procedimiento para detectar y repetir evidencia ante cambios de PR, head o base.
- [ ] Plan de reversión y responsables identificados.

## Secuencia del piloto

1. Verificar proyectos y estados después de la migración.
2. Registrar la identidad del colaborador de prueba y su CLA; no usar nombres reales como ejemplos aceptados sin evidencia.
3. Crear una concesión temporal, por ejemplo `external_cocreator`, limitada a `connectors/**` o `sdk/**`.
4. Crear una contribución pequeña y reproducible.
5. Avanzar por `submitted → analysis → development`.
6. Abrir el PR de staging o vincular su URL canónica y sincronizar con `POST /api/v1/collaboration/contributions/{id}/github/sync`; el cuerpo JSON es opcional y admite `{ pullRequestUrl }`. También puede usarse una entrega firmada del webhook.
7. Ejecutar el escaneo con `{ contributionId, connectorManifest? }` sobre archivos y blobs reales de GitHub. No se envían archivos del cliente; se exige `GITHUB_TOKEN`, PR abierto y head/base vigentes.
8. Pasar a `review` y obtener `security`, `license`, `interface` y `general` sobre la misma revisión.
9. Comprobar independencia, conflictos, PR vinculado y evidencia head/base/diff.
10. Autorizar y fusionar; el webhook verifica merge, `diffSha256` y evidencia antes de pasar a `migration`.
11. Si el diff de GitHub clasifica migración como `required`, registrar migración staging y producción mediante el proceso autorizado.
12. Desplegar mediante el proceso autorizado y registrar promoción `promoted` y `verified`.
13. Cerrar la contribución sólo con promoción productiva verificada.

Un cambio de PR, head o base invalida la evidencia, incrementa la revisión y regresa a `development`; deben repetirse sincronización, escaneo y revisiones. Un plan de promoción `failed` puede sustituirse por uno nuevo; los planes activos stale se marcan `failed` con razón `stale_evidence` antes del reemplazo.

Una prueba puede detenerse antes de producción, pero entonces debe quedar documentada como piloto de staging y no como contribución cerrada.

## Criterios de salida

- [ ] Al menos una contribución recorre el flujo previsto con evidencia por SHA.
- [ ] El escaneo `TAMV-STATIC-SCAN-1.1.0` y sus límites quedan registrados; no se afirmará certificación.
- [ ] La evidencia incluye revisión, repositorio, número de PR, `headSha`, `baseSha`, `diffSha256` y `scanEvidenceSha256`.
- [ ] Las cuatro revisiones externas son actuales y existen al menos dos revisores independientes.
- [ ] La sincronización API obtiene archivos/blobs de GitHub y el webhook procesa una entrega real y una reintentación sin duplicar efectos.
- [ ] La autorización y quien solicitó el plan son personas distintas.
- [ ] La migración y la promoción, cuando apliquen, tienen evidencia `verified`.
- [ ] Un plan de promoción stale puede sustituirse sin conservar como vigente la evidencia anterior.
- [ ] El cierre sólo ocurre con promoción productiva verificada.
- [ ] La cadena de eventos se verifica dentro de su límite y se documenta su alcance.
- [ ] Se registran incidentes, cambios de PR/SHA, rechazos y reversiones.
- [ ] No se afirman certificación, autoría, verdad, firma externa ni anclaje externo a partir de la hash-chain.

## Métricas del piloto

Registrar sin publicar datos personales:

- contribuciones recibidas, rechazadas y avanzadas;
- tiempo por etapa;
- hallazgos del escáner y correcciones;
- número de revisores independientes;
- cambios de PR/SHA y revisiones repetidas;
- sincronizaciones API y entregas duplicadas o ignoradas del webhook;
- sustituciones de planes de promoción stale;
- incidentes y acciones de reversión.

No usar porcentajes de avance ni métricas de producción sin medición reproducible.

## Pendientes explícitos

- Aplicar y verificar `0008` en un entorno autorizado.
- Ejecutar pruebas, typecheck y build del SHA candidato.
- Revisar jurídicamente el CLA y el tratamiento de datos.
- Instalar y configurar el webhook fuera del repositorio.
- Configurar `GITHUB_TOKEN` fuera del repositorio para snapshots API.
- Configurar OAuth y verificar `/portal/colaboracion` en navegador con PostgreSQL local disponible y una sesión autorizada; la página existe en código, pero la verificación sigue pendiente.
- Verificar branch protection, allowlist y procedimiento ante cambios de PR, head o base.
- Validar el esquema de colaboración más allá del preflight actual.
- Realizar revisión de seguridad externa antes de ampliar el piloto.
- No activar los otros ocho proyectos sin una decisión y un cambio revisado.
- No afirmar despliegue, pilotos reales, deuda técnica cero, producción total ni operación 24/7.
