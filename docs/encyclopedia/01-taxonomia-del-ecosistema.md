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

## 6. Matriz de correspondencia entre capas, áreas y artefactos

La taxonomía sirve para orientar la lectura, no para declarar integración. Esta matriz muestra qué artefacto del repositorio se aproxima a cada área y qué no puede concluirse de su sola presencia.

| Área de referencia | Capa principal | Artefactos observables | Lo que la presencia prueba | Lo que no prueba |
|---|---|---|---|---|
| Identidad y confianza | Núcleo y módulos | `lib/orcid/`, `lib/tamv-pass/`, `app/api/v1/orcid/*`, `app/api/tamv-pass/*` | Existen rutas y contratos de identidad | Que el flujo esté configurado, desplegado o verificado contra el emisor |
| Conocimiento e investigación | Corpus y aplicación | `docs/encyclopedia/`, `app/api/v1/research/*`, `public/research/` | Hay documentación, rutas y corpus | Que el corpus sea exhaustivo o que las propuestas estén aprobadas |
| Gobernanza y responsabilidad | Módulos y documentos | `lib/governance/`, `docs/governance/`, `app/api/v1/governance/*` | Hay contratos, evaluadores y registros | Que toda ruta de riesgo aplique la política |
| Inteligencia artificial | Módulos | `lib/isabella/`, `app/api/v1/isabella/*`, `lib/skills/` | Hay agentes, rutas y habilidades | Que exista un modelo fundacional propio o un despliegue validado |
| Aprendizaje y academia | Contenido y aplicación | `app/utamv/`, `app/api/memberships/*`, material de formación | Hay superficies y progreso formativo | Acreditación externa o entitlements federados |
| Economía y participación | Aplicación y documentos | `lib/billing/`, `app/api/billing/*`, `docs/legal/` | Hay código y documentación de membresías | Cobros productivos, conciliación o aprobaciones legales |
| Territorio y comunidad | Grafo y contenido | `data/seed/hcu-graph.json`, `lib/hcu/`, `app/api/v1/hcu/*` | Hay semilla, endpoints y visualización | Gemelo digital operativo o medición de impacto |

La misma advertencia aplica a la capa de sistemas federados: un repositorio catalogado, un contrato y un adaptador son tres niveles distintos. La tabla no autoriza a fusionar filas ni a contar siete áreas como siete servicios.

## 7. Reglas de nombres y colisiones

El ecosistema reutiliza nombres para funciones diferentes. Para evitar identificadores engañosos, se adoptan estas reglas:

1. **La identidad técnica es la ruta y el commit**, no el nombre comercial. Un mismo nombre puede designar un agente, un repositorio y una página.
2. **Cada entrada del glosario tiene un nombre preferido y alias separados.** Los alias no se usan como prueba de equivalencia.
3. **Las siglas se expanden la primera vez** y se registra la fuente de la expansión. Una expansión repetida en un README no se convierte en denominación legal.
4. **Los nombres de repositorios no se normalizan por ortografía.** `LITLE`, `LITTLE`, `litle-atlas-suite` y `litle-verified-trust` son entradas distintas hasta comparar historia, licencia y código.
5. **Los nombres de producto no sustituyen versiones.** Isabella, TINA, ISA-API, Terminus V6 y el agente del núcleo se documentan por separado.

Colisiones conocidas que requieren desambiguación: Isabella/TINA/Terminus; LITLE/LITTLE; Atlas/Core Kodex/Heptafederate; YUN/CITEMESH/Mesh; RDM Digital/Realito AI/LDTOCS; MD-X4/MD-X5. Ninguna se resuelve por similitud de nombre.

## 8. Ejemplos de clasificación

### Ejemplo A — ORCID introducido a mano frente a ORCID vinculado por OAuth

- **Pregunta:** ¿el perfil de investigación acredita que el ORCID pertenece a la persona?
- **Clasificación:** un ORCID introducido a mano es un dato **declarado**; un vínculo OAuth completado es una **prueba acotada de autorización**.
- **Motivo:** el formato y el dígito de control validan la forma del identificador, no la titularidad. El intercambio OAuth añade una autorización del registro, pero no una afiliación laboral.
- **No concluye:** que el perfil sea «verificado» en el sentido académico amplio ni que todas las obras listadas sean del titular.

### Ejemplo B — Semilla HCU frente a simulación ejecutada

- **Pregunta:** ¿los valores del HCU son mediciones?
- **Clasificación:** la semilla es **datos observados en el repositorio**; los valores X/Y/Z y los escenarios son **hipótesis declaradas**.
- **Motivo:** la fuente advierte que la semilla no se había aplicado a la base del entorno y que faltaba normalización.
- **No concluye:** que el modelo esté calibrado, que prediga el territorio o que la visualización 3D sea un gemelo digital.

### Ejemplo C — Catálogo de ecosistema frente a federación operativa

- **Pregunta:** ¿`GET /api/v1/ecosystem` prueba que los ocho sistemas están integrados?
- **Clasificación:** es un **catálogo implementado**; la federación operativa requiere contrato, identidad, permisos, pruebas y salud por runtime.
- **Motivo:** una respuesta de catálogo puede describir sistemas sin contactarlos.
- **No concluye:** disponibilidad, licencia compatible, sincronización ni soberanía de datos.

## 9. Preguntas de frontera

Antes de asignar un artefacto a un área o llamarlo «sistema», conviene responder:

1. ¿Tiene runtime, base de datos y despliegue propios, o es una ruta del mismo runtime?
2. ¿Su identidad es independiente o comparte sesión, cookies y roles?
3. ¿Qué datos custodia y bajo qué licencia, consentimiento y retención?
4. ¿Qué contrato público ofrece y qué versión está vigente?
5. ¿Qué prueba demuestra que responde y que lo hace con el SHA declarado?
6. ¿Quién es el responsable técnico y quién aprueba cambios?
7. ¿Qué ocurre si el sistema remoto falla: se degrada, se bloquea o se simula?
8. ¿La relación es de lectura, escritura o reconciliación bidireccional?
9. ¿Qué parte es estándar y qué parte es extensión propietaria?
10. ¿Qué afirmación se vuelve falsa si el sistema desaparece mañana?

Si una respuesta es «no consta», la clasificación debe conservar esa ausencia en lugar de rellenarla por analogía.
