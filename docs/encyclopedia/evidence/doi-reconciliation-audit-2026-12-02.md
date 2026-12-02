# Auditoría de reconciliación bibliográfica y DOI — corte 2026-12-02

**Versión:** 1.0.0 · **Base:** snapshot ORCID parcial aportado por el titular · **Estado:** auditoría preliminar, no cierre de todos los DOI.

## 1. Resultado ejecutivo

Se verificaron 50 cadenas de referencia en dos lotes de CitedEvidence Scholar: nueve referencias académicas y 41 identificadores de obras/versiones visibles en el fragmento ORCID.

| Resultado de CitedEvidence | Conteo | Interpretación |
|---|---:|---|
| Verified | 13 | Coincidencia de DOI/título en el índice consultado. |
| DOI mismatch | 6 | El índice detectó diferencia de título/metadatos; requiere contraste manual antes de llamarlo DOI incorrecto. |
| Not found | 31 | El índice no encontró coincidencia. **No demuestra que el DOI no exista.** |

El cotejo web dirigido encontró que varias alertas “DOI mismatch” eran títulos abreviados o falsos desajustes del motor. No se ha demostrado en esta pasada que alguno de los DOI aportados por el titular sea inexistente. Los 31 “not found” permanecen pendientes de resolución directa con registrador/repositorio.

## 2. Referencias académicas: metadatos normalizados

