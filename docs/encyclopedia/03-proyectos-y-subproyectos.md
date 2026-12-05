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

## 9. Ficha mínima por sistema

El catálogo no debe ser una tabla de nombres. Cada entrada requiere una ficha que permita decidir si el sistema puede integrarse, citarse o sólo mencionarse. La ficha propuesta:

```json
{
  "systemId": "core-network",
  "displayName": "TAMV Online Network (núcleo)",
  "canonicalRepo": "OsoPanda1/desarrollo-tamv-online-network",
  "commitInspected": "<SHA>",
  "license": "<identificador SPDX o 'no consta'>",
  "identityDomain": "Better Auth / PostgreSQL",
  "dataCustody": ["perfiles", "contribuciones", "recibos"],
  "exposedApis": ["/api/v1/ecosystem", "/api/v2/msr/receipts/issue", "/api/v2/msr/receipts/verify"],
  "schemaVersion": "<migración máxima aplicada>",
  "testEvidence": ["comando", "fecha", "resultado"],
  "deployment": { "url": null, "servedCommit": null, "verifiedAt": null },
  "operationalOwner": null,
  "knownLimits": ["tenant fijo", "sin dispatcher de outbox"],
  "revocationProcedure": "…",
  "status": "implemented | tested | deployed | catalogued_only"
}
```

Campos ausentes se conservan como `null` o `no consta`; no se rellenan por analogía con otro repositorio.

## 10. Matriz de madurez por repositorio

La madurez se evalúa por evidencia observable, no por el tono del README. La escala usada es: **catalogado** (existe metadato), **inspeccionado** (se leyó código/documento), **probado localmente** (hay salida de pruebas), **desplegado** (entorno sirve el commit) y **verificado externamente** (tercero independiente). En este corte, ninguno de los ocho repositorios alcanza la última columna.

| Repositorio | Catalogado | Inspeccionado | Probado local | Desplegado | Verificado externo |
|---|---|---|---|---|---|
| desarrollo-tamv-online-network | Sí | Sí | Sí (suite local) | Parcial (SHA servido distinto) | No |
| tamvonline-weboficial.com | Sí | Parcial | No consta | No consta | No |
| WEBINSTITUCIONAL-TAMVONLINE | Sí | Parcial | No consta | No consta | No |
| tamv-core-atlas | Sí | Parcial | No consta | No consta | No |
| heptafederate-heart-3f66f855 | Sí | Parcial | No consta | No consta | No |
| metodo4l | Sí | Parcial | No consta | No consta | No |
| litle-atlas-suite | Sí | Parcial | No consta | No consta | No |
| litle-verified-trust | Sí | Parcial | No consta | No consta | No |

“Parcial” en inspección significa que se leyó README/manifiesto, no que se auditó el runtime completo. La columna “Probado local” del núcleo se refiere a la suite del repositorio, no a una prueba de integración con los otros siete.

## 11. Reglas de incorporación de un sistema al catálogo

1. **Procedencia:** enlace al repositorio y commit exacto; si es privado, se registra la existencia sin copiar contenido.
2. **Autoría:** quién mantiene el sistema y con qué relación respecto de TAMV. No se infiere oficialidad por el nombre de usuario.
3. **Licencia:** identificador SPDX o declaración explícita; sin licencia, el estado es “no reutilizable” a efectos del catálogo.
4. **Datos:** qué custodia, con qué base legal/consentimiento y qué retención.
5. **Contrato:** APIs, esquemas y versiones; un endpoint documentado sin prueba no es integración.
6. **Identidad:** dominio de autenticación y si comparte sesión con el núcleo (por defecto, no).
7. **Evidencia:** comando reproducible y salida, asociados a SHA.
8. **Límites:** lo que el sistema no hace, aunque el README lo insinúe.
9. **Revocación:** cómo se retira el acceso, se borran datos o se despublica contenido.
10. **Estado:** uno de los cinco niveles de la matriz, con fecha de revisión.

## 12. Qué no debe hacer este catálogo

- No debe contar ocho repositorios como ocho “federaciones operativas”.
- No debe presentar un fork o snapshot como sistema independiente sin comparar historial.
- No debe usar el número de estrellas, seguidores o commits como prueba de calidad.
- No debe fusionar dos repositorios con README similar sin diff, licencia e historial.
- No debe declarar “producción” un repositorio porque tenga un dominio asociado.
- No debe copiar código de un repositorio sin licencia compatible y autorización.

## 13. Criterios de cierre

- [ ] Los ocho sistemas tienen ficha con commit, licencia y estado.
- [ ] La matriz de madurez se actualiza con cada corte y no se hereda sin revalidar.
- [ ] Los repositorios catalogados pero no inspeccionados se marcan como tales.
- [ ] Las integraciones declaradas tienen contrato y prueba por servicio.
- [ ] Los sistemas privados no se indexan ni se copian.
- [ ] Cada afirmación de “desplegado” enlaza a evidencia de despliegue por SHA.
