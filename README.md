# TAMV Online Network

TAMV Online Network es una plataforma en evolución para investigación, colaboración, gobernanza y preservación de evidencia digital. Este repositorio contiene una aplicación Next.js, APIs, componentes, bibliotecas de dominio, migraciones SQL y pruebas de contrato.

> **Límite de estado:** presencia de código o documentación no demuestra por sí sola que una función esté desplegada, configurada o validada en producción. Para cada entrega, vincular el SHA candidato con pruebas ejecutadas, migraciones verificadas y evidencia real del entorno.

## Inicio rápido

### Requisitos

- Node.js 22 o superior.
- pnpm 12.16.1 (versión declarada en `package.json`).
- PostgreSQL solo para comprobar rutas o funciones que dependen de persistencia.

### Instalación y validación local

```bash
pnpm install --frozen-lockfile
pnpm env:check
pnpm test
pnpm typecheck
pnpm build
```

No se ha de interpretar un comando listado aquí como resultado de una ejecución. Registra el SHA, la fecha y el resultado real de cada comprobación. Para una validación de base de datos, empieza con `pnpm db:preflight` y `pnpm db:migrate` (plan de solo lectura). La aplicación de cambios requiere el digest de un plan revisado y la configuración autorizada del entorno.

## Navegación oficial

- [Índice canónico de toda la documentación](docs/README.md).
- [Referencia técnica detallada](docs/overview/technical-reference.md): capítulos íntegros de arquitectura, módulos, APIs, seguridad, operaciones y limitaciones.
- [Auditoría de repositorio — corte 2026-12-01](docs/audits/repository-audit-2026-12-01.md).
- [Documentación de base de datos y migraciones](docs/database/migrations.md).
- [Puertas de liberación](docs/security/release-gates.md).
- [Verificación de despliegue](docs/production/deployment-verification.md).
- [Contrato MSR v2](docs/architecture/msr-v2.md) y [API transaccional MSR](docs/architecture/msr-v2-transactional-api.md).
- [Contrato TPVA Receipt v1](docs/specs/tpva-receipt-v1.md) y [vectores de prueba](docs/specs/tpva-test-vectors/README.md).
- [Seguridad y reporte responsable de vulnerabilidades](SECURITY.md).
- [Contribución](CONTRIBUTING.md), [conducta](CODE_OF_CONDUCT.md) y [licencias](LICENSES.md).

## Mapa del repositorio

| Ruta | Responsabilidad |
|---|---|
| `app/` | Páginas y rutas de API del App Router. |
| `components/` | Componentes visuales y de interacción. |
| `lib/` | Dominio, autenticación, gobernanza, persistencia, verificación y servicios. |
| `migrations/` | Migraciones PostgreSQL versionadas e inmutables una vez aplicadas. |
| `scripts/` | Validación, auditoría, generación de evidencia y operaciones controladas. |
| `tests/` | Pruebas de contrato, unidad, integración local y regresión. |
| `docs/` | Especificaciones, arquitectura, auditoría, operación y estrategia. |
| `WEBINSTITUCIONAL-TAMVONLINE/` | Sitio estático institucional con herramientas y activos propios. |
| `tamv-msr/` y `govcard_unified/` | Implementaciones auxiliares en Python con ciclos de prueba independientes. |

## Capítulos de la referencia técnica

Las siguientes anclas se conservan para enlaces existentes; el contenido completo reside en la [referencia técnica detallada](docs/overview/technical-reference.md).

## Cómo leer este repositorio

Consulta el [índice canónico](docs/README.md) para distinguir código actual, contratos, auditorías fechadas y objetivos.

## Qué es hoy

La versión vigente debe determinarse desde el commit y las pruebas que se ejecutan sobre él; no desde métricas históricas.

## Arquitectura y stack

La arquitectura detallada y las fronteras entre módulos están en la [referencia técnica](docs/overview/technical-reference.md) y en los contratos por área.

### Organización del código

Consulta el mapa anterior y la [referencia técnica](docs/overview/technical-reference.md).

## Superficies de la aplicación

Consulta el [inventario técnico detallado](docs/overview/technical-reference.md).

## HCU y visualización territorial

Consulta la documentación de [arquitectura HCU](docs/architecture/hcu-observatory-v2.md), el Observatorio HCU y su mapa `graph.js` de visualización territorial, y el capítulo HCU de la [referencia técnica](docs/overview/technical-reference.md). El Observatorio HCU no se sincroniza automáticamente con la base de datos operativa.

## Isabella — ISA-API v.GENESIS

Consulta el capítulo Isabella de la [referencia técnica](docs/overview/technical-reference.md) y las pruebas de contrato correspondientes.

## MSR — recibos verificables y gobernanza ejecutable

La documentación vigente es [MSR v2](docs/architecture/msr-v2.md), [API transaccional](docs/architecture/msr-v2-transactional-api.md) y [verificación HTTP](docs/architecture/msr-v2-http-verification.md).

### Nodo piloto (`lib/msr/`)

Consulta el capítulo MSR de la [referencia técnica](docs/overview/technical-reference.md).

### MSR v2 (`lib/msr/v2/`)

Consulta [MSR v2](docs/architecture/msr-v2.md) y su [API transaccional](docs/architecture/msr-v2-transactional-api.md).

