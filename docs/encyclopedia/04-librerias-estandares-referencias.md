# 04. Catálogo de librerías, bibliotecas, estándares y referencias

## 4.1 Dependencias JavaScript/TypeScript declaradas

Fuente primaria: `package.json`. [INTERNO]

| Dependencia | Versión declarada | Rol enciclopédico |
|---|---:|---|
| `next` | 16.4.6 | framework web/App Router |
| `react` | 19.3.1 | UI/runtime React |
| `react-dom` | 19.3.1 | renderizado React para web |
| `ai` | ^7.0.181 | SDK de IA/orquestación |
| `@ai-sdk/react` | ^4.0.186 | integración React con AI SDK |
| `better-auth` | ^1.7.28 | autenticación |
| `drizzle-orm` | ^0.45.4 | acceso ORM a PostgreSQL |
| `pg` | ^8.23.1 | cliente PostgreSQL |
| `jose` | 6.2.18 | JOSE/JWT/JWK/firmas |
| `zod` | ^4.6.7 | validación de esquemas |
| `lucide-react` | ^1.79.0 | iconografía |
| `clsx` | ^2.1.1 | composición de clases |
| `tailwind-merge` | ^3.7.1 | resolución de clases Tailwind |
| `class-variance-authority` | ^0.7.1 | variantes de componentes |
| `@base-ui/react` | ^1.9.0 | primitives UI |
| `@shadcn/react` | ^0.3.1 | componentes/primitives |
| `@vercel/analytics` | 2.0.1 | analítica |
| `@vercel/speed-insights` | ^2.1.0 | métricas de rendimiento |
| `tailwindcss` | ^4.3.5 | estilos |
| `@tailwindcss/postcss` | ^4.3.5 | integración Tailwind/PostCSS |
| `typescript` | 7.0.2 | compilación estática |
| `postcss` | ^8.5 | procesamiento CSS |
| `shadcn` | ^4.23.1 | tooling de componentes |
| `h264-mp4-encoder` | ^1.0.12 | codificación de vídeo auxiliar |

El catálogo distingue **dependencia declarada** de **uso observado exhaustivamente**. No se considera esta tabla una prueba de que cada paquete sea usado por todas las rutas ni de que esté configurado para producción.

## 4.2 Dependencias Python auxiliares

Fuente: `tamv-msr/requirements.txt` y `requirements-dev.txt`. [INTERNO]

| Paquete | Versión | Rol |
|---|---:|---|
| cryptography | 50.0.1 | primitives criptográficas |
| starlette | 1.7.0 | servidor web ASGI |
| uvicorn | 0.54.0 | servidor ASGI |
| pytest | 9.1.1 | pruebas |
| httpx | sin pin | cliente HTTP para pruebas |

## 4.3 Frameworks y estándares técnicos

| OpenAPI | contrato de API pública | estándar externo + archivo local |
| W3C PROV | procedencia | marco externo |
| RO-Crate | empaquetado de artefactos de investigación | literatura/estándar abierto |
| SLSA | procedencia de builds | SLSA 1.2 es la especificación aprobada consultada en el corte |
| W3C Verifiable Credentials | modelo de credenciales verificables | W3C Recommendation, VC Data Model 2.0 |
| WCAG 2.2 | accesibilidad web | W3C Recommendation |
| NIST AI RMF | gestión de riesgo de IA | marco externo; NIST indica que AI RMF 1.0 está en revisión |
| FAIR | datos interoperables/reutilizables | principios externos |
| CARE | gobierno comunitario/indígena de datos | principios externos |
| TRUST | custodia de repositorios | principios externos |
| SPDX | licenciamiento/SBOM | estándar externo |
| OWASP API Security | riesgos de API | guía externa |
| OpenSSF | seguridad de software | herramientas/marcos externos |

### Versiones externas verificadas al 2026-12-01

