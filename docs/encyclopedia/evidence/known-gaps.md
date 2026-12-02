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
