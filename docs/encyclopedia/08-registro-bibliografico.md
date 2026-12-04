# 08. Registro bibliográfico y referencias académicas

## 1. Fuente bibliográfica canónica local

El repositorio mantiene una colección BibTeX en public/research/soberania-digital/search-papers.bib y un índice normalizado en data/governance/digital-sovereignty-bibliography.json. Deben tratarse como dos representaciones relacionadas: el BibTeX contiene las referencias; el JSON agrega un esquema, estadísticas y una clasificación temática editorial.

### Cobertura declarada por el índice
- Total de registros: 364.
- Con DOI: 352.
- Sin DOI: 12.
- Con año: 359.
- Sin año: 5.
- Con revista/venue: 335.
- Sin ese dato: 29.
- En el intervalo 2024–2026: 212.
- Años cubiertos según el resumen: 2014–2026.

### Limitaciones explícitas
El índice declara que las etiquetas temáticas son inferencias editoriales basadas en títulos y mapa de claves; no son keywords de los autores ni clasificación de revisión por pares. También declara que los abstracts y textos completos no fueron suministrados para esa generación, que el corpus no se considera exhaustivo/sistemático/representativo ni completamente revisado por pares, y que un DOI no prueba autoría, estado, calidad o licencia. Los datos inciertos e incompletos deben conservar sus flags; no corregirlos en silencio.

No se duplican aquí las 364 entradas. El archivo BibTeX y el JSON asociado son la lista completa del corte y están enlazados desde el registro de fuentes. Si se genera un export público adicional, debe derivarse de una única fuente de verdad y validarse por una prueba de sincronización.

## 2. Referencias seleccionadas para la arquitectura de evidencia y ciencia abierta

Estas referencias se seleccionan por relación temática; la cita no significa que la implementación TAMV sea conforme al artículo o al estándar.

1. Wilkinson, M. D. et al. (2016). “The FAIR Guiding Principles for scientific data management and stewardship”. Scientific Data, 3, 160018. https://doi.org/10.1038/sdata.2016.18  
   Relevancia: gestión de metadatos, encontrabilidad, acceso, interoperabilidad y reutilización. No exige que todos los datos sean abiertos ni sustituye licencia, consentimiento y política de acceso.

2. Augusto, A. et al. (2024). “SoK: Security and Privacy of Blockchain Interoperability”. 2024 IEEE Symposium on Security and Privacy, pp. 3840–3865. https://doi.org/10.1109/SP54263.2024.00255  
   Relevancia: analizar intermediarios, light clients, pruebas, privacidad, vulnerabilidades y límites de seguridad en interoperabilidad. Una topología federada no elimina los límites de confianza.

3. Goes, C. (2020). “The Interblockchain Communication Protocol: An Overview”. arXiv. https://doi.org/10.48550/arXiv.2006.15918  
   Relevancia: mensajes entre ledgers autenticados mediante light clients y estado/proofs. Es una referencia de protocolo, no evidencia de que TAMV implemente IBC.

4. Xie, T. et al. (2022). “zkBridge: Trustless Cross-chain Bridges Made Practical”. Proceedings of ACM CCS. https://doi.org/10.1145/3548606.3560652  
   Relevancia: verificación de pruebas para interoperabilidad; costes, disponibilidad y complejidad siguen siendo parámetros de diseño.

5. Torres-Arias, S. et al. (2019). “in-toto: Providing farm-to-table guarantees for bits and bytes”. USENIX Security Symposium, pp. 1393–1410. https://www.usenix.org/conference/usenixsecurity19/presentation/torres-arias  
   Relevancia: modelar cadena de suministro y provenance entre etapas. No demuestra que el build resultante sea seguro.

6. Newman, Z., Meyers, J. y Torres-Arias, S. (2022). “Sigstore: Software Signing for Everybody”. ACM CCS. https://doi.org/10.1145/3548606.3560596  
   Relevancia: firma y verificación de artefactos y evidencia pública de identidad. Firma válida e identidad del emisor no equivalen a verdad del contenido.

7. Zahan, N. et al. (2022). “OpenSSF Scorecard: On the Path Toward Ecosystem-Wide Automated Security Metrics”. IEEE Security & Privacy. https://doi.org/10.1109/MSEC.2023.3279773  
   Relevancia: métricas automatizadas de prácticas de seguridad como señal de triage, no certificación de ausencia de vulnerabilidades.

