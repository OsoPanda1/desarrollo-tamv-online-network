# 15. Reconciliación canónica, control de versiones y respaldo documental

**Corte de reconciliación:** 2026-12-01.  
**Rama de integración:** `docs/encyclopedia-canonical-reconciliation-2026-12`.  
**Base técnica:** cabeza observada de PR #89, `ce5bfb96a18fd9edeb900d58af654a728e0d96e8`.  
**Base documental:** enciclopedia nativa de PR #90 y snapshot ORCID aportado por el titular.  
**Estado:** consolidación en rama de trabajo; no equivale a merge, release, despliegue ni validación integral de CI.

## 15.1 Decisión de estructura canónica

La navegación canónica adopta los capítulos 00–15 enumerados en `docs/encyclopedia/README.md`. El manifiesto Éxodo Brutal se conserva como capítulo 14 y la investigación/protocolo como capítulo 13. Este capítulo 15 registra reglas de reconciliación y mantenimiento.

La Enciclopedia V4 anterior contiene nombres de archivo diferentes para capítulos equivalentes. Esos archivos se mantienen provisionalmente como **legado documental no canónico** hasta revisar su procedencia y confirmar que ninguna ruta, test, página o automatización los consume. No deben figurar como una segunda navegación canónica. El archivo anterior `13-exodo-brutal-manifiesto-latinoamericano.md` se sustituye en la navegación por el capítulo 14; se preservan el cuerpo del manifiesto y la huella SHA-256 del texto fuente.

## 15.2 Jerarquía de procedencia

1. **Artefacto fuente:** archivo, commit, exportación o publicación identificable.
2. **Copia preservada:** transcripción o snapshot con fecha, alcance y hash cuando sea posible.
3. **Registro de fuente:** identificador estable (S-xxx o EXT-xxx), URL/ruta y limitaciones.
4. **Afirmación atómica:** entrada C-xxx que apunta a fuentes concretas y conserva su estado epistemológico.
5. **Relación:** vínculo explícito entre capítulo, módulo, repositorio, versión, DOI, prueba o brecha.
6. **Decisión editorial:** cambio de nombre, numeración, clasificación o priorización, con fecha y justificación.
7. **Validación técnica:** comandos, logs y SHA exactos. Nunca inferirla de una modificación documental.

Los perfiles y publicaciones del autor son evidencia de que una declaración fue publicada. No demuestran por sí solos que la declaración sea cierta, que un módulo esté implementado, que un trabajo tenga revisión por pares o que exista acreditación institucional.

## 15.3 Registro de estados

| Estado | Evidencia mínima | Lo que no autoriza a afirmar |
|---|---|---|
| DECLARADO | Fuente atribuible y fechada | Implementación o verificación independiente |
| ESPECIFICADO | Contrato, esquema o diseño versionado | Ejecución |
| CÓDIGO OBSERVADO | Ruta y commit del código | Prueba aprobada o despliegue |
| PRUEBA DEFINIDA | Test/vector reproducible | Que el test haya corrido |
| PRUEBA EJECUTADA | Log/resultado vinculado al SHA | Integración o producción |
| INTEGRADO | Evidencia de conexión entre componentes | Disponibilidad de producción |
| DESPLEGADO | URL/entorno y release identificables | Seguridad o conformidad integral |
| VERIFICADO EXTERNAMENTE | Evaluador, alcance, método y resultado | Afirmaciones fuera del alcance evaluado |
| ABIERTO / NO CONSTA | Brecha explícita | Cierre por inferencia |

## 15.4 Versiones y relaciones de DOI

- Un DOI de concepto y un DOI de versión pueden ser distintos y estar correctamente relacionados. La diferencia numérica no es, por sí sola, una contradicción.
- Dos DOI con títulos similares no se clasifican como duplicados sin comparar metadatos del registrador, fechas, autores, relaciones de versión y archivos.
- Los DOI visibles en la transcripción ORCID son registros declarados por la fuente aportada; el snapshot no equivale a una exportación autenticada ni a verificación objeto por objeto.
- La atribución conflictiva de `10.5281/zenodo.19436662` permanece abierta hasta cotejar directamente metadatos de Zenodo/DataCite y la versión exacta de cada documento.
- Cada nueva versión editorial debe actualizar fecha, registro de cambios, enlaces y, cuando corresponda, huella criptográfica. No sobrescribir una captura histórica para simular que era la versión inicial.

## 15.5 Reglas de respaldo

1. Mantener la rama de integración y los PR de origen hasta comparar el diff final y ejecutar las comprobaciones requeridas.
2. Conservar snapshots originales como artefactos inmutables; las correcciones editoriales se hacen en una copia nueva.
3. Registrar la procedencia de cada texto aportado, evitando correos personales y datos sensibles innecesarios.
4. Mantener una lista de archivos de legado que no se hayan eliminado hasta verificar referencias entrantes y consumidores automatizados.
5. Mantener el [manifiesto de respaldo y procedencia](evidence/reconciliation-backup-manifest.json) para registrar ramas/commits de origen y artefactos preservados; no equivale a una copia binaria independiente.
6. No usar el manifiesto del árbol Git de `d600e3a77b233ac705329af850d347f31dd46fdf` como inventario actual: es una fotografía histórica de ese corte.
7. Generar el inventario final desde el SHA de integración y volver a ejecutar las pruebas de documentación. Guardar el resultado de las pruebas junto con el SHA.
8. No presentar un commit de documentación como respaldo externo, certificación, auditoría independiente o despliegue.

## 15.6 Conflictos abiertos y resolución