## Soberanía digital y gobernanza de IA

Consulta [gobernanza](docs/governance/) y [seguridad](docs/security/).

### Bibliografía y procedencia

Consulta [investigación y evidencias](docs/research/) y [estándares](docs/standards/).

### Auditoría externa: límite operativo

La existencia de un plan o solicitud de auditoría no demuestra una auditoría externa concluida. Ver [límites de liberación](docs/security/release-gates.md).

## Gobernanza, procedencia y evidencia

Consulta [governance/](docs/governance/), [evidence/](docs/evidence/) y [specs/](docs/specs/).

### Unificación nativa

Consulta la [documentación de evolución y unificación](docs/governance/operational-unification.md).

### Runtime de agentes gobernados

Consulta el código en `lib/governance/agent-runtime/` y su contrato en la [referencia técnica](docs/overview/technical-reference.md).

### LATAMV 2.0

Consulta [especificación LATAMV v2](docs/governance/latamv-v2-specification.md).

### TPVA, CEV y estándar de integridad

Consulta el [contrato TPVA Receipt v1](docs/specs/tpva-receipt-v1.md) y sus [vectores](docs/specs/tpva-test-vectors/README.md).

### `govcard_unified`

Consulta el [README del paquete](govcard_unified/README.md) y ejecuta su suite Python por separado.

## API pública y federación

Consulta el [contrato OpenAPI](docs/api/openapi-v1-ecosystem.yaml), la [guía pública](docs/api/public-api-quickstart.md) y la documentación de federación.

### Snapshots de Hugging Face

Consulta los snapshots y sus límites en [evidence/](docs/evidence/).

## Base de datos y operaciones

La secuencia de migraciones, el preflight y el mecanismo de confirmación están descritos en [database/migrations.md](docs/database/migrations.md).

## Desarrollo local

Sigue los comandos de inicio rápido al comienzo y el [runbook de producción](docs/production/).

### Requisitos

Node.js 22+ y pnpm 12.16.1; los proveedores externos y PostgreSQL dependen de la configuración del entorno.

### Instalación y comandos

Ejecuta la instalación bloqueada, después tests, typecheck y build; guarda los logs para el mismo SHA.

### Variables de entorno

Usa [.env.example](.env.example) como inventario; nunca copies valores secretos de un entorno real a documentación o al repositorio.

## Colaboración gobernada

Consulta [collaboration/](docs/collaboration/) y las rutas API registradas bajo `app/api/v1/collaboration/`.

## Seguridad y preparación para producción

El estado solo es válido para el SHA, el entorno y las pruebas observadas. Consulta [release gates](docs/security/release-gates.md), [verificación de despliegue](docs/production/deployment-verification.md) y [readiness](docs/production/readiness-scorecard.md).

## Validación local histórica — no corresponde al head actual

Los resultados fechados que siguen en documentos históricos son evidencia del corte que indican; no deben presentarse como ejecución del commit actual.

### Marcador de preparación

Consulta el [marcador generado](docs/production/readiness-scorecard.md) y la fecha/evidencia que lo acompaña.

### Verificación de despliegue

Consulta [deployment-verification.md](docs/production/deployment-verification.md).

### Capa nativa de skills

Consulta `lib/skills/` y las pruebas correspondientes.

### Superficies cableadas en esta revisión

Consulta el inventario de rutas y módulos en la [referencia técnica](docs/overview/technical-reference.md).

## Membresías y pagos

Consulta el [runbook de membresías y facturación](docs/production/membership-billing-runbook.md). La existencia de rutas de checkout no demuestra que Stripe esté configurado ni que se hayan completado transacciones reales. Para sostener la investigación independiente y el mantenimiento de herramientas digitales y documentación, consulta el apoyo institucional en `/apoyar` y las membresías en `/membresias`.

## Pruebas visuales

Las capturas y verificaciones visuales deben registrar navegador, viewport, fecha y SHA; una compilación correcta no sustituye pruebas visuales.

## Licenciamiento híbrido y derechos

La licencia del código original es Apache-2.0 (`LICENSE`) y la documentación propia se distribuye bajo CC BY 4.0 (`LICENSE-DOCS`). Consulta [LICENSES.md](LICENSES.md), [estado de licencias](docs/governance/licensing-status.md) y [plan jurídico](docs/legal/LICENSING-IMPLEMENTATION-PLAN.md). Las notas de trabajo no equivalen a una opinión legal.

## Limitaciones conocidas

Los límites de implementación, la deuda abierta y los gates de release deben leerse en la auditoría del corte actual y en cada contrato de módulo. No afirmar despliegue, consenso distribuido, anclaje externo o verificación independiente sin evidencia.

## Seguridad de secretos y activos visuales

Nunca comprometas secretos ni claves privadas. Consulta [SECURITY.md](SECURITY.md) y ejecuta `pnpm security:secrets`.

## Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), el [índice documental](docs/README.md) y el [template de pull request](.github/PULL_REQUEST_TEMPLATE.md). Describe el comportamiento observado, el test añadido y cualquier gate aún pendiente.


## Enciclopedia de conocimiento nativo

Consulta la [Enciclopedia de Conocimiento Nativo de TAMV](docs/encyclopedia/README.md), con trazabilidad documental, registros de evidencia y límites de verificación.
