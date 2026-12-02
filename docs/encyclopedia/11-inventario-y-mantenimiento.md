# 11. Inventario, actualización y mantenimiento de la enciclopedia

## 1. Fuente de verdad por tipo de información

| Tipo | Fuente primaria preferente | Regla de mantenimiento |
|---|---|---|
| Comportamiento del software | Código, tests y SHA del repositorio | No inferir ejecución desde documentación. |
| Contrato API | OpenAPI, esquema, handler y tests | Versionar contrato y verificar sincronía con implementación. |
| Estado de despliegue | Evidencia del mismo SHA en el entorno | No reutilizar observación antigua como estado actual. |
| Migraciones | Archivo SQL y registro del entorno | Lo aplicado no se reescribe; cualquier reconciliación se documenta. |
| Bibliografía | BibTeX e índice JSON asociado | Un origen canónico y prueba de sincronización. |
| Identidad investigadora | Registro externo original y snapshot fechado | Separar declaración manual de OAuth/API observado. |
| Licencias | LICENSE/NOTICE y licencia efectiva por archivo/activo | No asumir que la licencia raíz cubre todo. |
| Mapas de federaciones | ADR/mapa versionado, variantes históricas preservadas | No fusionar mapas por similitud de nombres. |
| Estado académico | Editorial, DOI y versión concreta | Distinguir preprint, artículo, norma y documentación. |
| Metadata de repositorios externos | API oficial y snapshot fechado | Búsqueda equivale a descubrimiento, no a auditoría. |

## 2. Proceso para cada versión

1. Congelar commit de origen y generar manifiesto del árbol.
2. Registrar fecha de corte, repositorios, ramas y SHA por sistema.
3. Actualizar registro de fuentes y de afirmaciones.
4. Revisar conflictos y ausencias de evidencia.
5. Validar JSON, enlaces Markdown y registros BibTeX.
6. Ejecutar tests, typecheck y build con versiones controladas; guardar logs sanitizados ligados al SHA.
7. Comprobar migraciones en base de datos de ensayo; nunca operar producción sin backup probado y autorización.
8. Revisar licencias de texto, código, imágenes, logos, fuentes, bibliografía y datasets.
9. Hacer revisión editorial y de seguridad con cambios y responsables registrados.
10. Publicar release inmutable con SHA, fecha, changelog, licencias y límites.
11. Confirmar URL pública y que la versión servida corresponde al commit.
12. Si se integra a LITLE, registrar provenance, licencia, snapshot ID, método de sincronización y test del consumidor.

## 3. Inclusión de repositorios relacionados

El inventario de repositorios públicos relacionados es un snapshot de metadatos etiquetado como catalogado, no auditado. No se incluyen repositorios privados. Para elevar un proyecto a integración, se necesita:
- inspección de código, dependencias y licencia;
- revisión de secretos con acceso autorizado;
- compatibilidad de runtime, esquema e identidad;
- contrato de integración de sólo lectura;
- tests de payload, timeout, auth, rate limits y errores;
- evidencia de ejecución en un entorno identificable;
- responsable técnico y proceso de desactivación.

## 4. Gestión de conflictos

Los conflictos se registran con ID, fuentes, diferencias, impacto, decisión temporal, responsable y fecha de revisión. No se borran documentos históricos para eliminar contradicciones; se crea una decisión nueva y se cita la evidencia que la sustenta.

Conflictos iniciales:
- seis mapas de federación históricos y un mapa canónico de portado;
- seis dominios HCU frente a siete áreas de referencia;
- DOI 10.5281/zenodo.19436662 atribuido a más de un objeto;
- nomenclatura/autoridad variable entre Isabella, TINA y Terminus;
- inconsistencias de fases en la especificación CEV;
- diferencias entre madurez declarada e integración demostrada;
- licencias diferentes entre repositorios y activos.

## 5. Control de cambios

Todo cambio editorial debe identificar capítulo/claim IDs, fuente nueva o fuente actualizada, commit/fecha, modificación exacta, motivo, revisión de derechos/privacidad, pruebas ejecutadas y siguiente revisión. Ningún cambio generativo sin fuente debe pasar a un registro de afirmaciones.

## 6. Criterios de aceptación

- Los capítulos y registros tienen enlaces internos funcionales.
- Cada fuente importante tiene ID estable y ruta o URL.
- Las afirmaciones clave aparecen en la matriz y llevan etiqueta de madurez.
- Conflictos y ausencias de evidencia están visibles.
- Las 364 referencias siguen en sus ficheros fuente, sin copia manual duplicada.
- El inventario de dependencias cita el manifiesto y distingue bibliotecas de plataformas externas.
- Los mapas históricos no se mezclan ni asignan al HCU por semejanza.
- No se declara test, build o deployment si no se ejecutó en el SHA registrado.
