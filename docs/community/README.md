# Comunidad TAMV — puerta de entrada

**Propósito:** convertir la participación en una comunidad abierta, segura, útil y verificable; no declarar una cooperativa legal, una institución académica ni una comunidad ya activa sin evidencia.

## Estado y límites

Este manual es una propuesta operativa para el proyecto. El repositorio mantiene una licencia de software Apache-2.0 y una licencia CC BY 4.0 para documentación original dentro de su alcance; ninguna de ellas resuelve por sí sola derechos de terceros, marcas, datos personales o materiales culturales. Las reglas internas de colaboración con migración `0008`, OAuth, webhook y CLA tienen bloqueos descritos en [`docs/collaboration/README.md`](../collaboration/README.md). No son condición para abrir una discusión o enviar un PR público, ni evidencia de que una entidad cooperativa esté constituida.

## Cómo participar

1. Lee el [README](../../README.md), el [Código de Conducta](../../CODE_OF_CONDUCT.md), [Contribuir](../../CONTRIBUTING.md) y el estado de licencias en [`docs/governance/licensing-status.md`](../governance/licensing-status.md).
2. Elige un aporte acotado: documentación, accesibilidad, traducción, pruebas, revisión de fuentes, reproducibilidad o código.
3. Busca o abre una issue pública con problema, alcance, evidencia y criterio de aceptación. No publiques información confidencial, datos personales, material comunitario restringido ni vulnerabilidades.
4. Para cambios sustanciales, abre primero una propuesta/RFC con el formulario de GitHub. Espera una decisión de alcance antes de invertir en una implementación grande.
5. Envía un PR pequeño, con procedencia, licencia de cada activo añadido, pruebas y límites conocidos. El PR no implica aceptación automática ni pago, autoría institucional o aprobación académica.

No se requiere ORCID, afiliación universitaria, título académico ni residencia en un país para contribuir a ingeniería o documentación. Para trabajos de investigación, dichos identificadores pueden ser opcionales y se recopilan sólo cuando sean necesarios y con consentimiento.

## Gobernanza práctica

- **Decisión cotidiana:** mantenedores asignados declaran responsable, alcance, razones y evidencia en la issue/PR. Los cambios ordinarios requieren revisión distinta de quien los propone y CI aplicable.
- **Cambios de política, datos, licencias, seguridad o arquitectura:** requieren propuesta pública, análisis de impacto, revisión de personas afectadas y decisión documentada. Si hay un conflicto de interés, se declara y la persona interesada no es la única decisora.
- **Revisión independiente:** quien autoriza no debe ser autor del cambio. Para decisiones de alto impacto, conseguir dos revisores independientes cuando sea viable; si no, declarar la limitación y aplazar el despliegue, en vez de simular consenso.
- **Desacuerdo y apelación:** solicitar reconsideración en la misma issue, aportar evidencia nueva y pedir una persona revisora sin conflicto. La moderación debe explicar el resultado sin revelar reportes privados.
- **Poder de merge:** depende de permisos GitHub y políticas del repositorio. La participación no confiere acceso, propiedad, voto legal, autoridad fiduciaria ni control sobre infraestructura.
- **Transparencia:** publicar decisiones y actas no sensibles; mantener privados reportes de seguridad, denuncias de conducta, datos personales y consultas confidenciales.

## Estándar de evidencia

Etiqueta afirmaciones y entregables como **propuestos**, **implementados**, **probados localmente**, **integrados**, **desplegados** o **verificados externamente**. Indica commit/versión, comandos y entorno, fuentes y fecha de consulta, método, resultados, incertidumbre, licencia y limitaciones. Un DOI, ORCID, hash, test local, captura, badge o documento firmado no demuestra por sí solo revisión por pares, veracidad, certificación ni producción.

## Reconocimiento y cooperación

Mantén atribución de cada contribución. Para investigación usa CRediT cuando corresponda y registra contribuciones sustantivas, financiación, recursos y conflictos; no asignes autoría sólo por jerarquía ni por usar una herramienta de IA. La cooperación económica, propiedad colectiva, reparto de ingresos o derechos de voto requieren acuerdos voluntarios, reglas de decisión, contabilidad y asesoría jurídica/fiscal; no se presumen por colaborar en GitHub. Hasta constituir y documentar una entidad, describe TAMV como proyecto/comunidad de colaboración abierta, no como cooperativa legal.

## Primeros pasos para mantenedores

- Asegurar que al menos dos personas humanas revisan moderación, seguridad, releases y decisiones de licencias; si todavía no existen, declarar el riesgo de bus factor y no venderlo como resuelto.
- Mantener ramas protegidas, permisos mínimos, revisiones requeridas y CI realmente habilitada en Settings. El workflow en el repo no prueba que Actions esté ejecutándose.
- Publicar canales y responsables reales para contacto general, seguridad y conducta; no inventar direcciones o SLA garantizados.
- Revisar periódicamente issues sin respuesta, PRs, dependencias, licencias, conflictos, documentación bilingüe y accesibilidad.
- Probar el proceso con contribuciones pequeñas antes de exigir ceremonias o sistemas internos de CLA.

## Documentos

- [Carta de gobernanza comunitaria](governance-charter.md)
- [Estado verificable de la comunidad](status.md)
- [Gobernanza del repositorio (raíz)](../../GOVERNANCE.md)
- [Integridad y revisión de investigación](research-integrity.md)
- [Inventario de portafolio y límites de reutilización](repository-portfolio.md)
- [Plantilla de decisión comunitaria (JSON)](decision-record-template.json)
- [Mapa de módulos comunitarios](modules.md)
- [Índice de documentación](../README.md)
