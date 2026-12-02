# 11. Doctrina de verificación operativa, promoción de madurez y defensa ante pares

**Versión:** 1.0.0 · **Corte:** 2026-12-01  
**Fuentes internas:** DOCX V3 recibido; `docs/encyclopedia/README.md`; `docs/production/readiness-scorecard.md`; código, contratos, pruebas y gates del PR #89.

## 11.1 Objeto y principio

La doctrina impide que un documento de arquitectura, un archivo de código, una prueba aislada, un despliegue o una publicación sean tratados como si demostraran lo mismo. Cada afirmación de madurez debe declarar el objeto exacto que se evalúa, versión, entorno y límites.

La doctrina de cinco niveles publicada en V3 se adopta como **escala común de verificación operativa**. Los estados técnicos del repositorio y los de integración federada siguen existiendo como ejes distintos; no se comprimen en una sola etiqueta.

## 11.2 Cinco niveles de verificación operativa

| Nivel | Nombre | Criterios de entrada | Evidencia mínima | Qué no demuestra |
|---:|---|---|---|---|
| 1 | DECLARADO | Existe una afirmación, intención, modelo, manifiesto o requisito identificable | Fuente, versión, autoría/fecha declarada y límites | Que exista código o que una integración se ejecute |
| 2 | IMPLEMENTADO | Existe el artefacto en el commit indicado | Ruta, SHA, contrato/esquema/código y revisión estática | Que pase pruebas, funcione en su entorno o sea seguro |
| 3 | PROBADO | El comportamiento tiene prueba ejecutable reproducible | Comando, entorno, SHA, resultado, logs y alcance | Que se haya desplegado, cubra toda la superficie o sea científicamente válido |
| 4 | DESPLEGADO | La versión indicada se ejecuta en un entorno identificable | URL/ID de despliegue, commit, configuración, smoke tests y telemetría | Que sea conforme a normas o auditado por terceros |
| 5 | VERIFICADO EXTERNAMENTE | Existe evaluación independiente del alcance relevante | Identidad del tercero, informe firmado/verificable, método, fecha, versión, hallazgos y límites | Que una revisión limitada sea certificación universal ni que siga vigente tras cambios no evaluados |

El nivel se asigna por afirmación y alcance. Una función puede tener pruebas nivel 3 mientras el producto completo no tiene evidencia para ese nivel; el repositorio puede estar implementado sin que la versión candidata tenga un build exitoso.

## 11.3 Ejes técnicos complementarios

### Estado del artefacto

- **ESPECIFICADO:** existe contrato, diseño o decisión de arquitectura.
- **IMPLEMENTADO:** existe código o artefacto en el commit.
- **VALIDADO:** una comprobación concreta respalda el comportamiento señalado.
- **INTEGRADO:** se observa comunicación entre componentes bajo un contrato.
- **EN PRODUCCIÓN:** un entorno objetivo se ha comprobado operando.
- **EXTERNO-VERIFICADO:** existe evidencia atribuible a una evaluación independiente.

Son descriptores de estados de artefactos, no una promoción automática. Un módulo puede estar implementado pero no integrado; integrado pero no desplegado; desplegado sin auditoría externa.

### Estado de federación externa

El registro de repositorios utiliza `catalogued`, `contracted`, `adapter_implemented`, `contract_tested` y `verified`. Describen integración entre sistemas; no son equivalentes a los cinco niveles generales. “Catalogued” no equivale a “implemented”, ni “verified” en un contrato equivale automáticamente a “externally verified” del producto completo.

### Estado epistemológico de datos

Cada valor se clasifica por naturaleza, por ejemplo: observado/reproducible, derivado por método declarado, declarado por autor, supuesto sintético, provisional, en cuarentena o [NO CONSTA EN FUENTES]. Una medida numérica sintética no se eleva a observación por aparecer en una gráfica ni porque tenga un digest criptográfico.

## 11.4 Contrato de promoción de nivel

Cada promoción debe emitir un registro con estos campos mínimos:

`claim_id`, `subject`, `version`, `commit_sha`, `environment`, `verification_level`, `evidence_refs[]`, `method`, `result`, `limitations[]`, `reviewer`, `verified_at`, `next_gate`.

### Reglas obligatorias

