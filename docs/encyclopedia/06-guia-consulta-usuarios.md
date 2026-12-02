# 06. Guía de consulta y uso

## 6.1 Usuario general

### Preguntas frecuentes

**¿Qué es TAMV Online Network?**

Una plataforma en evolución orientada a investigación, colaboración, gobernanza y preservación de evidencia digital. [INTERNO]

**¿TAMV es ya una infraestructura federada entre todos sus repositorios?**

No consta. El catálogo registra repositorios externos y establece estados de integración; la mayor parte del ecosistema externo se mantiene en `catalogued`. [INTERNO]

**¿Qué son las siete federaciones?**

Son el mapa de referencia actualmente utilizado por el repositorio: Identidad y confianza; Conocimiento e investigación; Gobernanza y responsabilidad; Inteligencia artificial; Aprendizaje y academia; Economía y participación; Territorio y comunidad.

**¿Ese mapa siempre fue igual?**

No. El corpus conserva seis variantes históricas diferentes.

**¿Isabella es una IA en producción?**

El repositorio contiene implementación y contratos de Isabella. El estado de producción de cualquier instancia concreta depende del entorno y de la evidencia de despliegue.

**¿Las federaciones F01–F07 de la enciclopedia V3 son las mismas que R1–R7 del repositorio?**

No se debe asumir equivalencia. La fuente V3 y el repositorio contienen mapas heptafederados diferentes. La enciclopedia registra una matriz candidata en el capítulo 10; ninguna fila se considera equivalencia aprobada hasta que exista una decisión arquitectónica versionada.

**¿El HCU es una predicción científica?**

No. La documentación lo presenta como un modelo exploratorio y conserva hipótesis y límites.

**¿El simulador HCU ya cubre las siete federaciones?**

Sí, mediante el perfil seleccionable `federations-v1`, con siete dominios, 21 átomos provisionales y 21 relaciones sintéticas. La federación F6 es Economía y participación. Estos valores permiten probar el motor y no son datos observados ni calibrados. La semilla histórica del hub conserva sus seis dominios y no se reescribe ni se fuerza a corresponder uno a uno con el mapa federativo. El perfil nuevo no se ha aplicado a la base de datos.

**¿MSR elimina el gas de blockchain?**

No. MSR v2 permite trabajo local/checkpointing y documenta límites explícitos; no equivale a un relayer/paymaster EVM activo.

## 6.2 Creador / autor

Ruta recomendada:

`/origenes` → `/proyectos` → `/investigacion` → `/fuentes` → `/auditoria-creator`.

Consultar además:

- TPVA;
- OpenAPI;
- licencias;
- identificadores;
- evidencia de procedencia.

Regla: un DOI/ORCID/Zenodo/OSF demuestra un identificador o registro; no demuestra automáticamente peer review, impacto, legalidad, seguridad o producción.

## 6.3 Investigador

Ruta recomendada:

1. `docs/encyclopedia/04-librerias-estandares-referencias.md`;
2. `docs/research/SECTION_EVIDENCE_AND_CITATIONS.md`;
3. `public/research/soberania-digital/search-papers.bib`;
4. registros Undermind correspondientes.

### Pregunta metodológica central

Antes de citar un resultado, distinguir:

- fuente primaria;
- síntesis;
- metadato;
- hipótesis de proyecto;
- evidencia experimental;
- evaluación de tercero.

## 6.4 Desarrollador

Ruta recomendada:

`README` → `docs/README.md` → referencia técnica → contrato específico → tests → runbook operativo.

Áreas prioritarias:

- API/OpenAPI;
- auth;
- governance;
- Isabella;
- MSR;
- HCU;
- ecosystem federation;
- migrations;
- release gates.

### Regla

No modificar una API, migración o contrato suponiendo que el documento es la única fuente de verdad.

Comparar siempre con:

- código;
- schema;
- pruebas;
- migración;
- configuración.

## 6.5 Integrador externo

Leer primero:

`docs/architecture/ecosystem-federation-v1.md`.

El flujo recomendado es:

1. catalogar;
2. acordar contrato;
3. definir ownership;
4. implementar adaptador;
5. probar integración;
6. verificar despliegue;
7. elevar estado.

No copiar repositorios ni compartir secretos antes de la revisión de compatibilidad y licencia.

## 6.6 Responsable de gobernanza

Consultar:

- `docs/governance/`;
- `docs/security/`;
- `docs/research/open-investigations-register.md`;
- matriz de evidencia de esta enciclopedia.

Para agentes, verificar:

- identidad;
- capabilities;
- presupuesto;
- credenciales;
- herramienta;
- procedencia;
- kill switch;
- auditoría.

La literatura de seguridad de agentes recomienda controlar las autorizaciones fuera del modelo y no confiar exclusivamente en prompts o filtros textuales. [EXTERNO: https://doi.org/10.1145/3605764.3623985]

## 6.7 Responsable de producto / operaciones

Consultar:

- readiness scorecard;
- release gates;
- deployment verification;
- membership billing;
- migration runbook;
- verificación Vercel.

Nunca leer un porcentaje histórico como estado actual sin comprobar:

- SHA;
- fecha;
- ejecución;
- entorno;
- logs.

## 6.8 Protocolo de actualización de esta enciclopedia

Un cambio debe crear una actualización con:

**1. Identificación**

- fecha;
- commit;
- branch;
- autor/editor.

**2. Cambio conceptual**

- término;
- definición anterior;
- definición nueva;
- razón;
- fuentes.

**3. Cambio técnico**

- archivos;
- tests;
- migraciones;
- despliegue.

**4. Cambio epistemológico**

- pasa de propuesta → implementación;
- implementación → validación;
- validación → producción;
- o retrocede si la evidencia deja de estar disponible.

## 6.9 Regla de navegación para usuarios

Las superficies públicas pueden presentar el ecosistema de forma intuitiva, pero la enciclopedia debe permanecer como referencia de alta precisión.

Cuando una interfaz simplifique una idea compleja, el lector debe poder llegar al documento primario en un máximo de dos saltos.

## 6.10 Criterios de actualización continua

Una entrada debe revisarse cuando:

- cambia el contrato;
- cambia la nomenclatura;
- se elimina un módulo;
- cambia el estado de integración;
- se añade una migración;
- aparece nueva evidencia;
- una investigación contradice una afirmación;
- un proveedor cambia de versión relevante;
- una ley/estándar externo cambia.

No debe actualizarse solo por estética.