- **OpenAPI Specification 3.2.1**, publicada el 10 de septiembre de 2026. (fuente oficial: https://spec.openapis.org/oas/latest.html)
- **W3C Verifiable Credentials Data Model 2.0**, Recommendation del 15 de mayo de 2025. (fuente oficial: https://www.w3.org/TR/vc-data-model/)
- **WCAG 2.2**, Recommendation; la publicación oficial mantiene el historial de actualizaciones y recomienda 2.2 como objetivo de conformidad vigente. (fuente oficial: https://www.w3.org/TR/wcag/)
- **SLSA 1.2**, especificación aprobada. (fuente oficial: https://slsa.dev/spec/v1.2/)
- **NIST AI RMF 1.0** continúa vigente mientras NIST informa que está siendo revisado; NIST también publicó en 2026 una nota conceptual para un perfil de IA confiable en infraestructura crítica. (fuente oficial: https://www.nist.gov/itl/ai-risk-management-framework)

Estas versiones describen el estado de las fuentes externas consultadas; no implican conformidad de TAMV con ninguna de ellas.

## 4.4 Distinción crítica: estándar ≠ cumplimiento

El repositorio puede citar un estándar, implementar una parte del mismo o usarlo como guía sin cumplirlo integralmente.

Ejemplos:

- una referencia a SLSA no demuestra un nivel SLSA;
- una API OpenAPI no demuestra seguridad suficiente;
- una arquitectura con VC no demuestra confianza jurídica;
- una UI compatible con una pauta WCAG no demuestra conformidad completa;
- un runtime de IA inspirado en AI RMF no demuestra certificación NIST.

[INTERNO, I-14]

## 4.5 Bibliografía académica prioritaria

### Ciencia abierta, repositorios y procedencia

- Wilkinson et al. (2016), FAIR. https://doi.org/10.1038/sdata.2016.18
- Carroll et al. (2020), CARE. https://doi.org/10.5334/dsj-2020-043
- Lin et al. (2020), TRUST. https://doi.org/10.1038/s41597-020-0486-7
- Soiland-Reyes et al. (2021), RO-Crate. https://doi.org/10.3233/DS-210053

### Gobernanza digital latinoamericana

- Guerra González, Suárez Estrada & Cerratto Pargman (2022). https://doi.org/10.16921/chasqui.v1i149.4628
- Kasparian (2024). https://doi.org/10.1080/02692171.2024.2433443

### IA y seguridad de agentes

- Abdelnabi et al. (2023). https://doi.org/10.1145/3605764.3623985
- Debenedetti et al. (2025/2026 conference publication). https://doi.org/10.1109/SaTML68715.2026.00040
- NIST AI RMF 1.0. https://www.nist.gov/itl/ai-risk-management-framework

### Web3, metaverso y datos indígenas

- Dobson & Fernandez (2023). https://doi.org/10.3389/frma.2023.1160566
- Al-kfairy et al. (2025). https://doi.org/10.1109/ACCESS.2025.3564498
- Kim et al. (2026). https://doi.org/10.1016/j.icte.2026.09.014

### Licenciamiento y propiedad intelectual

- Välimäki (2002). https://doi.org/10.2139/SSRN.1261644
- Chestek (2012). https://doi.org/10.1093/JIPLP/JPR197
- Engelhardt (2013). https://doi.org/10.2966/SCRIP.100213.149

## 4.6 Fuentes primarias del proyecto

El repositorio incluye además:

- `public/research/soberania-digital/search-papers.bib`;
- `CITATION.cff`;
- licencias `LICENSE`, `LICENSE-DOCS`, `LICENSES.md`;
- `LICENSES/CC-BY-4.0.md`;
- `LICENSES/ODbL-1.0.md`;
- borradores de licencia privada y política de marcas.

Estos materiales deben leerse según su naturaleza jurídica/documental. Una nota de trabajo o borrador de licencia no equivale a un contrato jurídico vigente.

## 4.7 Reglas de reutilización

La investigación de licenciamiento mantenida en el corpus concluye que una arquitectura de licencias híbridas requiere cadena de titularidad y autoridad de relicenciamiento por contribución.

Por tanto:

- un repositorio público no implica permiso para copiar;
- un DCO no debe interpretarse automáticamente como concesión de relicenciamiento comercial;
- las marcas requieren control separado;
- las dependencias deben conservar sus propias licencias y avisos;
- la documentación puede tener una licencia distinta al código.

[INTERNO, I-14; EXTERNO: https://doi.org/10.2139/SSRN.1261644; https://doi.org/10.1093/JIPLP/JPR197]