| DOI | Referencia corregida | Resultado |
|---|---|---|
| [10.1038/sdata.2016.18](https://doi.org/10.1038/sdata.2016.18) | Wilkinson et al. (2016). *The FAIR Guiding Principles for scientific data management and stewardship*. Scientific Data. | DOI y título verificados en CitedEvidence. |
| [10.5334/dsj-2020-043](https://doi.org/10.5334/dsj-2020-043) | Carroll et al. (2020). *The CARE Principles for Indigenous Data Governance*. Data Science Journal. | DOI y título verificados en CitedEvidence. |
| [10.1038/s41597-020-0486-7](https://doi.org/10.1038/s41597-020-0486-7) | Lin et al. (2020). *The TRUST Principles for digital repositories*. Scientific Data. | DOI y título verificados en CitedEvidence. |
| [10.3233/DS-210053](https://doi.org/10.3233/DS-210053) | Soiland-Reyes et al. *Packaging research artefacts with RO-Crate*. Data Science. | Título/DOI coinciden. CitedEvidence devuelve 2022; no conservar 2021 sin aclarar si se trata de una prepublicación distinta. |
| [10.1002/sys.21681](https://doi.org/10.1002/sys.21681) | Kleinwaks, Batchelor y Bradley (2023). *Technical debt in systems engineering—A systematic literature review*. Systems Engineering, 26(5), 675–687. | DOI correcto; corregir el título abreviado “Systems engineering debt”. Confirmado por Wiley/INCOSE. |
| [10.1016/j.jss.2022.111483](https://doi.org/10.1016/j.jss.2022.111483) | Melo, Fagundes, Lenarduzzi y Santos (2022). *Identification and measurement of Requirements Technical Debt in software development: A systematic literature review*. Journal of Systems and Software, 194, 111483. | DOI correcto. Aunque CitedEvidence lo marcó como mismatch, ScienceDirect y University of Oulu confirman el registro. No usar la corrección errónea del índice. |
| [10.6028/NIST.AI.600-1](https://doi.org/10.6028/NIST.AI.600-1) | NIST (2024). *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile*. | DOI/título verificados en CitedEvidence. |
| [10.3724/2096-7004.di.2024.0061](https://doi.org/10.3724/2096-7004.di.2024.0061) | Barzaghi et al. (2024). *A Proposal for a FAIR Management of 3D Data in Cultural Heritage: The Aldrovandi Digital Twin Case*. Data Intelligence, 6(4), 1190–1221. | DOI correcto; corregir título genérico “Digital twins of heritage”. Confirmado por la Universidad de Bolonia y DBLP. |
| [10.16921/chasqui.v1i149.4628](https://doi.org/10.16921/chasqui.v1i149.4628) | Guerra González, Suárez Estrada y Cerratto-Pargman (2022). *Construyendo soberanía digital en América Latina: un análisis de las iniciativas de cuatro colectivos sociales*. Chasqui, 1(149), 227–242. | DOI correcto; reemplazar título genérico “Digital sovereignty in Latin America” por el publicado. |

**Fuentes externas de cotejo:** [Wiley/INCOSE](https://incose.onlinelibrary.wiley.com/doi/10.1002/sys.21681), [ScienceDirect](https://www.sciencedirect.com/science/article/pii/S0164121222001650), [University of Oulu](https://oulurepo.oulu.fi/handle/10024/33470), [University of Bologna](https://cris.unibo.it/handle/11585/1000766), [registro bibliográfico Chasqui](https://www.mendeley.com/catalogue/be80a783-c63c-3f9a-8c14-e151cc9ea40d/).

## 3. DOI de TAMV encontrados por el índice

Estos identificadores obtuvieron coincidencia exacta o sustancial en CitedEvidence:

| DOI | Resultado |
|---|---|
| [10.5281/zenodo.22939783](https://doi.org/10.5281/zenodo.22939783) | Coincidencia de título: TINA — Trusted Intelligence, Native & Adaptive. |
| [10.5281/zenodo.21400907](https://doi.org/10.5281/zenodo.21400907) | Coincidencia de título: NODO CERO RDM DIGITAL HUB. |
| [10.5281/zenodo.20802424](https://doi.org/10.5281/zenodo.20802424) | Coincidencia de título: Atlas Transcendence. |
| [10.5281/zenodo.20606360](https://doi.org/10.5281/zenodo.20606360) | Coincidencia de título: Evaluación Pública de Consistencia Conceptual de Isabella. |
| [10.5281/zenodo.20538364](https://doi.org/10.5281/zenodo.20538364) | Coincidencia de título: La Paradoja de la Comprensión Emergente. |
| [10.5281/zenodo.20518074](https://doi.org/10.5281/zenodo.20518074) | Coincidencia sustancial; comparar título completo y referencia cruzada a Figshare. |
| [10.6084/m9.figshare.32135386](https://doi.org/10.6084/m9.figshare.32135386) | Coincidencia de título: Compendium of Technological Sovereignty. |
| [10.5281/zenodo.22996121](https://doi.org/10.5281/zenodo.22996121) | Coincidencia de título: PRESENTACIÓN GLOBAL TÉCNICA DE ISABELLA VILLASEÑOR AI; identificador distinto de .22996122. |
| [10.5281/zenodo.23034324](https://doi.org/10.5281/zenodo.23034324) | Registro localizado con título ampliado: incluye “Informe técnico-académico crítico y addendum geopolítico-operacional”. |
| [10.5281/zenodo.21694236](https://doi.org/10.5281/zenodo.21694236) | Registro localizado con título ampliado del Documento Magno Canónico; confirmar relación con .21694237. |

La coincidencia en un índice no valida calidad científica, revisión por pares, contenido, implementación ni conformidad técnica.

## 4. Identificadores no encontrados en CitedEvidence

Se enumeran para que la reconciliación sea reproducible. Cada entrada es **no cotejada directamente**, no “inexistente”.

- **OSF:** `10.17605/OSF.IO/T3WMY`.
- **Zenodo:** `10.5281/zenodo.23418238`, `10.5281/zenodo.23337697`, `10.5281/zenodo.23313601`, `10.5281/zenodo.22996122`, `10.5281/zenodo.21694237`, `10.5281/zenodo.20400447`, `10.5281/zenodo.20399769`, `10.5281/zenodo.19562517`, `10.5281/zenodo.19436662`, `10.5281/zenodo.19564367`, `10.5281/zenodo.20105366`, `10.5281/zenodo.19414631`, `10.5281/zenodo.20071455`, `10.5281/zenodo.19411506`, `10.5281/zenodo.19997063`, `10.5281/zenodo.19436661`, `10.5281/zenodo.23418237`, `10.5281/zenodo.23337696`, `10.5281/zenodo.23313602`, `10.5281/zenodo.23034325`, `10.5281/zenodo.22939784`, `10.5281/zenodo.20802425`, `10.5281/zenodo.20606361`, `10.5281/zenodo.20538366`, `10.5281/zenodo.20518075`.
- **Figshare:** `10.6084/m9.figshare.33029609`, `10.6084/m9.figshare.32508306`, `10.6084/m9.figshare.32337309`, `10.6084/m9.figshare.32135389`, `10.6084/m9.figshare.32098846`.

## 5. Resolución de versiones y próximos pasos

Zenodo explica que cada versión publicada puede tener su propio registro e identificador. Por ello, no declarar duplicados solo por diferencias numéricas entre DOI: https://help.zenodo.org/docs/deposit/about-records/

1. Recuperar metadatos directamente desde DataCite/Crossref y las APIs de Zenodo, Figshare y OSF.
2. Registrar título exacto del repositorio y conservar en otro campo el título transcrito en ORCID.
3. Almacenar por obra: DOI de concepto, DOI de versión, relación de versión, fecha, autores, licencia, URL, versión y hash de archivos cuando esté disponible.
4. Comparar `10.5281/zenodo.19436661` y `10.5281/zenodo.19436662` como registros separados hasta comparar metadatos, archivos y relaciones.
5. No inferir peer review ni validación técnica porque un DOI resuelva o el depósito esté publicado.
6. Mantener el snapshot ORCID como fragmento aportado por el titular, no como exportación completa de las 33 obras.

## 6. Límite

Este informe normaliza referencias académicas y conserva los resultados de una herramienta de búsqueda bibliográfica. No descarga todos los archivos depositados, no autentica la exportación ORCID y no completa la resolución directa de los 31 identificadores no encontrados en CitedEvidence.