1. **Incrementalidad:** una evidencia nueva debe respaldar el nivel nuevo y el mismo objeto/versión.
2. **Reproducibilidad:** los resultados deben poder repetirse con instrucciones y entorno identificados.
3. **No herencia:** un despliegue previo no valida un SHA posterior sin comparar artefactos.
4. **No promoción por bibliografía:** citar un estándar, DOI o biblioteca no acredita conformidad.
5. **No promoción por conteo:** más archivos o más tests no prueban calidad o seguridad por sí mismos.
6. **Evidencia negativa:** fallos, advertencias, cobertura incompleta y limitaciones se conservan.
7. **Independencia:** el autor no puede clasificar su propia afirmación como verificada externamente sin evaluación de tercero.
8. **Caducidad:** un cambio material invalida la aplicabilidad automática de la evidencia anterior.
9. **Integridad:** el hash identifica el artefacto; no demuestra la verdad semántica de su contenido.
10. **Segregación por entorno:** desarrollo, CI, staging y producción se registran como entornos distintos.

## 11.5 Matriz mínima de evidencias exigibles

| Tipo de afirmación | Evidencia mínima | Evidencia insuficiente por sí sola |
|---|---|---|
| Existe función en código | Ruta y commit reproducibles | Captura o documento de visión |
| Test pasa | Log de test en SHA y entorno definidos | Nombre de un archivo de test |
| API funciona | Contrato, prueba de ruta y respuesta observada | OpenAPI sin ejecución |
| Integración funciona | Prueba de contrato entre extremos, credenciales y entorno identificados | Repositorio catalogado o enlace entre proyectos |
| Sistema está desplegado | Build/deployment ID, URL, smoke test y telemetría | PR abierto o check de Vercel fallido |
| Métrica científica es válida | Procedencia, método, datos, cálculo reproducible y evaluación apropiada | Parámetro sintético o DOI que solo archiva un documento |
| Cumplimiento legal/normativo | Evaluación del alcance y jurisdicción por persona competente | Mapa conceptual a NIST/ISO/EU AI Act/GDPR |
| Verificado externamente | Informe identificable, método y tercero independiente | Declaración del proyecto |

## 11.6 Estado observado del PR de enciclopedia

En una consulta al PR #89, Meticulous Tests aparecía como éxito y Vercel como fallo asociado a `build-rate-limit`. Las ejecuciones de GitHub Actions reportaron fallos con `runner_id: 0` y pasos vacíos, sin logs accesibles que demostraran que los comandos principales se ejecutaron. Esta observación corresponde al SHA consultado; debe actualizarse contra el SHA candidato de liberación.

Por ello, no se afirma que CI completo haya pasado, que typecheck/build estén aprobados ni que el PR esté desplegado. Las validaciones estructurales del seed se describen como comprobaciones estáticas, no como suite de proyecto ejecutada. Tampoco deben copiarse las 543 pruebas Node.js y 12 pruebas Python reportadas por V3 como resultado actual de CI.

## 11.7 Defensa ante revisión de pares

Cada capítulo sustantivo debe permitir reconstruir:

- **Proposición:** qué se afirma exactamente.
- **Alcance:** objeto y límites que cubre.
- **Fuente:** evidencia primaria y versión.
- **Método:** cómo se produjo la conclusión.
- **Reproducibilidad:** comando, entorno, datos y resultado cuando aplica.
- **Incertidumbre:** supuestos, variables no calibradas y datos ausentes.
- **Contraevidencia:** discrepancias y fallos conocidos.
- **Revisión:** quién revisó la afirmación y qué independencia tiene.
- **Cambio:** cómo afecta una nueva versión a la validez del resultado.

Una revisión de pares seria requiere facilitar el examen crítico; el título del documento no sustituye la evaluación.

## 11.8 Texto institucional recomendado

> TAMV Online Network se documenta como un Living Testbed en evolución. La enciclopedia separa diseño, implementación, prueba, despliegue y verificación externa. Cada estado se atribuye a una versión y un alcance concretos. Las simulaciones sintéticas, integraciones catalogadas y mapeos normativos conceptuales no se presentan como operación productiva, calibración empírica ni certificación.

[INTERNO: DOCX V3 y enciclopedia del repositorio; el estado operativo depende del commit y entorno que acompañan cada evidencia.]