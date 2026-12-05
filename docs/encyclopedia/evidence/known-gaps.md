# Brechas, exclusiones y acciones de cierre

**Corte de origen:** d600e3a77b233ac705329af850d347f31dd46fdf  
**Estado:** abierto. Este inventario no declara las brechas como cerradas.

## A. Fuente y atribución
1. Los seis documentos originales de los mapas históricos procedían de Drive y no son parte del árbol Git consultado; aquí se conserva la transcripción del informe de reconciliación.
2. DOI 10.5281/zenodo.19436662 tiene atribuciones incompatibles entre documentos. La atribución de la evaluación de Isabella también aparece asociada a 10.5281/zenodo.20606361.
3. Los espacios externos de Undermind no se importaron exhaustivamente a Git.
4. No se validaron los 364 registros bibliográficos uno por uno contra los registradores/editoriales.
5. Material privado o no versionado no se incluye ni copia sin autorización/licencia.

## B. Arquitectura e implementación
6. El mapa de siete áreas del portado no resuelve los seis mapas históricos.
7. La relación de seis dominios HCU con las siete áreas sigue abierta.
8. La semilla HCU se documentó como no aplicada a DB en la nota de origen; aplicación actual a producción [NO CONSTA EN FUENTES].
9. El contrato de federación enumera ocho repositorios, pero no demuestra integración completa de runtimes.
10. El bridge de búsqueda federada está desactivado hasta configurar destino exacto y requiere prueba en entorno.
11. No está demostrado SSO OIDC end-to-end entre Better Auth/PostgreSQL y Auth0/Supabase.
12. En MSR, outbox worker, recuperación downstream, retención automática, testigos independientes, firma de checkpoint, anclaje externo y consenso distribuido no se declaran operativos.
13. CEV y TPVA son contratos diferentes; la especificación CEV contiene ambigüedad interna de fases/aceptación.
14. LATAMV/CROWN no se han demostrado como autoridad obligatoria en todas las rutas.
15. Operación/certificación de LITLE, Trust Layer, DAC y quórum requiere auditoría propia.
16. No se demostró que Terminus, Isabella y TINA sean la misma versión/servicio integrado.

## C. Operación y seguridad
17. El historial inmediato reportó CI/CodeQL/SBOM/secret scan sin pasos/logs accesibles; causa indeterminada.
18. En el contexto de Vercel consultado no había proyecto enlazado al núcleo; la creación de proyecto por el conector fue denegada. Deployment de esta rama [NO CONSTA EN FUENTES].
19. Las migraciones en Git no prueban aplicación de DB; verificar 0008, 0013 y 0015 en cada entorno.
20. No se completó revisión legal exhaustiva de dependencias, tipografías, logos, imágenes, datasets y todos los repositorios.
21. Un nombre de archivo .env aparecía en el inventario histórico de un repositorio relacionado: indicio de revisión, no prueba de que un secreto real estuviera expuesto.
22. Registro ROR en borrador no equivale a ID emitido.
23. Horas, impacto económico, progreso, usuarios, disponibilidad y SLO/SLA requieren fuente, fecha, método y unidad; sin ellos: [NO CONSTA EN FUENTES].

## D. Secuencia recomendada
**P0:** fijar SHA de release; obtener logs de CI; ejecutar test/typecheck/build; resolver conflicto DOI; revisar licencias de los activos destinados a publicación.

**P1:** aprobar taxonomía; definir relación con HCU; probar bridge y APIs federadas; verificar migraciones en entorno desechable/staging.

**P2:** revisar metadata bibliográfica; comparar historia de Atlas; definir contrato de sincronización LITLE; completar revisión semántica de repositorios relacionados.

Una brecha sólo se cierra añadiendo evidencia al registro, no reescribiendo su descripción.


## C. Reconciliación editorial y fuentes públicas (corte 2026-12-01)

11. PR #89 y PR #90 tenían bases y alcances distintos. La rama de reconciliación parte de la cabeza observada de #89 e incorpora selectivamente la enciclopedia nativa de #90; el resultado requiere comparación completa y pruebas sobre su SHA final.
12. El snapshot ORCID es parcial y fue aportado por el titular. La cifra de 33 obras se conserva como declaración del perfil, no como recuento independiente de todos los registros.
13. Las páginas públicas de Odoo, GitHub y Groups.io son fuentes de publicación y autodescripción. No prueban acreditación, alianzas, adjudicaciones de fondos, certificación ni estado de producción.
14. Los capítulos V4 con nombres de archivo antiguos siguen presentes como legado. Antes de eliminarlos debe comprobarse si hay enlaces, pruebas, workflows o consumidores externos que dependan de sus rutas.
15. El manifiesto de 950 blobs corresponde al corte de entrada `d600e3a77b233ac705329af850d347f31dd46fdf`; generar un manifiesto nuevo desde el commit de integración antes de publicar recuentos actuales.
16. Los metadatos DOI, relaciones de versión y duplicados aparentes no se declaran resueltos hasta cotejar Zenodo/DataCite y los archivos exactos.


## D. Auditoría bibliográfica/DOI (corte 2026-12-02)

