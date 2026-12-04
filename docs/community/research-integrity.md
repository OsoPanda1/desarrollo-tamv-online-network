# Integridad y revisión de investigación

**Estado:** protocolo propuesto para trabajos y afirmaciones de investigación vinculados al repositorio. No equivale a aprobación de comité de ética, revisión por pares formal, acreditación institucional ni asesoría jurídica.

## Pregunta y protocolo

Antes de recolectar datos o anunciar resultados, describir pregunta, alcance, población/unidad de análisis, método, variables/constructos, fuentes, criterios de inclusión/exclusión, plan analítico, riesgos, recursos, responsables y cambios previstos. Registrar protocolo fechado y, cuando sea apropiado, preregistro en un servicio externo; distinguir siempre el registro de una revisión independiente.

No iniciar investigación con personas, datos sensibles o conocimiento comunitario restringido sin evaluación apropiada, consentimiento/base jurídica y autorización de las comunidades/instituciones pertinentes. Un issue de GitHub es público y nunca debe contener datos de participantes, identificadores, transcripciones sin permiso o archivos confidenciales.

## Procedencia de datos y fuentes

Para cada dataset, instrumento, modelo o fuente material registrar:

- Identificador estable, versión, autoría/proveedor, URL y fecha de consulta.
- Licencia y evidencia de permiso; restricciones de acceso, uso comercial, redistribución, entrenamiento o derivados.
- Método de adquisición, transformaciones, limpieza, exclusiones y hash del artefacto cuando se permita.
- Campos personales/sensibles, minimización, consentimiento, retención, controles de acceso y procedimiento de eliminación.
- Limitaciones de cobertura, sesgo, representatividad, medición, idioma, calidad y dependencia de terceros.

FAIR favorece descubrimiento e interoperabilidad, pero no significa que todo dato deba ser público. CARE y soberanía comunitaria requieren beneficio colectivo, autoridad comunitaria, responsabilidad y ética; no inferir consentimiento por publicar metadatos.

## Método, análisis y resultados

- Especificar herramientas/versiones, entorno, semillas cuando proceda, criterios y comandos para reproducir.
- Separar datos observados, hechos documentados, interpretaciones, hipótesis, simulaciones y opinión del autor.
- Informar resultados negativos, incertidumbre, tamaños de efecto/intervalos si aplican y datos faltantes; no seleccionar sólo resultados favorables.
- Evitar causalidad a partir de correlación, generalizaciones desde muestras no representativas y métricas de precisión sin protocolo de validación.
- Mantener scripts, notebooks y datos de prueba sin secretos ni información personal. Si no se puede publicar material, facilitar método, datos sintéticos o un proceso de acceso revisado.
- Registrar correcciones y versiones; no sobrescribir la evidencia histórica ni alterar resultados para que coincidan con narrativa.

## Revisión

Revisión de código y revisión científica son procesos distintos. La revisión de una propuesta debe indicar alcance revisado, versión/commit, criterios, fuentes consultadas, fortalezas, problemas, incertidumbres, conflictos de interés y recomendación. Opciones: `accept`, `minor_revision`, `major_revision`, `reject`, `out_of_scope`. La decisión final y sus responsables se registran; una plantilla, comentario o badge no es dictamen externo.

Para afirmaciones académicas externas (publicación, aceptación de conferencia, DOI, revisión por pares, colaboración, certificación), enlazar evidencia de la entidad emisora y fecha. No presentar comentarios de asistentes de IA como certificación. Revisores de comunidad no deben usar información no pública para beneficio propio ni subir manuscritos/datos a un servicio de IA sin permiso.

## Autoría, contribución e IA

Definir autoría antes de cerrar manuscrito. Las personas listadas deben realizar contribuciones intelectuales sustantivas, revisar/aprobar la versión final y aceptar responsabilidad por su parte; describir colaboraciones técnicas, curación, software, financiación y supervisión por separado cuando aplique. Una IA no es autora, revisora responsable ni titular de derechos; declarar asistencia generativa material según política de la revista/conferencia y verificar todas las salidas.

Declarar financiación, patrocinios, empleo, propiedad intelectual, relaciones institucionales, conflictos y limitaciones de acceso. Citar fuentes primarias con suficiente detalle para localizarlas. No fabricar referencias, DOIs, afiliaciones, resultados, revisiones ni aprobaciones éticas.

## Lista de liberación de un resultado

- [ ] Pregunta y protocolo fechados, alcance limitado y cambios registrados.
- [ ] Fuente/licencia/permiso de cada activo revisados; derechos desconocidos quedan fuera del paquete público.
- [ ] Datos personales/sensibles minimizados; consentimientos y autorizaciones revisados por responsables competentes.
- [ ] Método, software, versiones, análisis y ambiente documentados; una persona distinta intentó reproducir lo esencial.
- [ ] Resultados, incertidumbre, resultados negativos y limitaciones comunicados.
- [ ] Contribuciones/autoría, financiación, conflictos y asistencia de IA declarados.
- [ ] Materiales publicados en un release versionado; DOI sólo después de depósito/resolución confirmada.
- [ ] Claims externos enlazan evidencia de la fuente emisora y no extrapolan su alcance.

## Corrección y retiro

Informar errores en issue pública sin exponer datos protegidos. Mantener versiones y erratas vinculadas, corregir materiales derivados cuando sea posible y retirar datos/artefactos si derechos, consentimiento, seguridad o bienestar requieren acción. Para controversias de autoría, ética o uso de datos, detener difusión del material afectado y buscar una revisión independiente adecuada; no resolverlas mediante una métrica automatizada.
