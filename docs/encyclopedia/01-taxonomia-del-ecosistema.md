# 01. Taxonomía general del ecosistema TAMV Online Network

## 1. Identidad documental

El nombre principal usado por el repositorio de referencia es **TAMV Online Network**. Las fuentes internas emplean diversas expansiones conceptuales, entre ellas “Tecnología Avanzada Mexicana Versátil” y “Territorio Autónomo de Memoria Viva”. Estas expansiones describen dimensiones distintas de la iniciativa; su condición como denominación jurídica registrada **[NO CONSTA EN FUENTES]**.

El README declara una iniciativa mexicana en evolución que conecta investigación abierta, infraestructura digital, gobernanza de IA, herramientas para creadores y memoria territorial. El archivo CITATION.cff nombra a Edwin Oswaldo Castillo Trejo como autor del repositorio y registra ORCID 0009-0008-5050-1539. El ISNI 0000000531699229 aparece en material interno; su relación exacta con cada obra o entidad debe verificarse en el registro fuente antes de usarlo para una atribución específica. El origen territorial que muestran las fuentes es Mineral del Monte / Real del Monte, Hidalgo, México, como procedencia declarada del proyecto.

## 2. Cinco capas para clasificar el ecosistema

1. **Núcleo de aplicación:** aplicación principal, API, sesiones, persistencia, comunidad, investigación, controles, UI y contratos.
2. **Áreas funcionales:** identidad y confianza; conocimiento e investigación; gobernanza y responsabilidad; inteligencia artificial; aprendizaje y academia; economía y participación; territorio y comunidad.
3. **Módulos y herramientas:** Isabella, LATAMV, CROWN, LGS, HCU, MSR, CEV, TPVA, TAMV Pass, BookPI, UTAMV/Método 4L y utilidades de evidencia.
4. **Sistemas federados externos:** aplicaciones independientes con runtimes, bases de datos, identidades, despliegues y licencias propias.
5. **Corpus de conocimiento:** código, pruebas, especificaciones, datos semilla, auditorías, bibliografía, citas, manuscritos, archivos de referencia y normas externas.

Estas capas son taxonomía editorial. No implican que cada categoría sea un servicio separado ni que las relaciones tengan integración en tiempo de ejecución.

## 3. Mapa de siete áreas del repositorio

La fuente interna de reconciliación declara como mapa elegido para el portado del repositorio las siguientes siete áreas de referencia:

| N.º | Área en español | Nombre inglés de la fuente | Alcance prudente |
|---:|---|---|---|
| 1 | Identidad y confianza | Identity and trust | Identificadores, autenticación, pruebas y límites de confianza. |
| 2 | Conocimiento e investigación | Knowledge and research | Catálogo de investigación, metadatos, bibliografía y evidencia. |
| 3 | Gobernanza y responsabilidad | Governance and accountability | Política, revisión, autoridad, rendición de cuentas y apelación. |
| 4 | Inteligencia artificial | Artificial intelligence | Agentes, rutas de modelo, servicios cognitivos y controles. |
| 5 | Aprendizaje y academia | Learning and academia | UTAMV, Método 4L, recursos educativos y prácticas académicas. |
| 6 | Economía y participación | Economy and participation | Participación, membresías y economía; el área está como placeholder sin átomos cuantificados en el HCU del corte. |
| 7 | Territorio y comunidad | Place and community | Memoria territorial, HCU, proyectos comunitarios y aplicaciones locales. |

Este mapa fue seleccionado como canónico para el portado; la propia nota señala que es distinto de los mapas históricos y que la elección no se hizo porque todos los documentos previos coincidieran. No demuestra que existan siete redes, siete operadores independientes ni siete servicios aislados. Véase el capítulo 02.

## 4. Fronteras de pertenencia y confianza

En el contrato de federación se distinguen niveles de evidencia:
- repositorio catalogado;
- contrato documentado;
- adaptador implementado;
- contrato probado;
- integración verificada en un entorno identificado.

Un catálogo de proyectos no equivale a un sistema federado activo. Un endpoint de metadatos no prueba que el runtime remoto esté saludable. Un identificador con formato correcto no prueba que el registro pertenezca al sujeto declarado. Una URL oficial no prueba el commit servido.

La arquitectura de integración prioriza APIs de solo lectura antes de compartir escrituras o estados. Cada registro sincronizado debería conservar URI y sistema de origen, ID estable, fecha de recuperación, versión de esquema, licencia aplicable, estado de validación, digest cuando corresponda y versión del adaptador. No se deben hacer escrituras dobles directas entre bases de datos independientes sin contrato de reconciliación, idempotencia y recuperación.

## 5. Jerarquía de autoridad

Para conocer el comportamiento en un corte, la fuente de autoridad depende de la pregunta:
1. código y tests del SHA examinado;
2. contrato de API, esquema o migración asociada;
3. runbook y evidencia de operación del entorno;
4. auditoría fechada;
5. roadmap, manuscrito o propuesta.

La documentación de estrategia conserva el propósito y los requisitos; no reemplaza la verificación funcional. Cada capítulo enciclopédico mantiene esa separación.
