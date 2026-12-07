# Atlas de Infraestructura Digital Soberana TAMV

**Ruta pública:** `/atlas-infraestructura-digital`  
**Implementación:** `app/atlas-infraestructura-digital/page.tsx` y `page.module.css`  
**Estado de esta entrega:** interfaz y marco metodológico incorporados en una rama de trabajo. No equivale a aprobación de CI, auditoría completa ni despliegue en producción.

## 1. Propósito

El Atlas presenta la arquitectura de TAMV Online Network como un mapa de responsabilidades, límites de confianza y rutas de verificación. Está dirigido a visitantes, comunidad, investigadores, desarrolladores, auditores y posibles instituciones colaboradoras.

La interfaz es deliberadamente explícita: no transforma descripciones arquitectónicas en declaraciones de disponibilidad operativa. Cada dominio indica qué inspeccionar y qué no puede inferirse únicamente a partir de su documentación.

## 2. Estructura de la experiencia

1. **Hero institucional:** propósito, contexto territorial y aviso de alcance.
2. **Mapa heptafederado:** siete nodos navegables; el diagrama es conceptual y no representa por sí mismo un grafo de servicios en ejecución.
3. **Tarjetas de federación:** responsabilidad, superficie de evidencia, estado prudente y límite de confianza.
4. **Controles transversales:** política por defecto, precedencia de denegación, revocación, evidencia, privacidad y resiliencia.
5. **Cadena de evidencia:** artefacto, prueba, recibo, contexto y conclusión.
6. **Fuentes primarias:** enlaces a repositorio y registros persistentes conocidos.
7. **Escala de madurez:** especificado, implementado, probado, integrado y producción.
8. **Método forense:** pasos mínimos para reproducir y limitar afirmaciones.
9. **Diseño adaptable:** cuadrículas responsivas, navegación por anclas, foco visible y respeto a `prefers-reduced-motion`.

## 3. Modelo heptafederado presentado

| Código | Federación | Responsabilidad presentada | Comprobación necesaria |
|---|---|---|---|
| F01 | Cognición | Asistentes, agentes y razonamiento acotado | Rutas de Isabella, corpus, dependencias y límites de ejecución |
| F02 | Identidad | Identidades humanas/no humanas, sesiones y autoridad | Autenticación, autorización, ciclo de vida y revocación |
| F03 | Bóveda | Secretos, claves y recursos sensibles | Custodia, rotación, separación de privilegios y logs |
| F04 | Gobernanza | Políticas, decisiones y supervisión | CROWN/LATAMV, PEP efectivo y pruebas de denegación |
| F05 | Persistencia | Eventos, recibos y registros | MSR/BookPI/TTS, migraciones, integridad y durabilidad |
| F06 | Territorio | Datos geoespaciales y gemelos digitales | Proveniencia, datos sintéticos vs. reales, conectores físicos |
| F07 | Educación y cultura | Investigación, patrimonio y formación | Licencias, procedencia, atribución y versión de cada recurso |

Este mapa es una taxonomía de producto. No afirma que cada federación sea un servicio independiente desplegado, que exista una malla de consenso entre ellas ni que todas las interfaces estén conectadas. Esas afirmaciones requieren evidencia separada.

## 4. Principios de seguridad representados

- **Default deny:** ausencia de política válida implica denegación.
- **Deny wins:** una denegación explícita no puede ser anulada por una regla permisiva contradictoria.
- **Autoridad vigente:** las acciones críticas deben comprobar revocaciones y alcance justo antes del efecto.
- **Punto de aplicación real:** una decisión de política sin interceptación de la operación no es enforcement.
- **Evidencia proporcional al riesgo:** operaciones críticas deben definir si la ausencia de recibo durable bloquea, repara o degrada la operación.
- **Privacidad por diseño:** minimizar datos, limitar retención, documentar consentimiento y evitar secretos en telemetría.
- **Resiliencia explícita:** documentar fallos de red, almacenamiento, reloj, claves, nodo y cola de auditoría.
- **Separación de poderes:** capacidad, autoridad, ejecución y evidencia son propiedades distintas.

## 5. Escala de madurez

La escala no se suma automáticamente en un porcentaje global.