17. Se comprobaron 50 cadenas en CitedEvidence Scholar: 13 resultados “verified”, 6 señalados como “DOI mismatch” y 31 “not found”. El cotejo manual de las fuentes editoriales muestra que varias alertas eran títulos abreviados o un fallo de coincidencia; no se debe copiar una corrección del índice sin verificarla.
18. Las nueve referencias académicas principales cuentan con DOI identificable; deben normalizarse los títulos exactos de Kleinwaks et al. (2023), Melo et al. (2022), Barzaghi et al. (2024) y Guerra González et al. (2022), y aclarar el año de la referencia RO-Crate.
19. Los 31 identificadores de obras/versiones TAMV no encontrados en CitedEvidence no han sido declarados inexistentes. Requieren consulta directa de DataCite/Crossref y de las APIs de Zenodo, Figshare y OSF.
20. La auditoría es parcial: no descarga todos los depósitos ni autentica una exportación ORCID completa.


## E. Corpus local de Downloads (corte 2026-12-03)

21. El corpus local no forma parte del árbol Git y no se versionó. Su inventario conserva hashes y rutas relativas, pero no prueba autoría, licencia, veracidad ni despliegue.
22. `all-papers.bib` contiene 1.245 entradas; 878 no coinciden con el corpus del repositorio. No se importó en bloque por falta de curación y verificación por entrada.
23. `Bibliografia_nucleo_5_0.bib` contiene 14 referencias; 13 no están incorporadas y 3 son DOI TAMV. Falta una ficha de decisión por entrada.
24. `Enciclopedia_TAMV_final.md` conserva 19 encabezados únicos que no aparecen en los capítulos canónicos 00–16; no se comparó línea por línea si contienen evidencia única.
25. `MANUAL-CIERRE-100.md` declara un cierre 100, pero reconoce no haber ejecutado la suite ni el build. La cifra no se adopta; el repositorio mantiene 65 % verificado / 80 % techo / 72,5 % heurístico.
26. La auditoría de 500 puntos y `capabilities.json` pertenecen a `background/isabella-repo`; sus estados no describen este repositorio.
27. El snapshot local de memoria operativa tiene 42 registros frente a 41; el registro extra no tiene evidencia versionada y los IDs fueron renombrados. No se sustituyó la memoria del repositorio.
28. Los archivos de códigos de recuperación y los ejemplos de secretos sellados se excluyeron sin leer su contenido. Esa exclusión evita copiarlos; no certifica que el entorno local esté limpio.
29. No hay registro de licencias por documento del corpus local. El material externo de ciberseguridad conserva condiciones académicas/no comerciales y licencias por ítem.
30. La comparación bibliográfica fue por DOI y título normalizado; no sustituye la consulta a Crossref, DataCite y Zenodo.


## F. Censo completo del corpus local (corte 2026-12-04)

31. El censo del 4 de diciembre reemplaza al inventario del 3 de diciembre: 15.890 archivos, 1.480 candidatos, 846 textos únicos, 627 duplicados y 29.696.788 caracteres. Sólo 40 documentos se leyeron semánticamente; los otros 806 no se evaluaron en profundidad. No debe describirse el corpus como leído por completo.
32. Seis documentos quedaron en solo-metadatos por sensibilidad y siete se excluyeron sin texto (3 códigos de recuperación y 4 secretos sellados). No leerlos evita copiarlos; no certifica que el entorno local esté limpio.
33. Al menos 706 de los 846 textos pertenecen a proyectos hermanos o archivos de fondo (326 de `tamv-creator-intelligence`, 161 de archivo de fondo, 105 de `isabella-anubis`, 71 de la web oficial y 43 de comercio). Otros 133 están en la raíz de `Downloads` y no se clasifican como ajenos sin revisión individual. Sus estados no se transfieren a este repositorio.
34. Existen tres artefactos MSR con garantías distintas: el piloto TypeScript `lib/msr/ledger.ts` (Ed25519, sin ML-DSA ni ZK-STARK), la capa `lib/msr/v2/` (recibos y checkpoints locales, sin outbox operativo, testigos, RFC 3161 ni consenso) y el piloto Python `tamv-msr/` (Ed25519 + ML-DSA-65, ID-NVIDA, Quantum-Split, BookPI). No deben presentarse como una sola capacidad ni como PQC global.
35. `TAMV_MSR_HYPER_DEFINITIVO_MODULO_COMPLETO.md` propone PoLE, anclaje heptafederado y ZK-STARK; es diseño, no el piloto desplegado. El README de `tamv-msr/` declara ausencia de BFT, PoLE, Block-STM, multi-nodo y anclaje Polygon/Ethereum.
36. ISA-FLOW define H1–H3, condiciones A–E y la suite T01–T20, pero su caso empírico es `tamv-creator-intelligence` y no se ejecutó en este repositorio. ONEX Native es una especificación de 2.797 caracteres sin implementación localizada; su anclaje MSR queda pendiente.
37. UAGP-1/GAME OVER aparece como referencia `partial` y en documentos de gobierno de proyectos hermanos; no se acreditó como corte cognitiva, trust score o auditoría BookPI operativa en este repositorio.
38. EPO OPS sólo se localizó en un mapa de auditoría de la web oficial ajena; `constitution.json` y una especificación de ocho fases del roadmap LATAMV no se localizaron. “No localizado” no equivale a inexistente.
39. La facturación observada es de membresías/Stripe; no se localizó un motor de facturación ligado a BookPI. El BookPI del piloto registra evidencias y épocas Merkle, sin WORM ni anclaje externo acreditados.
40. No hay registro de licencias por documento para los 846 textos. El material de ciberseguridad conserva condiciones académicas/no comerciales y licencias por ítem; no se redistribuye ni se indexan exploits.
