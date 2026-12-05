# Publicación de la Enciclopedia TAMV: validación técnica y editorial

> Nota de coherencia (2026-12-05): este registro refleja el conjunto de capítulos vigente a su fecha de corte (00–16). Desde 2026-12-05 la enciclopedia tiene 21 capítulos (00–20); ver `evidence/chapter-registry.json`.

**Fecha de corte:** 2026-12-04  
**Repositorio:** `OsoPanda1/desarrollo-tamv-online-network`  
**Estado:** cambios de implementación escritos; build, pruebas completas, migración y despliegue pendientes de verificación.

## 1. Reconciliación del corpus recibido

El documento compilado aportado en conversación declara una edición editorial 0.5.0 y reúne los 17 capítulos canónicos numerados 00–16. La estructura canónica ya existe en `docs/encyclopedia/`; esta intervención se centra en mejorar el lector, la navegación jerárquica, la citación y el límite entre contenido público y contenido privado, sin duplicar el corpus compilado como una segunda fuente de verdad.

La denominación “Éxodo Brutal” se presenta como manifiesto cultural y programático, no como evidencia empírica ni validación técnica. La enciclopedia mantiene visibles los límites y estados de las afirmaciones.

## 2. Cambios escritos en el repositorio

- Índice de capítulos agrupado en cuatro colecciones temáticas.
- Capítulo 14, “Éxodo Brutal”, destacado como manifiesto latinoamericano y explícitamente separado de la evidencia empírica.
- Lector con tabla de contenido generada desde los encabezados Markdown, anclas estables, niveles jerárquicos y enlaces directos a secciones.
- Bloque de cita sugerida y procedencia del archivo fuente. No se inventa DOI: se indica que el capítulo no tiene DOI asignado en esta edición.
- Biblioteca de investigación privada separada de los 17 capítulos públicos, con API de acceso y panel editorial restringido a roles `admin`/`editor`.
- Esquema `encyclopedia_private_content`, migración `0017_encyclopedia_private_content.sql` y API con autorización de sesión y suscripción individual vigente; la publicación exige una declaración explícita de derechos/licencia y registra quién la confirmó.
- Respuestas privadas con `Cache-Control: private, no-store`; el plan empresarial no recibe acceso por inferencia.
- Pruebas de contrato añadidas para la tabla de contenido, procedencia/cita, migración y restricciones de acceso.

## 3. Política de acceso

| Nivel | Estado de diseño |
|---|---|
| Público / Free | Los 17 capítulos canónicos, metodología, fuentes, bibliografía, límites y manifiesto siguen siendo públicos en Git. |
| Membresía individual | La puerta de servidor admite solo una suscripción `active` o `trialing` con fecha de fin de periodo futura y plan `individual`. El contenido debe estar en PostgreSQL, publicado y clasificado para ese nivel. |
| Empresarial | Denegado por diseño hasta que exista autorización por organización, asiento, rol y revocación. |
| Registro sin pago | Permite crear perfil e iniciar sesión; no concede por sí mismo acceso a contenido de pago. |

## 4. Puertas que no se deben dar por cerradas

1. Aplicar la migración 0017 mediante el procedimiento de migraciones controlado, después de generar y revisar un plan nuevo contra el destino correcto.
2. Insertar únicamente material privado con derechos/licencia confirmados, revisión editorial y procedencia; no mover capítulos públicos a la tabla para aparentar exclusividad.
3. Ejecutar `pnpm typecheck`, `pnpm docs:encyclopedia:check` y `pnpm test`, además de `pnpm build`, contra el commit final.
4. Probar con base de datos: anónimo (401), sesión sin membresía (403), suscripción activa, vencida, cancelada, acceso a slug inexistente, revocación, publicación sin confirmación de derechos y errores de base de datos (503).
5. Confirmar el despliegue asociado al SHA y comprobar rutas públicas y privadas en un entorno real.
6. Probar el panel editorial autenticado `/portal/enciclopedia`, incluida creación, revisión de versiones, publicación solo con licencia explícita, retirada y revocación de acceso. El panel y API están escritos; su funcionamiento real depende de migración aplicada y pruebas de integración.

## 5. Validación bibliográfica puntual

La verificación externa de referencias encontró coincidencia para estas obras:

- Wilkinson et al. (2016), *The FAIR Guiding Principles for scientific data management and stewardship*, DOI [10.1038/sdata.2016.18](https://doi.org/10.1038/sdata.2016.18).
- Carroll et al. (2021), *Operationalizing the CARE and FAIR Principles for Indigenous data futures*, DOI [10.1038/s41597-021-00892-0](https://doi.org/10.1038/s41597-021-00892-0).
- Soiland-Reyes et al. (2022), *Packaging research artefacts with RO-Crate*, DOI [10.3233/DS-210053](https://doi.org/10.3233/DS-210053).
- Belhajjame et al. (2015), *Using a suite of ontologies for preserving workflow-centric research objects*, DOI [10.1016/j.websem.2015.01.003](https://doi.org/10.1016/j.websem.2015.01.003).
- W3C, *PROV-DM: The PROV Data Model*, [recomendación oficial](https://www.w3.org/TR/prov-dm/).

La validación puntual de metadatos no constituye una revisión sistemática ni certifica la pertinencia de cada referencia en todo el corpus. Una referencia previamente formulada como “The CARE Principles for Indigenous Data Governance” con DOI 10.5334/dsj-2021-043 no se pudo verificar; no debe sustituir a la referencia distinta que sí fue verificada arriba.

## 6. Investigación ampliada completada — revisión de metadatos y resúmenes

Se completaron dos búsquedas profundas en Undermind: la primera presenta 229 registros relevantes y la segunda 138. Los resúmenes consultados se basan en metadatos y abstracts disponibles, no en lectura integral de todos los textos ni en una revisión sistemática PRISMA. Los hallazgos orientan el diseño, pero cada fuente debe verificarse individualmente antes de una afirmación académica formal:

- [TAMV Encyclopedia Architecture and Evidence Publishing](https://app.undermind.ai/projects/35383148-1cf7-4662-8e78-a2ce27051a53?path=%2Finvestigacion-abierta%2FTAMV%20Encyclopedia%20Architecture%20and%20Evidence%20Publishing)
- [TAMV Secure Encyclopedia Membership and Knowledge Commons](https://app.undermind.ai/projects/35383148-1cf7-4662-8e78-a2ce27051a53?path=%2Finvestigacion-abierta%2FTAMV%20Secure%20Encyclopedia%20Membership%20and%20Knowledge%20Commons)

## 7. Criterio de publicación

El estado debe reportarse con la distinción `ESPECIFICADO ≠ IMPLEMENTADO ≠ PROBADO ≠ DESPLEGADO`. Esta nota registra cambios de código y decisiones editoriales; no certifica que el build, la migración, el contenido privado o el despliegue hayan pasado las puertas anteriores.
