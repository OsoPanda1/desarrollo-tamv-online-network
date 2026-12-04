# Portafolio público OsoPanda1 — evaluación de reutilización para TAMV core

- **Corte de inspección:** 2026-12-04 (repositorios y README visibles mediante GitHub).
- **Alcance:** triage inicial del material público; no es auditoría completa de cada árbol, dependencia, historial, titularidad ni licencia de todos los repositorios.
- **Regla:** disponibilidad pública en GitHub no equivale a permiso de copiar. Antes de portar código, comprobar la licencia SPDX del commit/archivo, avisos, procedencia, dependencias, derechos y compatibilidad en el destino. Si falta permiso claro, no copiar; se pueden documentar ideas y diseñar una implementación independiente compatible.

## Hallazgos iniciales

| Repositorio | Evidencia inspeccionada | Decisión de integración para este repo |
|---|---|---|
| [`desarrollo-tamv-online-network`](https://github.com/OsoPanda1/desarrollo-tamv-online-network) | Core actual; `README.md`, `package.json`, `lib/isabella/`, `lib/governance/`, `lib/msr/`, `docs/`, pruebas y workflows. Licencias raíz distinguen Apache-2.0 y CC BY 4.0, con excepciones/activos a revisar. | Fuente de verdad de este producto. Extender módulos existentes; no hacer una segunda implementación conceptual de CROWN/MSR/Isabella sin ADR y tests. |
| [`ISABELLA-VERSION-TERMINUS-V6`](https://github.com/OsoPanda1/ISABELLA-VERSION-TERMINUS-V6) | README declara licencia propietaria, todos los derechos reservados; runtime y protocolos tienen límites explícitos y partes no desplegadas. | **No importar ni copiar código, esquemas, prompts, imágenes o documentos** sin permiso escrito/licencia compatible. Reutilizar únicamente conceptos abstractos o contratos públicos cuando no se copie expresión protegida; documentar diseño independiente. |
| [`utamv-academic-core`](https://github.com/OsoPanda1/utamv-academic-core) | README describe React/Vite/Supabase y declara “Uso interno UTAMV / TAMV salvo indicación contraria”; incluye migraciones/RLS/pagos. | Sin concesión clara de reutilización abierta en la evidencia revisada. No copiar componentes, migraciones, datos ni credenciales. Si interesa, portar requisitos con especificación nueva y aprobación del titular. |
| [`tamv-documentacion`](https://github.com/OsoPanda1/tamv-documentacion) | README presenta el proyecto territorial y uso interno salvo indicación contraria; menciona identidad visual y datos culturales. | No importar código ni contenido hasta verificar licencia archivo por archivo, especialmente marca, música, fotografías, folklore y datos territoriales. Reutilizar sólo recursos expresamente licenciados con atribución y consentimiento donde aplique. |
| [`rdm-digital-hub`](https://github.com/OsoPanda1/rdm-digital-hub) | README identifica módulos en desarrollo; reconoce integraciones no listas y dice que la licencia debe definirse explícitamente en `LICENSE`, con advertencia sobre una licencia CROWN aún por materializar. | No asumir código open source por badges o textos de aspiración. Resolver licencia y procedencia antes de cualquier cherry-pick/copia. Cualquier integración requeriría contrato y prueba; no sincronizar sistemas por coincidencia de nombres. |
| [`WEBINSTITUCIONAL-TAMVONLINE`](https://github.com/OsoPanda1/WEBINSTITUCIONAL-TAMVONLINE) | README declara MIT para código del micrositio, fuentes con OFL y logotipos reservados; el micrositio estático tiene ciclo de build propio. | Candidata a reutilizar herramientas sólo tras conservar MIT/NOTICE y revisar dependencias; excluir logotipos, fuentes y prosa reservada o con licencias distintas. Mantener su build estático separado; no duplicar el sitio dentro del core. |
| [`nodo-cero`](https://github.com/OsoPanda1/nodo-cero) | El README diferencia desarrollo, diseño y capacidades sujetas a validación; enumera Next.js, datos geográficos y licenciamiento a resolver. | No copiar hasta revisar archivo `LICENSE`, árbol, secretos y licencias de mapas/datasets. Sus ideas territoriales requieren procedencia, derechos y consentimiento comunitario. |

## Capacidad técnica ya presente en el core

El README del core describe módulos existentes: gobernanza LATAMV/ClaimGuard/LGS en `lib/governance/`, recibos MSR v2 en `lib/msr/`, Isabella determinista en `lib/isabella/`, HCU en `lib/hcu/`, API pública versionada y un marco de colaboración en `app/api/v1/collaboration/`. La documentación también señala bloqueos reales: CI/Actions, PostgreSQL, migración `0008`, webhook, OAuth y CLA autenticado. La iniciativa comunitaria debe apoyarse en esos puntos verificados por el repositorio, no importar el enjambre entero de prototipos ni anunciar endpoints/integraciones como operativos sin pruebas.

## Política de portado

Para cada propuesta de código externo, abrir issue de portado y registrar:

1. Repositorio, URL exacta, commit y archivos originales.
2. Licencia aplicable y titularidad; avisos y dependencias transitorias.
3. Qué se copia literalmente, qué se adapta y qué se reimplementa independientemente.
4. Prueba de compatibilidad de licencia con las licencias y alcance del archivo destino.
5. Riesgos de seguridad, privacidad, mantenimiento, datos y documentación.
6. Revisión distinta de la persona que propuso el portado y evidencia de pruebas.

Si algún punto no se resuelve, estado `blocked_license_or_provenance`; no copiar al árbol de producción. No borrar archivos, repositorios ni historiales ajenos. Nunca importar `.env`, secretos, dumps, credenciales, listas de usuarios, datos de estudiantes ni artefactos generados sin autorización explícita.

## Próximo paso verificable

El equipo mantenedor debe revisar este inventario, confirmar los permisos directamente en cada repositorio y actualizar la matriz con commit y licencia por archivo antes de aprobar cualquier portado. Este documento no certifica que las licencias citadas sigan vigentes ni que todos los repositorios públicos del usuario hayan sido revisados; GitHub devolvió sólo una página de resultados por cuenta y existen más repositorios.