| ID | Conflicto o tarea | Tratamiento en este corte | Criterio de cierre |
|---|---|---|---|
| REC-001 | PR #89 y #90 contienen cambios complementarios y bases distintas | Integración en una rama nueva basada en la cabeza observada de #89 y portado selectivo de los archivos de #90 | Diff completo, checks sobre SHA final y revisión de migraciones |
| REC-002 | Dos capítulos con número 13 | Investigación queda en 13; manifiesto queda en 14 | Índice y enlaces internos sin colisiones |
| REC-003 | Índice V4 anterior y nombres de capítulos nativos | Índice nativo elegido como navegación; rutas V4 quedan como legado | Búsqueda de referencias entrantes y decisión de archivo/eliminación |
| REC-004 | Snapshot ORCID parcial | Preservado con limitaciones y privacidad | Exportación/API cotejada, si se requiere, con nueva captura |
| REC-005 | DOI y relaciones de versión | No se infieren duplicados ni contradicciones | Metadatos de registrador y archivos cotejados |
| REC-006 | Bibliografía de 364 registros | Corpus preservado; comprobación estructural no se llama validación bibliográfica | Cotejo de DOI/metadatos y reporte por entrada |
| REC-007 | Árbol Git de 950 blobs | Conservado como snapshot del corte fuente | Generar manifiesto nuevo desde el SHA integrado |
| REC-008 | Build, CI, seguridad y despliegue | No se heredan resultados de otro SHA | Ejecución con logs vinculados al SHA de integración |

## 15.7 Procedimiento de cierre editorial

- [ ] Comprobar validez de JSON y unicidad de IDs.
- [ ] Comprobar enlaces relativos Markdown en la enciclopedia canónica.
- [ ] Comprobar que cada afirmación añadida tenga fuentes y limitaciones.
- [ ] Comprobar que los DOI se describan como metadatos verificados solo cuando exista consulta directa.
- [ ] Recalcular el manifiesto del árbol en el corte final.
- [ ] Ejecutar `pnpm docs:encyclopedia:check` y conservar el resultado.
- [ ] Ejecutar tests, typecheck, build y controles de seguridad cuando el entorno lo permita.
- [ ] Revisar la secuencia de migraciones contra el historial de cada base antes de aplicar cambios.
- [ ] Actualizar la descripción del PR y mantenerlo sin merge hasta tener evidencia suficiente.

## 15.8 Límite de este registro

Este capítulo describe el procedimiento de reconciliación y los cambios documentales realizados en esta rama. No afirma que los PR de origen estén fusionados, que los DOI hayan sido cotejados exhaustivamente, ni que la aplicación esté desplegada o certificada.

## 15.9 Edición 0.5.0: cambios y estado

La edición 0.5.0 conserva la estructura canónica 00–15 y añade el capítulo 16 como propuesta. Los cambios son editoriales y documentales: no modifican código de producción, esquema de base de datos ni configuración de despliegue.

| Área | Cambio | Evidencia | Estado |
|---|---|---|---|
| Navegación | Se añade el capítulo 16 al índice y se actualiza la versión editorial a 0.5.0 | `docs/encyclopedia/README.md` | Documentado |
| Contenido | Se amplían 00–15 y acceso público con secciones de método, límites y cierre | Capítulos del directorio | Documentado |
| Registros | Se añaden fuentes S-033…S-035, referencias R-037…R-041 y claims C-038…C-043 | `evidence/source-register.json`; `evidence/claims-register.json` | Documentado |
| Pruebas | Se ejecutan las puertas documentales locales | Salida de comandos | A registrar por SHA |
| Despliegue | No se verifica el nuevo SHA en producción | Evidencia de despliegue existente | Pendiente |
| CI remoto | Sigue bloqueado por facturación | Runbook de gates vivos | Bloqueado |

La edición no cambia el marcador de readiness ni el estado de release. Un lector debe poder distinguir “la enciclopedia creció” de “el sistema mejoró”; este capítulo mantiene esa separación.

## 15.10 Reglas de respaldo y restauración documental

El respaldo no es una copia suelta. Para que sea verificable:

1. **Fuente:** registrar el commit y el árbol respaldado.
2. **Alcance:** enumerar archivos y excluir secretos, datos personales y binarios innecesarios.
3. **Integridad:** guardar hashes o manifiesto y verificar después de copiar.
4. **Almacenamiento:** al menos una copia fuera del entorno de trabajo.
5. **Restauración:** probar que se puede recuperar y comparar con el manifiesto.
6. **Retención:** definir cuánto se conserva y qué se elimina.
7. **Acceso:** limitar quién puede leer y restaurar.
8. **Registro:** anotar fecha, responsable y resultado de la prueba.

Un respaldo que nunca se restauró es una hipótesis. La prueba de restauración es la evidencia.

## 15.11 Criterios de cierre de la edición

- [ ] El índice enlaza todos los capítulos canónicos y el nuevo capítulo 16.
- [ ] Los registros JSON son válidos y sus IDs son únicos.
- [ ] Cada claim nuevo resuelve a fuentes registradas.
- [ ] Los enlaces relativos del directorio resuelven.
- [ ] Las puertas documentales locales se ejecutaron y su salida consta.
- [ ] El SHA de la edición se registra y no se confunde con el SHA desplegado.
- [ ] El marcador de readiness no se modificó por la expansión.
- [ ] Los conflictos abiertos siguen visibles y con criterio de cierre.
- [ ] El respaldo incluye manifiesto y prueba de restauración.
- [ ] La edición no se declara publicación canónica ni release de producción.