| Nivel | Criterio mínimo | Evidencia esperada |
|---|---|---|
| Especificado | Requisito o contrato versionado | Documento, esquema o ADR con versión |
| Implementado | Código localizado y ruta identificada | Archivo, símbolo, caller y punto de entrada |
| Probado | Prueba ejecutada en una revisión concreta | Comando, commit, salida y artefacto de CI |
| Integrado | Flujo de extremo a extremo demostrado | Pruebas de éxito, rechazo, revocación y fallo |
| Producción | Operación observada en el entorno objetivo | Despliegue, configuración saneada, métricas y runbook |

**No inferir:** un test escrito no equivale a un test ejecutado; una ejecución local no equivale a CI; CI verde no demuestra por sí solo la seguridad de producción; una firma válida no demuestra que la clave firmante fuera autorizada para el alcance reclamado.

## 6. Fuentes persistentes y cautelas

La página enlaza registros que el proyecto ha identificado como fuentes de referencia:

- Repositorio: https://github.com/OsoPanda1/desarrollo-tamv-online-network
- Zenodo: https://doi.org/10.5281/zenodo.19436662
- Zenodo: https://doi.org/10.5281/zenodo.20606361
- OSF: https://doi.org/10.17605/OSF.IO/T3WMY
- Figshare: https://doi.org/10.6084/m9.figshare.32135389

Los enlaces deben resolverse y contrastarse con la versión auditada antes de usar sus contenidos como evidencia de un estado actual. El DOI prueba la identificación de un registro, no una acreditación institucional ni el funcionamiento de un despliegue.

## 7. Limitaciones de esta versión

- El Atlas es una capa de presentación y navegación; no ejecuta automáticamente auditorías del repositorio.
- Los estados de las tarjetas son advertencias conservadoras, no un resultado generado por un verificador en vivo.
- No se afirma que la vista lea métricas, sensores, logs, claves, base de datos ni estado de Vercel en tiempo real.
- El diagrama de siete nodos no representa tráfico real ni una topología de red confirmada.
- No se presenta un porcentaje de preparación porque falta vincular cada control a una fuente de datos actual, una regla de agregación reproducible y un resultado de ejecución.
- La publicación de la ruta requiere pasar los controles habituales de TypeScript, lint si está configurado, pruebas, build y revisión de accesibilidad en el repositorio.

## 8. Verificación técnica recomendada para esta entrega

Desde un checkout actualizado de la rama:

1. Instalar dependencias con el gestor declarado por el proyecto.
2. Ejecutar `pnpm typecheck`.
3. Ejecutar `pnpm test`.
4. Ejecutar `pnpm build`.
5. Revisar que la ruta responde en español y que metadata/canonical se resuelven.
6. Verificar teclado, orden de encabezados, contraste, foco, zoom y lector de pantalla.
7. Comprobar el diseño a 320 px, 768 px y escritorio.
8. Confirmar que ningún dato presentado como real proviene de una maqueta.
9. Revisar la ejecución de CI en el commit exacto antes de aceptar o desplegar.

## 9. Siguientes etapas técnicas

### Etapa A — Evidencia ligada a código
Añadir un manifiesto versionado por control con ruta, símbolo, commit, prueba, comando, resultado, fecha, entorno y limitación conocida. El manifiesto debe distinguir evidencia ausente de resultado negativo.

### Etapa B — Readiness derivado
Construir un evaluador que calcule estados por control a partir de artefactos verificables. Rechazar porcentajes cuando falten datos obligatorios o haya versiones mezcladas. No convertir una ponderación subjetiva en una métrica científica.

### Etapa C — Fuentes interactivas
Permitir abrir cada módulo, contrato, test y recibo desde la tarjeta correspondiente. Cada referencia debe fijar una revisión concreta y señalar si el destino no está disponible.

### Etapa D — Integración con gobernanza
Conectar el Atlas a CROWN/LATAMV, MSR y BookPI solo cuando existan contratos estables, verificación de firmas y pruebas de integración. No presentar un adaptador de política como enforcement del sistema operativo o de la red.

### Etapa E — Observabilidad y territorio
Mostrar telemetría real únicamente con origen, timestamp, frescura y esquema validados. Los datos simulados deben llevar una etiqueta persistente de simulación y no mezclarse con observaciones reales.

## 10. Criterio de aceptación

La entrega de interfaz se considera aceptable cuando compila, supera pruebas automatizadas pertinentes, funciona en móvil/escritorio y mantiene los límites epistemológicos visibles. La integración de producción es una decisión posterior y exige evidencia específica del entorno; no se deriva de la existencia de esta página.
