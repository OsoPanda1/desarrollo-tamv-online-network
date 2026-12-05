# 09. Auditoría de la fuente V3 y registro de afirmaciones

**Edición integrada:** Enciclopedia de Conocimiento Nativo V4.0  
**Corte editorial:** 2026-12-01 (America/Mexico_City)  
**Fuente primaria analizada:** `Enciclopedia_Conocimiento_Nativo_TAMV_Online_Network_V3_Canonica.docx`  
**SHA-256 del archivo recibido:** `d6318c4bc3c8a4849512802a98af9f8937a529df15b95ae74acd9b34fe076284`  
**Extensión fuente:** 15 páginas; versión impresa en cubierta: V3.0, diciembre de 2026.  
**Commit que originó el DOCX:** [NO CONSTA EN FUENTES].  
**Resultado de auditoría:** fuente incorporada; cifras y afirmaciones sujetas a su procedencia, no promovidas automáticamente a hechos actuales.

## 9.1 Propósito y regla de preservación

Este capítulo conserva la fuente V3 como un testimonio documental de lo que el proyecto comunicó en esa edición. La integración a la enciclopedia añade trazabilidad y límites; no reescribe silenciosamente la fuente ni convierte sus declaraciones en evidencia independiente.

Se distinguen cuatro objetos:

1. **Afirmación de V3:** lo que el documento dice.
2. **Artefacto interno:** código, configuración, contrato, test o documento local que puede respaldarla.
3. **Estado de revisión:** lo observado al contrastar V3 con el repositorio en el corte declarado.
4. **Verificación externa:** registro, publicación o evaluación de un tercero consultado con alcance identificable.

Una frase puede estar correctamente transcrita de V3 y, aun así, no haber quedado verificada como estado actual.

## 9.2 Metadatos y procedencia

| Campo | Valor | Tratamiento |
|---|---|---|
| Título | Enciclopedia de Conocimiento Nativo — TAMV Online Network | Transcripción de cubierta |
| Versión de la fuente | V3.0 | Versión declarada por la fuente |
| Fecha mostrada | Diciembre de 2026 | Mes declarado; no identifica un commit |
| Ámbito declarado | Técnico, público, académico y de auditoría | Propósito editorial |
| Repositorio citado | `OsoPanda1/desarrollo-tamv-online-network` | Identificador del proyecto |
| Hash del DOCX recibido | `d6318c4bc3c8a4849512802a98af9f8937a529df15b95ae74acd9b34fe076284` | Identifica el archivo recibido; no verifica las afirmaciones |
| Commit fuente | [NO CONSTA EN FUENTES] | No atribuir métricas a un SHA no indicado |

El hash reconoce exactamente el ejemplar V3 incorporado; no demuestra autoría legal, integridad histórica previa, exactitud factual ni publicación externa.

## 9.3 Registro de métricas declaradas en V3

La tabla reproduce las cifras reportadas por el DOCX. La columna de estado evita tratarlas como recuento vigente sin reconstruir su corte.

| Métrica V3 | Valor reportado | Evidencia necesaria para promoverla |
|---|---:|---|
| Horas de ingeniería | Más de 23.100 | Bitácora auditable, periodo, método de cómputo y actividades incluidas |
| Archivos de página | 48 | Commit y comando de inventario reproducible |
| Rutas API | 63 | Commit y regla de conteo de rutas |
| Suites de pruebas | 57 | Inventario y definición de “suite” |
| Migraciones SQL | 8, numeradas 0001–0008 | Árbol histórico y tabla de migraciones del corte |
| Pruebas Node.js | 543 superadas | Logs, comando, runner, SHA y resultado |
| Pruebas Python | 12 superadas | Logs, comando, entorno, SHA y resultado |

**Clasificación:** [DECLARADO, fuente V3]. El DOCX no ofrece el SHA que produjo esos números ni logs adjuntos que permitan repetirlos. No deben citarse como contadores del árbol actual.

En la rama de trabajo de la enciclopedia, la evidencia de repositorio posterior registra un árbol mayor y una secuencia de migraciones que llega a `0015`. Eso no demuestra que los valores históricos fueran falsos: indica que corresponden a cortes distintos. El recuento actual debe regenerarse desde un SHA específico con comandos reproducibles antes de sustituir estas cifras en un resumen público.

