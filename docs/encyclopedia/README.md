# Enciclopedia de Conocimiento Nativo — TAMV Online Network

**Versión:** 4.0.0  
**Fecha de corte:** 2026-12-01  
**Snapshot de árbol de referencia (histórico):** `17de2e3e9c0848762a18487c4a0342c9d5076005`  
**Rama de trabajo:** `chore/repository-sanitization-docs-dedup-2026-12`  
**Base:** `main` en `10a9ef8618bfa43a68b8148e60eefd453bffe916`

> Esta enciclopedia es la capa de conocimiento consolidada del repositorio. No reemplaza el código, las pruebas, los contratos, las migraciones, los logs de CI, la configuración de infraestructura ni las auditorías históricas. Su función es establecer una ruta de consulta única y trazable.

## Estructura

1. [Prefacio y metodología](00-prefacio-y-metodologia.md)
2. [Taxonomía del ecosistema](01-taxonomia-ecosistema.md)
3. [Arquitectura heptafederada, genealogía de mapas y entidades](02-arquitectura-heptafederada-y-variantes.md)
4. [Entidades, módulos y subproyectos](03-entidades-modulos-subproyectos.md)
5. [Librerías, estándares y referencias](04-librerias-estandares-referencias.md)
6. [Matriz de trazabilidad y evidencia](05-matriz-trazabilidad-evidencia.md)
7. [Guía de consulta por perfil](06-guia-consulta-usuarios.md)
8. [Estado de madurez, límites y registro de términos](07-estado-madurez-y-glosario.md)
9. [Inventario físico del corpus y bibliografía](08-inventario-fisico-corpus.md)
10. [Auditoría de la fuente V3 y registro de afirmaciones](09-auditoria-fuente-v3-y-registro-afirmaciones.md)
11. [Taxonomía heptafederada dual y matriz de correspondencia](10-taxonomia-heptafederada-y-matriz-correspondencia.md)
12. [Doctrina de verificación operativa y defensa ante pares](11-doctrina-verificacion-operativa.md)
13. [HCU: perfiles de grafo y reproducibilidad](12-hcu-perfiles-y-reproducibilidad.md)
14. [Éxodo Brutal — Manifiesto de TAMV Online Network para Latinoamérica](13-exodo-brutal-manifiesto-latinoamericano.md)

## Regla de lectura

Una afirmación dentro de esta enciclopedia debe poder clasificarse por origen:

- **[INTERNO]**: procede del repositorio o de documentación interna fechada.
- **[EXTERNO]**: procede de una norma, especificación, artículo o fuente externa identificable.
- **[DESARROLLO]**: corresponde a una decisión de implementación, iteración, experimento o propuesta.
- **[DECLARADO]**: afirmación del propio proyecto que todavía no constituye verificación independiente.
- **[NO CONSTA EN FUENTES]**: no existe evidencia suficiente en el corpus auditado para sostenerla.

## Edición V4.0 y procedencia incorporada

Se incorpora como fuente interna el DOCX V3 recibido el 1 de diciembre de 2026, identificado por SHA-256 `d6318c4bc3c8a4849512802a98af9f8937a529df15b95ae74acd9b34fe076284`. El capítulo 09 conserva sus afirmaciones y métricas como declaraciones del documento, sin elevarlas a hechos actuales. Los capítulos 10–12 separan las dos taxonomías de federaciones, unifican la doctrina de cinco niveles de verificación y documentan el perfil HCU de siete dominios.

**Recuento histórico de paths:** 969 archivos; 140 rutas bajo `docs/`; 14 archivos bajo `docs/encyclopedia/`; 15 archivos SQL de migración; 87 handlers bajo `app/api/`; 52 páginas bajo `app/`. Estos valores pertenecen exclusivamente al snapshot `17de2e3e9c0848762a18487c4a0342c9d5076005`; no deben presentarse como un recuento actual de la rama después de nuevas incorporaciones. Recontar el árbol de la revisión final antes de publicar métricas. En ningún caso son pruebas de calidad, cobertura o despliegue.

## Memoria cultural y manifiesto autoral

El capítulo [13. Éxodo Brutal — Manifiesto de TAMV Online Network para Latinoamérica](13-exodo-brutal-manifiesto-latinoamericano.md) conserva el manifiesto como fuente histórico-cultural y testimonio programático, con hash del archivo recibido y notas de cautela para sus cifras externas. Es memoria de la motivación del proyecto, no evidencia de que un módulo técnico esté implementado o desplegado.

## Doctrina de verificación y estados técnicos

La edición V4 adopta los cinco niveles de verificación operativa del capítulo 11: **DECLARADO → IMPLEMENTADO → PROBADO → DESPLEGADO → VERIFICADO EXTERNAMENTE**. Cada promoción exige evidencia propia vinculada al commit, entorno, método y alcance. La escala no sustituye los estados de artefacto **ESPECIFICADO**, **IMPLEMENTADO**, **VALIDADO**, **INTEGRADO**, **EN PRODUCCIÓN** y **EXTERNO-VERIFICADO** ni los estados del registro de federación. Son ejes separados y no se heredan automáticamente.

**No se permite inferir un estado superior a partir de uno inferior.**

## Fuente de autoridad

La jerarquía vigente del repositorio es:

1. comportamiento observable de código y pruebas;
2. contratos técnicos;
3. procedimientos de operación y liberación;
4. auditorías fechadas;
5. investigación, roadmap y estrategia.

Esta jerarquía está definida por `docs/README.md`. [INTERNO]

## Historial y evidencia

Los documentos históricos no se eliminan por parecer repetidos. Un documento fechado conserva:

- su contexto temporal;
- su rama o commit;
- sus hipótesis;
- los resultados observados en ese momento;
- las limitaciones conocidas.

La enciclopedia sintetiza ese material, pero no lo sustituye como evidencia primaria.

## Mantenimiento

Cada actualización de esta obra debe incluir:

- fecha de corte;
- commit auditado;
- fuentes nuevas o modificadas;
- cambios en estado de madurez;
- términos nuevos o reconciliados;
- contradicciones abiertas;
- validaciones ejecutadas realmente.

