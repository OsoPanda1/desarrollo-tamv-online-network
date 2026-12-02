# 03. Catálogo de proyectos, subproyectos y superficies

## 1. Regla del catálogo

El contrato de federación versionado en el repositorio enumera ocho proyectos de referencia. No constituye una lista completa de todos los repositorios de la cuenta ni prueba que los ocho runtimes estén integrados. El registro complementario de repositorios públicos relacionados es una exploración de metadatos y marca cada entrada como catalogada, no auditada.

## 2. Ocho repositorios del contrato de federación

| Repositorio | Responsabilidad descrita | Stack indicado por el inventario | Estado y limitaciones |
|---|---|---|---|
| [desarrollo-tamv-online-network](https://github.com/OsoPanda1/desarrollo-tamv-online-network) | Núcleo de comunidad/investigación, propuestas, moderación, HCU y APIs. | Next.js, React, TypeScript, PostgreSQL/Drizzle, Better Auth, pnpm. | Código y contratos presentes; pruebas, estado de migraciones y despliegue se deben verificar por SHA y entorno. |
| [tamvonline-weboficial.com](https://github.com/OsoPanda1/tamvonline-weboficial.com) | Aplicación institucional, TAMV ID, VETRA, perfiles y metadatos de investigación. | Next.js, Auth0/OIDC y Supabase según su README. | Aplicación separada; no se da por probado un SSO entre sistemas ni producción de cada integración. |
| [WEBINSTITUCIONAL-TAMVONLINE](https://github.com/OsoPanda1/WEBINSTITUCIONAL-TAMVONLINE) | Sitio institucional bilingüe estático y registros machine-readable. | HTML/CSS/JavaScript estáticos. | El README lo diferencia de la aplicación institucional Next.js; el ROR record listado es un borrador, no un identificador emitido. |
| [tamv-core-atlas](https://github.com/OsoPanda1/tamv-core-atlas) | Shell Core Kodex y pipeline de ingesta, normalización, clasificación y grafo Atlas. | Vite/TanStack Start, React SSR, TypeScript, workspace de Node según README. | Superposición estructural con Heptafederate Heart; requiere comparación de historial y fuente antes de decidir si existe duplicación. |
| [heptafederate-heart-3f66f855](https://github.com/OsoPanda1/heptafederate-heart-3f66f855) | Shell Heptafederate/Core Kodex y workspace Atlas. | README y organización similares al repo anterior. | No se ha demostrado si es fork, duplicado, snapshot o sistema divergente. No fusionar por similitud de README. |
| [metodo4l](https://github.com/OsoPanda1/metodo4l) | UTAMV Campus y rutas formativas Método 4L. | Turborepo, Next.js 15, React 18, Prisma, Express y Stripe indicados en el inventario. | Programa curricular independiente; no implica acreditación externa ni entitlements federados. |
| [litle-atlas-suite](https://github.com/OsoPanda1/litle-atlas-suite) | Workspace de literatura, metadatos y evidencia para el concepto LITLE. | Vite/TanStack Start, React y dependencias de datos descritas en su README. | Las declaraciones de certificación, DAC o quórum se tratan como diseño del proyecto, salvo que haya contrato y prueba independiente. |
| [litle-verified-trust](https://github.com/OsoPanda1/litle-verified-trust) | Propuesta de capa Trust Layer para evidencia. | Vite/TanStack Start, React, Supabase y AI SDK según el inventario. | La función de confianza requiere contratos, gestión de claves, tests y una raíz de confianza definida. La presencia histórica de un nombre de archivo .env fue un indicador de revisión, no prueba de secreto expuesto. |

## 3. Isabella Villaseñor AI: entidades y versiones diferenciadas

### Agente del repositorio núcleo
La aplicación importa un agente de Isabella en lib/isabella-agent.ts y herramientas de aplicación. Su inferencia depende de la configuración del runtime y de proveedores externos. No equivale a un modelo fundacional entrenado por TAMV.

### Runtime tabular
El documento isabella-native-ml-runtime describe una regresión logística binaria, normalización, descenso de gradiente, regularización L2 y métricas de holdout. Los modelos pasan por un estado de revisión y aprobación. Entre los límites especificados: la referencia de consentimiento del cliente no se verifica por sí sola; no se documenta aislamiento tenant/RLS suficiente en consultas administrativas; la aprobación de aplicación no equivale a firma criptográfica ni decisión CROWN; el componente no genera conversaciones ni aprende automáticamente de ellas.

### Terminus V6
El repositorio público [ISABELLA-VERSION-TERMINUS-V6](https://github.com/OsoPanda1/ISABELLA-VERSION-TERMINUS-V6) identifica su propio estado como borrador generado por motor hasta revisión humana nominal y declara que orquesta LLM externos, no que sea un modelo fundacional entrenado por TAMV. El repo, versión, licencia y ciclo de despliegue son independientes del núcleo.

### TINA y otros nombres
TINA, ISA-API, Isabella V6 y Terminus se mencionan en diferentes documentos con alcances y versiones que no siempre son equivalentes. La unificación completa de sus APIs, autoridades, versiones y datos **[NO CONSTA EN FUENTES]**.

## 4. Gobernanza, confianza y cumplimiento

- **LATAMV v2:** especificación de gobernanza y evaluador local determinista. El alcance de la implementación y sus límites se exponen en el capítulo 05.
- **CROWN:** familia de políticas y evaluación de decisiones. Un contrato no conectado a una ruta no demuestra que la ruta lo aplique.
- **LGS / ClaimGuard:** controles de afirmaciones y estado de evidencia; no equivalen a certificación científica o auditoría independiente.
- **TAMV Pass:** diseño/primera fase para intercambiar una sesión autenticada por JWT RS256 de corta duración bajo audiencia y scopes permitidos. Se documenta desactivado por defecto mientras falten gates.
- **VETRA:** aparece en fuentes institucionales como workflow de revisión/triage; su operación y autoridad deben comprobarse en su repo/entorno específico.

## 5. Evidencia, integridad y conocimiento

- **MSR v2:** recibos, verificadores, políticas, estados, idempotencia local y checkpoints Merkle locales.
- **CEV v1:** comprobante canónico de forma e integridad de payload; no prueba por sí solo autoría, verdad ni tiempo confiable.
- **TPVA Receipt v1:** contrato y verificador offline para recibos de build/artefacto, con verificación Ed25519 bajo las claves aceptadas por la política del verificador.
- **BookPI:** nombre utilizado en el proyecto para registros de eventos, persistencia y causalidad. Las garantías efectivas dependen de la implementación inspeccionada; no debe describirse como consenso distribuido sin nodos y protocolo demostrados.
- **HCU:** grafo y simulador exploratorio; la semilla de valores es una hipótesis declarada y la correspondencia con las siete áreas se mantiene abierta.
- **Atlas / Core Kodex / NextGen:** flujos para descubrimiento, normalización y publicación de snapshots. El código descubierto se considera dato no confiable y no debe ejecutarse automáticamente.
- **RDM Digital / Realito AI / nodo territorial:** visión de turismo, patrimonio y memoria territorial declarada. Gemelo digital en producción, conectividad mesh y mediciones de impacto **[NO CONSTA EN FUENTES]** en el corte principal.

## 6. Educación, literatura, comercio y economía

- **UTAMV / Método 4L:** modelo de aprendizaje que organiza lectura del sistema, lógica de diseño, laboratorio aplicado y legado digital. No equivale a acreditación por autoridad educativa externa.
- **LITLE:** proyecto de infraestructura de literatura y evidencia con aspiraciones de preservación, provenance y evaluación epistemológica. Certificación académica, DAO/DAC, quórum 5/7, firmas y autoridad institucional deben tratarse como declaraciones del README hasta auditar contratos, claves, pruebas y despliegue.
- **Membresías y Stripe:** el repo contiene dependencias, migraciones y runbooks de billing; esto no prueba cobros productivos, webhook configurado, conciliación, reembolsos ni liquidaciones.
- **FairSplit / Economía Fénix 75/25:** concepto económico declarado en los antecedentes. No se dispone aquí de evidencia de liquidaciones reales verificadas.

## 7. Repositorios públicos relacionados no auditados

El inventario machine-readable conserva metadatos de repositorios públicos con nombres relacionados con TAMV. Todos se etiquetan como catalogados, no auditados. Un resultado de búsqueda no basta para afirmar que sea oficial, la versión vigente, compatible, desplegado o licenciado para reutilización.

Los repositorios privados no se incluyen en el índice público ni se copia su contenido. Antes de integrar contenido, código, assets o datos, deben comprobarse autorización, licencia, procedencia y riesgos de privacidad.

## 8. Datos que necesita el catálogo para madurar

Para cada sistema se necesitan: responsable técnico, repo canónico, rama/commit, licencia efectiva, objetos/datos bajo custodia, endpoints, dominio de identidad, versión de esquema, pruebas reproducibles, URL de despliegue verificada, dependencias de operación, límites conocidos y procedimiento de revocación. Donde falte el dato: **[NO CONSTA EN FUENTES]**.
