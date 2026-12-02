# Enciclopedia de Conocimiento Nativo — TAMV Online Network

**Versión:** 1.0.0  
**Fecha de corte:** 2026-12-01  
**Commit auditado:** `ecb94a013d954b6f6de5172cc940d9c004f9c181`  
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

## Regla de lectura

Una afirmación dentro de esta enciclopedia debe poder clasificarse por origen:

- **[INTERNO]**: procede del repositorio o de documentación interna fechada.
- **[EXTERNO]**: procede de una norma, especificación, artículo o fuente externa identificable.
- **[DESARROLLO]**: corresponde a una decisión de implementación, iteración, experimento o propuesta.
- **[DECLARADO]**: afirmación del propio proyecto que todavía no constituye verificación independiente.
- **[NO CONSTA EN FUENTES]**: no existe evidencia suficiente en el corpus auditado para sostenerla.

## Regla de madurez

La enciclopedia usa cuatro estados separados:

| Estado | Significado |
|---|---|
| **ESPECIFICADO** | El comportamiento o arquitectura está documentado en un contrato, especificación o decisión. |
| **IMPLEMENTADO** | Existe código o artefacto correspondiente en el commit auditado. |
| **VALIDADO** | Existe una prueba, comprobación o ejecución concreta vinculada al comportamiento. |
| **EN PRODUCCIÓN** | Existe evidencia del despliegue/entorno objetivo y de su funcionamiento en ese entorno. |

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

