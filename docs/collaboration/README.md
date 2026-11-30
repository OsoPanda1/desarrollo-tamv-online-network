# Colaboración gobernada TAMV

Este directorio documenta el marco de contribuciones externas existente en el código: identidad, CLA, concesiones, PR de GitHub, sincronización, escaneo de archivos/blobs reales, revisiones, evidencia de migración y promoción. La documentación describe lo implementado y sus límites; no afirma que la migración esté aplicada, que el webhook esté instalado, que exista un despliegue productivo validado, que haya pilotos reales, que la deuda técnica sea cero ni que la operación sea 24/7.

## Estado actual

- `migrations/0008_collaboration_governance.sql` existe, pero **no está aplicada**.
- Los nueve proyectos sólo se insertan al ejecutar esa migración. Isabella Terminus V6 queda en `pilot`; los otros ocho quedan en `paused`.
- El marco es API-first y dispone de `/portal/colaboracion`; la página existe en código, pero la verificación autenticada en navegador sigue pendiente por falta de PostgreSQL local y de una sesión autorizada.
- El webhook de GitHub está implementado en código, pero debe instalarse y configurarse fuera del repositorio. **No está instalado**.
- `GITHUB_TOKEN` es obligatorio para los snapshots API de PR, archivos y blobs, y debe gestionarse fuera del repositorio.
- El escaneo obtiene archivos y blobs reales de GitHub; no acepta archivos del cliente. La clasificación de migración se deriva del diff de GitHub.
- Flujo: contribución → `analysis/development` → abrir/vincular PR → sincronización API o webhook firmado → escaneo GitHub → `review` → `authorization` → merge → migración/promoción → `closed`.
- No hay evidencia de una aceptación CLA autenticada de una persona real. El mecanismo existe; su adopción legal y su uso real siguen pendientes.
- Las APIs de migración y promoción registran evidencia. No ejecutan SQL, no despliegan y no modifican infraestructura.

## Documentos

- [Arquitectura](arquitectura.md): componentes, datos, autorización, flujo y cadena de eventos.
- [API](api.md): endpoints reales, autenticación, contratos y límites.
- [Operación](operacion.md): activación, migración, piloto, reversión y evidencias.
- [Seguridad](seguridad.md): controles, amenazas, límites y pendientes.
- [Piloto](piloto.md): alcance de Isabella Terminus V6 y criterios de entrada/salida.
- [Evidencia canónica del 29 de noviembre de 2026](canonical-evidence-2026-11-29.md): conciliación de afirmaciones con el código.

## Conceptos que no deben confundirse

- `did:tamv:collab:<id>` es un identificador interno de TAMV. No es un método DID registrado ante el W3C ni un documento DID resolvable.
- El CLA vigente en código es `TAMV-CLA-1.0.0`. Ofrece el código original bajo Apache-2.0 y la documentación narrativa original bajo CC BY 4.0. Los datasets requieren revisión específica; no se presupone ODbL.
- No existe evidencia para afirmar AGPL en el core.
- La hash-chain LGS aporta evidencia de integridad y detección de alteraciones dentro de la secuencia consultada. No prueba autoría, veracidad, firma externa ni anclaje externo.
- La secuencia completa de eventos de un proyecto requiere administración; las lecturas filtradas por contribución usan acceso por ruta.
- El escaneo estático es heurístico y usa `TAMV-STATIC-SCAN-1.1.0`. Detecta `XMLHttpRequest`, `navigator.sendBeacon`, acceso global por corchetes estático y dinámico, ejecución dinámica y referencias indirectas de red, entre otros patrones. Un resultado `passed` no certifica seguridad.
- La evidencia de escaneo se liga a revisión, `headSha`, `baseSha`, repositorio, número de PR, `diffSha256` y hash de evidencia. Cambiar el PR vinculado o sus SHAs invalida la evidencia y avanza la revisión.
- La clasificación de migración se calcula desde el diff de GitHub. Los planes de promoción fallidos pueden sustituirse por uno nuevo; los planes activos stale se marcan `failed` antes del reemplazo.
- TJG se representa aquí como política y escaneo del marco, no como servicio externo activo. BookPI, CROWN y TPG no se describen como runtimes desplegados por este marco.

## Activación mínima

1. Revisar y aplicar `0008` en un entorno autorizado mediante el runner de migraciones.
2. Comprobar que el plan y el tracker reflejan la migración y que la API devuelve los nueve proyectos con sus estados.
3. Configurar OAuth y el webhook fuera del repositorio, con secreto y allowlist de repositorios staging.
4. Configurar `GITHUB_TOKEN` fuera del repositorio para los snapshots API de PR, archivos y blobs.
5. Verificar `/portal/colaboracion` en navegador con PostgreSQL disponible y una sesión autorizada, incluido el retorno del callback OAuth.
6. Ejecutar pruebas, typecheck y build asociados al SHA candidato; después validar en staging el flujo de contribución, sincronización, escaneo, revisión, merge, migración/promoción y cierre.

El procedimiento detallado está en [Operación](operacion.md).

## Regla de evidencia

Cada afirmación debe distinguir entre código presente, migración aplicada, staging, producción y verificación externa. Una prueba unitaria, una respuesta API o un registro administrativo no sustituyen la evidencia del entorno que declaren. No se afirmarán despliegues, pilotos reales, deuda técnica cero ni operación 24/7 sin evidencia reproducible.
