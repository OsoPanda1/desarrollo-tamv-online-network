# Proyección de producción y despliegue — TAMV Online Network

**Fecha base:** 2026-12-05  
**Supuesto:** el plazo depende de que GitHub Actions, acceso de Vercel, variables de entorno y base de datos estén disponibles. Los tiempos son estimaciones de ingeniería, no una garantía.

## Puertas de salida

1. **G0 — Contención y evidencia (0.5–1 día):** recuperar CI, obtener logs de fallos, revisar alertas de secretos, congelar cambios de producción y confirmar commit candidato.
2. **G1 — Calidad y seguridad (1–2 días):** ejecutar tests, typecheck, build, auditoría de dependencias, secret scan, CodeQL, validación de entorno y revisión de permisos. Corregir fallos reproducibles; no silenciar gates.
3. **G2 — Datos e identidad (0.5–1.5 días):** confirmar backup y restauración, revisar migraciones Drizzle con plan de rollback, probar registro/login/sesión, cookies/consentimiento, límites de tasa y autorización.
4. **G3 — Integración Isabella (0.5–1 día):** validar contrato y versionado, timeouts, manejo de errores, límites de acceso y telemetría; sin ejecución arbitraria de herramientas ni duplicación de ledger.
5. **G4 — Staging y despliegue controlado (0.5–1 día):** desplegar commit inmutable, smoke tests, health/readiness, rutas críticas, CSP, logs sin PII y verificación del commit servido.
6. **G5 — Canary y aceptación (0.5–1 día):** exposición gradual, métricas de errores/latencia, rollback ensayado y aprobación explícita de release.

## Escenarios de calendario

| Escenario | Estimación | Condición |
|---|---:|---|
| Camino favorable | 3–4 días hábiles | CI se recupera sin defectos críticos; credenciales, DB y staging están listos. |
| Camino probable | 5–8 días hábiles | Hay que reparar CI, resolver defectos de integración o validar migraciones. |
| Camino conservador | 2–3 semanas | Se encuentran secretos, problemas de auth/datos, regresiones de build o configuración de producción incompleta. |

## Criterios de no lanzamiento

No promover a producción si existe cualquiera de estas condiciones: escáneres sin ejecutar, secretos expuestos sin rotar, tests/build fallidos, migración sin backup/rollback, autenticación/autorización no verificadas, health/readiness incompatible con el servicio, evidencia de despliegue que no corresponde al commit candidato o rollback no probado.

## Alcance recomendado para primera salida

Lanzamiento limitado a páginas públicas y capacidades que ya hayan superado pruebas. Mantener deshabilitadas las integraciones de pago, publicaciones sociales, operaciones irreversibles y endpoints experimentales hasta validar permisos, idempotencia, consentimiento y monitorización. No declarar que Isabella está unificada por completo: debe demostrarse mediante un contrato de integración y pruebas de extremo a extremo.

## Evidencia que debe conservarse

- SHA del commit y URL de despliegue.
- Logs completos de CI, secret scan, CodeQL y auditoría de dependencias.
- Resultado de pruebas, typecheck y build.
- Estado de migración, respaldo y restauración.
- Pruebas de autenticación, autorización, cookies/consentimiento, rate limit y rutas de Isabella.
- Smoke test, readiness, métricas de canary y evidencia de rollback.