## 9.4 Stack tecnológico declarado y contraste requerido

V3 registra: Next.js 16.4.6, React 19.3.1, TypeScript 7.0.2, PostgreSQL, Drizzle ORM, Better Auth, Zod y AI SDK 7. En el repositorio, las versiones declaradas en `package.json` son evidencia interna para ese commit; por sí solas no prueban uso exhaustivo de cada paquete, configuración productiva, disponibilidad del servicio ni compatibilidad de cada ruta.

La regla de publicación es: “dependencia declarada” no equivale a “uso observado”, “integración funcional”, “despliegue” o “conformidad”.

## 9.5 Arquitectura tripartita declarada por V3

V3 describe tres planos conceptuales:

| Plano declarado | Ejemplos mencionados en V3 | Límite de afirmación |
|---|---|---|
| Discursivo y ciencia abierta | Portal institucional, Zenodo, OSF, tesis/documentación | La presencia de registros no demuestra que todos los procesos estén sincronizados |
| Infraestructura criptográfica | DM-X4, CITEMESH, cifrado híbrido/PQC | Distinguir diseño, código, intercambio real y operación distribuida |
| Metaverso XR y economía | RDM Digital Hub 4D, FairSplit, Nubiwallet, UTAMV | No prueba por sí mismo sensores en vivo, pagos reales ni gemelo territorial conectado |

Esta tripartición se conserva como marco conceptual V3. Se complementa con el inventario técnico del repositorio, pero no sustituye un diagrama desplegado o contratos de integración.

## 9.6 Afirmaciones funcionales y tratamiento requerido

| Afirmación V3 | Registro de esta enciclopedia | Regla para una publicación defendible |
|---|---|---|
| Isabella AI / TINA / IKES y módulos ORION, SOPHIA, ARGUS, MNEMOS, LUMEN | Arquitectura declarada; se verifican por separado los ficheros que existen en el commit actual | No afirmar ejecución conjunta, memoria persistente ni independencia de proveedor sin pruebas de runtime |
| LATAMV 2.0, C.R.O.W.N. y ClaimGuard | Marco y módulos de gobernanza presentes en documentación/código según sus rutas | No convertir el mapeo conceptual a EU AI Act, GDPR, ISO/IEC 42001 o NIST AI RMF en certificación legal |
| BookPI / MSR v2 | Implementación y pruebas acotadas en el repositorio | No afirmar inmutabilidad absoluta ni anclaje DLT multinodo si no hay anclaje externo y consenso operativo demostrados |
| TPVA v1 / CEV | Contratos y verificadores offline | No afirmar certificado externo jurídicamente vinculante |
| RDM Digital Hub 4D | Diseño y simulación/interfaz según alcance documentado | Sensores, cámaras, telemetría y gemelo vivo requieren fuente de dispositivo, fecha, conectividad, consentimiento y logs |
| TAMV Creator Intelligence / `tamv-pack` | V3 declara 41 habilidades y cita un DOI | Recontar el catálogo en el commit indicado; una firma/hash no prueba que la acción sea segura |
| FairSplit 85/5/10 | Regla declarada por V3 | No afirmar transacciones o distribución real sin evidencia de operación |
| `did:tamv:userId` | Identificador/propuesta propia según V3 | No presentarlo como método DID registrado por W3C |
| PQC | V3 cita Kyber-1024 y Dilithium-87 | Registrar el nombre y la versión exactos del artefacto criptográfico; no inferir conformidad por similitud de nombres |
| “543 Node.js + 12 Python” | Métrica histórica declarada | No equivale al estado de CI del nuevo SHA ni a cobertura total |

## 9.7 Registros persistentes y publicaciones citadas por V3

Los siguientes identificadores se conservan como datos declarados en la fuente, pendientes de comprobar individualmente tanto la ficha externa como sus metadatos y archivos asociados:

| Registro indicado en V3 | URL estable de consulta | Estado de esta incorporación |
|---|---|---|
| DOI BookPI / CITEMESH: `10.5281/zenodo.19436662` | https://doi.org/10.5281/zenodo.19436662 | Declarado por la fuente; comprobar ficha y contenido |
| DOI Isabella AI: `10.5281/zenodo.20606361` | https://doi.org/10.5281/zenodo.20606361 | Declarado por la fuente; inspeccionar ficha, versión y archivos |
| OSF: `p68bc`; DOI `10.17605/OSF.IO/P68BC` | https://doi.org/10.17605/OSF.IO/P68BC | Declarado por la fuente; revisar proyecto y versión |
| Figshare: `10.6084/m9.figshare.32098846` | https://doi.org/10.6084/m9.figshare.32098846 | Declarado por la fuente; revisar ficha y archivos |
| TAMV Creator Intelligence: `10.5281/zenodo.24259962` | https://doi.org/10.5281/zenodo.24259962 | Declarado por la fuente; revisar ficha, versión y número de habilidades |
| ORCID: `0009-0008-5050-1539` | https://orcid.org/0009-0008-5050-1539 | Se conserva el ID citado; verificar ficha bibliográfica completa |
| ISNI: `0000-0005-3169-9229` | https://isni.org/isni/0000000531699229 | Se conserva el ID citado; adjuntar registro exportado o resultado concluyente |

Una página institucional que reproduce un DOI no sustituye la ficha del registrador. Una ficha DOI existente tampoco prueba por sí sola revisión por pares, validez científica, implementación de software o evaluación independiente.

## 9.8 Marcos normativos y científicos

V3 cita EU AI Act, GDPR, ISO/IEC 42001, NIST AI RMF, RFC 8785, RFC 3161, Ed25519, LFPDPPP, FAIR, CARE, TRUST, RO-Crate, SPDX y OWASP. La bibliografía puede conservarse como marco de comparación, pero cada relación debe etiquetarse como **cita**, **inspiración conceptual**, **mapeo parcial**, **implementación verificada** o **evaluación independiente de conformidad**.

La presencia de una referencia en una tabla no permite inferir que el sistema satisface un requisito normativo.

## 9.9 Deslinde de nomenclatura

V3 identifica otros repositorios u obras que usan “TAMV”, incluidos proyectos de visión artificial para impresoras 3D, forks relacionados con webcam, una implementación de KCP/ARQ y TAMV-I Test. Se preserva ese deslinde como afirmación documental del proyecto. Para publicaciones externas, cada repositorio debe enlazarse por URL canónica, autor/organización y descripción vigente, sin inferir relaciones más allá de lo que sus fuentes permiten.

## 9.10 Registro de discrepancias V3 ↔ repositorio

| Tema | Fuente V3 | Estado del repositorio en el corte auditado | Resolución editorial |
|---|---|---|---|
| Mapa de federaciones | Identidad, memoria, economía, XR, gobernanza/DAO, cognición, educación/PQC | Mapa de referencia distinto: identidad/confianza, conocimiento/investigación, gobernanza/responsabilidad, IA, aprendizaje/academia, economía/participación, territorio/comunidad | Conservar ambas taxonomías; utilizar el capítulo 10 sin equivalencias implícitas |
| HCU | V3 no desarrolla la nueva semilla federativa | Semilla histórica de 6 dominios más perfil sintético de 7 dominios | Ver capítulo 17 y `docs/architecture/hcu-reconciliation.md` |
| Migraciones | 8 migraciones 0001–0008 | Rama de trabajo posterior llega a 0015 | Marcar cifra V3 como snapshot histórico |
| Métricas de pruebas | 543 Node.js y 12 Python | CI posterior no proporciona logs ejecutables del corte actual | No declararlas como resultado vigente de CI |
| Producción | Algunas filas de V3 usan “producción” o “integrado” | Living Testbed y varios gates externos abiertos | Exigir evidencia del entorno y commit por componente |

## 9.11 Política de citas para uso académico

Antes de reutilizar una afirmación en artículo, solicitud de financiación, presentación institucional o due diligence:

1. Capturar la fuente primaria y su versión exacta.
2. Registrar el SHA del repositorio o la versión del registro.
3. Describir método, entorno y resultado cuando aplique.
4. Separar observaciones, supuestos, estimaciones y declaraciones.
5. Conservar resultados negativos y limitaciones.
6. Citar la ficha oficial; no atribuirle conclusiones que no evalúa.
7. No elevar el estatus epistemológico porque varias páginas repitan un texto de la misma fuente.

**Conclusión:** V3 es una fuente interna importante de la narrativa técnica e institucional de TAMV. Sus datos se conservan, pero sus métricas no se vuelven actuales ni sus declaraciones de madurez se vuelven independientes por incorporarlas a la enciclopedia.