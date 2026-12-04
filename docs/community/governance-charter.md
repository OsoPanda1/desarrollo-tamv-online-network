# Carta de gobernanza comunitaria TAMV — propuesta v1

- **Estado:** propuesta para discusión; no es estatuto legal ni acuerdo cooperativo firmado.
- **Ámbito:** repositorio `OsoPanda1/desarrollo-tamv-online-network` y espacios explícitamente administrados por sus mantenedores.
- **Revisión:** cuando cambie el modelo de licencias, la autoridad de decisión o los mecanismos comunitarios.

## 1. Principios

1. Participación abierta y accesible, con barreras proporcionales al riesgo y nunca por credenciales académicas innecesarias.
2. Evidencia y razones públicas para decisiones técnicas; privacidad y seguridad para información sensible.
3. Autoría, procedencia, licencias, consentimiento y contexto territorial explícitos.
4. Reglas iguales para personas fundadoras, mantenedoras y nuevas colaboradoras; ninguna persona obtiene autoridad automática por identidad, antigüedad o reputación.
5. Revisión humana separada de automatización. Bots y modelos pueden ayudar a clasificar; no pueden aprobar contribuciones, sancionar personas ni convertir un DENY en ALLOW.
6. No represalias por desacuerdo de buena fe, crítica metodológica, reporte de error o apelación.

## 2. Roles funcionales

Los roles son responsabilidades de proyecto, no títulos, empleos ni membresías legales.

| Rol | Responsabilidad | Límite |
|---|---|---|
| Participante | Issues, discusión, pruebas, traducción o contribuciones | Sin permisos de merge implícitos |
| Colaborador/a | Autor/a o coautor/a de cambios con trazabilidad | No aprueba su propio cambio |
| Revisor/a | Revisa método, código, evidencia o impacto dentro de su competencia | Declara conflictos; no representa una institución salvo autorización |
| Mantenedor/a | Triages, cuida ramas/releases y aplica políticas publicadas | Acceso mínimo; decisiones sensibles requieren otra revisión |
| Responsable de área | Coordina un dominio y publica su estado/pendientes | No certifica competencia externa ni puede saltarse gates |
| Consejo temporal de revisión | Grupo convocado para propuesta de alto impacto | Mandato, integrantes, conflicto y decisión quedan registrados |

Una persona puede cubrir varias funciones en una comunidad pequeña, pero no debe ser la única autora, revisora y decisora de una acción de alto impacto. Registrar la excepción y reducir el alcance; no etiquetar esa revisión como independiente.

## 3. Tipos y procedimiento de decisión

### Cambio ordinario
Issue con problema y criterio de aceptación → PR enfocado → revisión distinta del autor → checks aplicables → merge por mantenedor autorizado. Si el CI remoto está bloqueado, registrar qué checks se ejecutaron localmente y no presentar el merge como CI verde.

### RFC o política de alto impacto
Incluye licencias/CLA, datos y consentimiento, seguridad, identidad, gobernanza, contratos externos, cambios incompatibles o arquitectura de ejecución.

1. Abrir una propuesta pública con objetivo, alternativas, alcance/no alcance, personas afectadas, amenazas, licencia, plan de pruebas y rollback.
2. Mantener período de comentarios no menor a siete días naturales, salvo corrección urgente de seguridad. Las emergencias se documentan después con motivación y revisión.
3. Responder objeciones materiales; señalar conflictos, incertidumbre y dependencias legales/institucionales.
4. Registrar decisión: `accepted`, `accepted_with_conditions`, `deferred` o `rejected`; responsables, revisores, fecha y razones. Para alto impacto se buscan dos revisores independientes.
5. Vincular implementación y evidencia a la propuesta. Aceptar una RFC no autoriza despliegue ni reemplaza permisos de datos, revisión ética o asesoría profesional.
6. Revisar/apelar con evidencia nueva. Las políticas no cambian retroactivamente derechos de contribuciones ya licenciadas.

No hay votación vinculante por tokens ni por número de reacciones. Si se usa sondeo comunitario, informar quién participó, método y limitaciones; decisión operativa sigue los permisos publicados hasta que exista otra estructura acordada.

## 4. Conflictos de interés

Quienes proponen, revisan o deciden declaran relaciones financieras, laborales, familiares, autorales, institucionales o competitivas que puedan afectar el juicio. La declaración debe ser proporcional y proteger datos personales. Una persona con conflicto puede aportar información, pero no ser el único revisor ni autorizar la decisión. Registrar recusación o motivo para no recusarse.

## 5. Conducta, moderación y debido proceso

Aplicar el [Código de Conducta](../../CODE_OF_CONDUCT.md) de forma consistente. Para reportes de conducta, conservar confidencialidad, permitir respuesta de las partes cuando sea seguro, documentar evidencia mínima, evitar que personas involucradas resuelvan su propio caso y comunicar una decisión razonada. Las medidas pueden incluir conversación privada, advertencia, moderación, pausa temporal o expulsión de espacios operados por el proyecto. Las medidas de GitHub dependen de sus mecanismos y permisos.

No publicar identidades, expedientes, datos privados ni detalles de seguridad para justificar una sanción. Ofrecer un canal privado verificable y una ruta de apelación cuando se habiliten canales institucionales; el repositorio no debe anunciar un canal que no funciona.

## 6. Reconocimiento y trabajo

- Conservar autores y metadatos de contribuciones; corregir atribución con acuerdo y evidencia.
- Usar CRediT para aportes de investigación cuando ayude a describir el trabajo, sin convertirlo en ranking.
- Distinguir contribución de autoría académica: cada salida científica define criterios de autoría y contribución antes de publicación.
- Registrar uso de IA generativa/material de terceros cuando sea relevante; revisar exactitud, derechos y datos antes de integrar.
- Trabajo voluntario no implica empleo, remuneración, propiedad conjunta, participación económica ni promesa de financiación.

## 7. Cooperativismo: condición honesta

Esta carta no crea una cooperativa ni una asociación civil. Antes de usar “cooperativa” como forma jurídica, cobrar fondos comunes, ofrecer participaciones, redistribuir ingresos o prometer control colectivo, definir entidad legal, jurisdicción, miembros y elegibilidad, aportaciones y retiros, representación, rendición de cuentas, conflictos, responsabilidades, disolución y cumplimiento fiscal. Obtener asesoría jurídica local y publicar los documentos aprobados. Hasta entonces, decir “comunidad abierta en construcción” o “colaboración comunitaria”, no “cooperativa constituida”.

## 8. Métricas saludables

Publicar trimestralmente, si hay datos disponibles y sin identificar personas: PRs recibidos/aceptados/cerrados y tiempo de respuesta; issues respondidas; contribuyentes nuevos que volvieron; proporción de revisiones independientes; distribución de contribuciones por dominio; incidentes/apelaciones en forma agregada; checks realmente ejecutados; barreras abiertas. No usar descargas, seguidores o miembros de una plataforma como sustituto de impacto, diversidad o legitimidad.

## 9. Aprobación y versionado

Para aprobar esta carta se requiere una issue/RFC pública, revisión independiente, decisión del mantenedor con autoridad del repositorio y versión/fecha explícitas. Mientras ese proceso no ocurra, se mantiene como propuesta y no se presenta como política ratificada por una comunidad amplia.