8. Bowe, S. et al. (2020). “ZEXE: Enabling Decentralized Private Computation”. 2020 IEEE Symposium on Security and Privacy, pp. 947–964. https://doi.org/10.1109/SP40000.2020.00050  
   Relevancia: computación privada y pruebas; no es evidencia de que TAMV despliegue ZK o ZEXE.

9. Ouadrassi, N. L. et al. (2026). “Toward Quantum-Safe Permissioned Blockchains: Evaluating Hybrid ML-DSA-65/ECDSA Signatures on Hyperledger Fabric”. IEEE Access, pp. 146672–146703. https://doi.org/10.1109/ACCESS.2026.3735938  
   Relevancia: ejemplo de evaluación híbrida poscuántica en un entorno controlado. No implica que cada capa de la arquitectura evaluada sea poscuántica ni que TAMV implemente ML-DSA.

10. NIST. (2024). FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard. https://csrc.nist.gov/pubs/fips/203/final  
    11. NIST. (2024). FIPS 204: Module-Lattice-Based Digital Signature Standard. https://csrc.nist.gov/pubs/fips/204/final  
    12. NIST. (2024). FIPS 205: Stateless Hash-Based Digital Signature Standard. https://csrc.nist.gov/pubs/fips/205/final  
    Relevancia: distinguir encapsulación de claves (ML-KEM) de algoritmos de firma (ML-DSA y SLH-DSA). No inferir adopción de producción por una mención.

13. W3C. (2022). Decentralized Identifiers (DIDs) v1.0. W3C Recommendation. https://www.w3.org/TR/did/  
    14. W3C. (2025). Verifiable Credentials Data Model v2.0. W3C Recommendation. https://www.w3.org/TR/vc-data-model/  
    Relevancia: modelos de identificadores y credenciales. Un estándar no crea por sí mismo un issuer, wallet, resolver o registro confiable.

15. IETF. (2020). RFC 8785: JSON Canonicalization Scheme (JCS). https://www.rfc-editor.org/info/rfc8785/  
    16. IETF. (2023). RFC 9457: Problem Details for HTTP APIs. https://www.rfc-editor.org/info/rfc9457/  
    17. IETF. (2001). RFC 3161: Internet X.509 Public Key Infrastructure Time-Stamp Protocol (TSP). https://www.rfc-editor.org/info/rfc3161/  
    Relevancia: canonicalización de JSON, formato de errores y sellado de tiempo. La referencia RFC en una especificación no demuestra conformidad ni servicio externo activo.

18. NIST. (2023). Artificial Intelligence Risk Management Framework (AI RMF 1.0). https://www.nist.gov/itl/ai-risk-management-framework  
    19. NIST. (2024). Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile, NIST AI 600-1. https://doi.org/10.6028/NIST.AI.600-1  
    Relevancia: estructurar identificación y tratamiento de riesgos de IA. No certifica que Isabella o las rutas de agentes satisfagan todos los controles.

## 3. Política bibliográfica

- Registrar nombre de autor conforme al original, título exacto, año, tipo, revista/editorial/actas, DOI/URL, versión/estado, licencia y fecha de consulta.
- Comprobar DOI en la agencia correspondiente (por ejemplo, Crossref o DataCite), no sólo por formato.
- Separar artículos revisados por pares, preprints, documentación técnica, normas, posts de producto y material institucional.
- No sumar métricas de fuentes diferentes sin metodología; número de citas no es calidad o verdad.
- No inferir licencias de artículo o dataset por encontrarse en acceso abierto.
- No marcar el corpus como revisión sistemática: no constan un protocolo registrado, criterios exhaustivos de inclusión/exclusión, deduplicación completa con revisión manual y doble cribado independiente.

## 4. Referencias cuyo uso precisa cautela

- DOI 10.5281/zenodo.19436662: atribución incompatible entre documentos internos; estado EN CONFLICTO.
- Zenodo, Figshare, OSF y otros identificadores se deben vincular a la versión exacta del objeto. No usar una referencia global como prueba de otra obra.
- La literatura obtenida de búsquedas Undermind se maneja como descubrimiento bibliográfico complementario; los resúmenes no leídos en texto completo no deben citarse como si se hubiera revisado el artículo completo.

## 5. Método de auditoría de una referencia

Auditar una referencia no es comprobar que “el DOI abre”. El procedimiento mínimo:

1. **Capturar** la cita tal como aparece en el texto, sin corregirla de memoria.
2. **Normalizar** sólo espacios y formato; conservar el título literal para detectar discrepancias.
3. **Resolver** el identificador en la agencia correspondiente (Crossref, DataCite, ORCID, ROR) y guardar la respuesta.
4. **Comparar** título, autores, año, tipo, venue y versión campo por campo.
5. **Clasificar** como `coincide`, `difiere`, `no resuelve`, `ambiguo` o `no comprobado`.
6. **Registrar** la decisión y el efecto sobre la afirmación que la cita respalda.
7. **Corregir** el texto y el registro, conservando la versión anterior cuando el cambio sea sustantivo.

La auditoría de 50 cadenas documentada en el registro de evidencia encontró coincidencias, alertas de diferencia DOI/título y cadenas sin coincidencia. Esos resultados deben conservarse como tales: una alerta no se convierte en “verificada” por repetición de la búsqueda.

## 6. Duplicados, versiones y relaciones

Un mismo trabajo puede aparecer como preprint, versión de congreso, artículo de revista, dataset y software. No son duplicados automáticos ni entradas independientes sin relación. El registro debe modelar:

- `sameWorkAs`: misma obra intelectual en otra forma.
- `preprintOf`: versión previa a revisión.
- `versionOf`: versión posterior o corregida.
- `datasetFor`: datos asociados a una publicación.
- `softwareFor`: código asociado a un resultado.
- `erratumOf`: corrección editorial.
- `retractedBy`: retractación.

Deduplicar por título normalizado sin comparar autores y año produce falsos positivos. Fusionar dos obras distintas por DOI compartido produce falsos negativos. La regla es conservar ambas entradas y registrar la relación, no borrar una.

## 7. Referencias de la expansión multiuniverso

Las siguientes obras fundamentan el capítulo 16 y se incorporan al registro de fuentes como referencias externas. Su inclusión no implica que TAMV las implemente ni que hayan revisado el proyecto.

20. Carroll, S. R., Herczog, E., Hudson, M., Russell, K., & Stall, S. (2021). Operationalizing the CARE and FAIR Principles for Indigenous data futures. *Scientific Data, 8*, 108. https://doi.org/10.1038/s41597-021-00892-0 — Complementa FAIR con autoridad comunitaria, beneficio colectivo y responsabilidad.
21. Soiland-Reyes, S. et al. (2021). Packaging research artefacts with RO-Crate. *Data Science, 4*(2), 97–138. https://doi.org/10.3233/DS-210053 — Modelo de paquete de investigación con metadatos y relaciones; no garantiza reproducibilidad por sí solo.
22. Lin, D. et al. (2020). The TRUST Principles for digital repositories. *Scientific Data, 7*, 144. https://doi.org/10.1038/s41597-020-0486-7 — Transparencia, responsabilidad, enfoque de usuario, sostenibilidad y tecnología para repositorios.
23. Collins, A. J., Koehler, M., & Lynch, C. J. (2024). Methods That Support the Validation of Agent-Based Models: An Overview and Discussion. *Journal of Artificial Societies and Social Simulation, 27*(1), 11. https://doi.org/10.18564/jasss.5258 — Métodos de validación; ningún método único prueba un modelo para todo uso.
24. Page, M. J. et al. (2021). The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. *BMJ, 372*, n71. https://doi.org/10.1136/bmj.n71 — Guía de reporte de revisiones sistemáticas; su cita no convierte el corpus local en una revisión sistemática.

Estas referencias se registran con `status: reference_only` y `role` específico. No se presentan como aval de TAMV.

El capítulo 16 incluye una bibliografía semilla complementaria para el grafo de conocimiento, la estructura afirmación-evidencia, la cita de software y la sostenibilidad de infraestructuras abiertas. Estas referencias seleccionadas no se suman automáticamente a los 364 registros normalizados del corpus temático de soberanía digital; deben incorporarse mediante el flujo de normalización y reconciliación de BibTeX si se decide ampliar ese corpus. La cantidad de 364 sigue siendo el recuento del índice temático, no el número total de referencias citadas en todos los capítulos.

## 8. Criterios de cierre del capítulo

- [ ] Cada referencia citada tiene ID, fuente y estado de comprobación.
- [ ] Las discrepancias DOI/título se conservan y no se normalizan en silencio.
- [ ] Las versiones y relaciones entre obras están modeladas.
- [ ] Las referencias nuevas del capítulo 16 están en el registro de fuentes.
- [ ] El corpus de 364 entradas sigue siendo la fuente canónica y no se duplica a mano.
- [ ] Ninguna cita se presenta como revisión por pares del proyecto.
- [ ] La fecha de consulta y la licencia conocida constan por referencia.
