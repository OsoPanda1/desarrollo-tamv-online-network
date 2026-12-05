# Expansión bibliográfica de la enciclopedia TAMV · 2026-12-05

Estado: **candidatos importados, no verificados**. Ningún registro de este corpus ha sido revisado registro por registro ni validado como evidencia. Un DOI presente no demuestra que resuelva, que el autor sea el indicado ni la calidad de la publicación.

## 1. Qué se analizó

| Adjunto | Naturaleza | Uso en esta revisión |
|---|---|---|
| Export RIS (2153 entradas) | Export de gestor de referencias | Fuente principal. Se importó tras clasificar. |
| Export XML de estilo bibliográfico (2153 fuentes) | Mismo conjunto en otro formato | Verificado como equivalente al RIS en número de entradas. No se importó por separado. |
| Lista de claves `\cite` (2153 líneas, 514 vacías) | Claves de citación LaTeX | Comprobación de orden de magnitud. No es fuente de datos. |
| Lista bibliográfica renderizada (1020 DOI únicos) | Texto formateado de referencias | Cruce de DOI. Cuatro DOI aparecen aquí y no en el RIS (sección 5). |

## 2. Resultado de la importación

Generado por `scripts/encyclopedia/import-bibliography.mjs`. Cifras de `docs/encyclopedia/evidence/bibliography-import-2026-12-05.json`.

| Concepto | Cantidad |
|---|---|
| Entradas en el RIS | 2153 |
| Registros importados | 1247 |
| Académicos (con autor o DOI) | 1242 |
| Propios del proyecto (`project-own`) | 5 |
| Duplicados fusionados (mismo DOI o mismo título y año) | 378 |
| Excluidos: material sensible | 22 |
| Excluidos: archivo o multimedia sin metadatos | 121 |
| Excluidos: sin autor y sin DOI | 384 |
| Excluidos: nota personal sin valor de publicación | 1 |
| Con DOI / sin DOI | 1016 / 231 |

Por tipo: 1236 artículos de revista, 6 informes, 2 actas, 3 registros genéricos.

Por año: 766 registros de 2020 en adelante, 131 anteriores a 2010, 22 sin año.

## 3. Cruce con el corpus existente

- El repositorio ya tenía 364 registros en `data/governance/digital-sovereignty-bibliography.json`. De esos, **352 DOI coinciden** con la importación.
- La importación aporta **664 DOI nuevos** frente a ese corpus.
- Los registros nuevos no se han integrado en el corpus de soberanía digital. Quedan en `data/governance/encyclopedia-expansion-bibliography.json` con estado `imported-unverified` para no alterar las pruebas y el grafo público existentes.

## 4. Mapa temático

Las etiquetas son **inferencia editorial** a partir de título y palabras clave. No son palabras clave de autor ni validación científica. Un registro puede tener varias etiquetas.

| Tema | Registros | Capítulo candidato de la enciclopedia |
|---|---|---|
| Licencias de software libre | 321 | 04 librerías y estándares, 07 librerías y plataformas |
| Latinoamérica y Sur Global | 187 | 14 éxodo y manifiesto latinoamericano |
| Soberanía digital | 145 | 02 federaciones, 05 gobernanza |
| Gobernanza de IA | 138 | 05 gobernanza, identidad y seguridad |
| Seguridad y resiliencia | 114 | 05 gobernanza, identidad y seguridad |
| Criptografía poscuántica | 89 | 04 criptografía y trazabilidad (capítulo 04 de la fuente V3) |
| Identidad y confianza | 65 | 05 gobernanza, identidad y seguridad |
| Ciencia abierta y procedencia | 35 | 06 ciencia abierta |
| Sistemas de IA | 34 | 03 motor cognitivo |
| Accesibilidad | 6 | 05 accesibilidad (fuente V3) |

La asignación a capítulos es una **propuesta**. No modifica ningún capítulo canónico. Cualquier cambio en el texto de la enciclopedia debe pasar por la revisión de evidencia habitual y citar el DOI verificado.

## 5. Entradas que no deben citarse como evidencia independiente

- **Propias del proyecto (5):** informes y tesis del propio equipo, incluido el DOI de Zenodo del reporte de arquitectura. Pueden citarse como trabajo propio, nunca como validación externa.
- **Cuatro DOI renderizados que no están en el RIS.** Verificados el 2026-12-05 por búsqueda web: ninguno aparece con su título ni revista. Quedan como **no confirmados**, no como inexistentes:
  - `10.1093/jiplp/jpn251`: sin coincidencia.
  - `10.1109/access.2026.3703321`: sin coincidencia exacta; hay DOI vecinos de la misma serie, así que podría ser un error de transcripción.
  - `10.51302/rtss.2020.936`: sin coincidencia.
  - `10.65393/ipclrv5i13`: sin coincidencia.

## 6. Material excluido

Se excluyeron entradas por tres razones: material sensible (credenciales, códigos de recuperación y exportaciones de autenticación en dos factores), archivos personales o multimedia sin metadatos bibliográficos, y registros sin autor ni DOI. **Ningún valor de las entradas sensibles se almacena en el repositorio.** Solo se conservan conteos.

Las entradas sensibles deben retirarse del gestor de referencias y de cualquier carpeta compartida. Si esos códigos fueron exportados o compartidos, deben regenerarse en la plataforma de origen.

## 7. Límites

- Es una lista candidata, no una bibliografía verificada ni exhaustiva.
- No se consultó Crossref, OpenAlex ni la editorial para confirmar metadatos. Ese paso está pendiente.
- Los abstracts casi no existen en el export (23 entradas), por lo que la clasificación temática se basa en títulos.
- El ordenamiento por relevancia no está validado.

## 8. Cómo regenerar

```bash
node --experimental-strip-types scripts/encyclopedia/import-bibliography.mjs \
  --ris <export.ris> --rendered <lista-renderizada.txt>
```

Las reglas son deterministas: el mismo export produce la misma salida. El test `tests/encyclopedia-bibliography-expansion.test.mjs` valida la salida versionada.

## 9. Siguientes pasos propuestos

1. Verificar metadatos de una muestra de los 1247 registros contra Crossref.
2. Revisar manualmente las etiquetas de los temas con mayor volumen y aquellas con menos de cinco registros.
3. Decidir qué subconjunto alimenta cada capítulo y citarlo con DOI verificado.
4. Consultar Crossref y DataCite directamente para los cuatro DOI no confirmados de la sección 5; la búsqueda web no basta.
